import { NextRequest, NextResponse } from "next/server";
import User from "@/models/User";
import WorkSession from "@/models/WorkSession";
import WorkLeave from "@/models/WorkLeave";
import EmployeeVerification from "@/models/EmployeeVerification";
import {
  getWorkforceUser,
  isWorkforceMember,
  isWorkforceManager,
  getISTDateString,
  getWorkforcePolicy,
} from "@/lib/workforce";
import { countWorkingDaysForPolicy, resolveMemberPolicy } from "@/lib/workforce-policy";

export async function GET(req: NextRequest) {
  try {
    const { user, error, status } = await getWorkforceUser();
    if (!user) return NextResponse.json({ error }, { status });
    if (!isWorkforceMember(user.role)) {
      return NextResponse.json({ error: "Workforce access required" }, { status: 403 });
    }

    const { searchParams } = new URL(req.url);
    const defaultMonth = getISTDateString().slice(0, 7); // YYYY-MM
    const month = /^\d{4}-\d{2}$/.test(searchParams.get("month") || "")
      ? (searchParams.get("month") as string)
      : defaultMonth;
    const scope = searchParams.get("scope") || "mine";
    const department = searchParams.get("department") || "ALL";
    const canManage = isWorkforceManager(user.role);

    const memberQuery: Record<string, any> =
      scope === "all" && canManage
        ? {
            $or: [
              { role: { $in: ["intern", "employee", "manager"] } },
              { "workProfile.offboardedAt": { $ne: null } },
            ],
          }
        : { _id: user._id };

    if (scope === "all" && canManage && department !== "ALL") {
      memberQuery["workProfile.department"] = department;
    }

    const members = await User.find(memberQuery)
      .select("firstName lastName email role workProfile")
      .sort({ role: 1, firstName: 1 })
      .lean();

    const memberIds = members.map((m: any) => m._id);

    const [sessions, approvedLeaves, verifications, workforcePolicy] = await Promise.all([
      WorkSession.find({
        userId: { $in: memberIds },
        date: { $regex: `^${month}-` },
      })
        .select("userId date activeSeconds idleSeconds focusScore clockOut eodReport")
        .lean(),
      WorkLeave.find({
        userId: { $in: memberIds },
        status: "approved",
        startDate: { $lte: `${month}-31` },
        endDate: { $gte: `${month}-01` },
      }).lean(),
      EmployeeVerification.find({ userId: { $in: memberIds } })
        .select("userId employeeId bankDetails")
        .lean(),
      getWorkforcePolicy(),
    ]);

    const defaultWorkingDaysInMonth = countWorkingDaysForPolicy(month, workforcePolicy.employee);
    const kycByUser = new Map<string, any>();
    verifications.forEach((v: any) => kycByUser.set(String(v.userId), v));

    const payrollRows = members.map((m: any) => {
      const uid = String(m._id);
      const userSessions = sessions.filter((s: any) => String(s.userId) === uid);
      const userLeaves = approvedLeaves.filter((l: any) => String(l.userId) === uid);
      const memberPolicy = resolveMemberPolicy(
        workforcePolicy,
        m.role,
        m.workProfile?.employmentType
      );
      const memberWorkingDays = countWorkingDaysForPolicy(month, memberPolicy);

      const presentDays = userSessions.filter(
        (s: any) => (s.activeSeconds || 0) > 0 || Boolean(s.clockOut)
      ).length;
      const eodSubmittedDays = userSessions.filter(
        (s: any) => Boolean(s.eodReport?.submittedAt)
      ).length;

      const totalActiveSeconds = userSessions.reduce(
        (acc: number, s: any) => acc + (s.activeSeconds || 0),
        0
      );
      const avgFocusScore =
        userSessions.length > 0
          ? Math.round(
              userSessions.reduce((acc: number, s: any) => acc + (s.focusScore || 0), 0) /
                userSessions.length
            )
          : 0;

      // Leaves breakdown
      let sickCasualDays = 0;
      let halfDays = 0;
      let wfhDays = 0;
      for (const lv of userLeaves) {
        if (lv.leaveType === "wfh") wfhDays += lv.daysCount || 1;
        else if (lv.leaveType === "half_day") halfDays += 0.5;
        else sickCasualDays += lv.daysCount || 1;
      }

      const paidLeaveQuota = m.workProfile?.paidLeaveQuota ?? 2;
      const totalLeaveRequested = sickCasualDays + halfDays;
      const paidLeavesCovered = Math.min(paidLeaveQuota, totalLeaveRequested);
      const unpaidLeaveDays = Math.max(0, totalLeaveRequested - paidLeaveQuota);

      const basePay = Number(m.workProfile?.monthlyStipendOrSalary || 0);
      const payableDays = Math.min(memberWorkingDays, presentDays + paidLeavesCovered);
      const estimatedPayout =
        basePay > 0
          ? Math.round((basePay / Math.max(1, memberWorkingDays)) * payableDays)
          : 0;

      const kyc = kycByUser.get(uid);
      const rawBank = kyc?.bankDetails;
      const bankInfo = rawBank
        ? {
            bankName: rawBank.bankName || "",
            accountNumber:
              scope === "all" && canManage
                ? rawBank.accountNumber || ""
                : rawBank.accountNumber
                ? `••••${String(rawBank.accountNumber).slice(-4)}`
                : "",
            ifscCode: rawBank.ifscCode || "",
          }
        : null;

      return {
        userId: uid,
        name: `${m.firstName} ${m.lastName}`.trim(),
        email: m.email,
        role: m.role,
        department: m.workProfile?.department || "General",
        designation: m.workProfile?.designation || m.role,
        employeeCode: m.workProfile?.employeeCode || kyc?.employeeId || "-",
        month,
        workingDaysInMonth: memberWorkingDays,
        presentDays,
        eodSubmittedDays,
        wfhDays,
        approvedLeaveDays: totalLeaveRequested,
        paidLeaveQuota,
        paidLeavesCovered,
        unpaidLeaveDays,
        payableDays,
        totalActiveHours: Number((totalActiveSeconds / 3600).toFixed(1)),
        avgFocusScore,
        basePay,
        estimatedPayout,
        bankDetails: bankInfo,
      };
    });

    return NextResponse.json({
      month,
      workingDaysInMonth: defaultWorkingDaysInMonth,
      policy: workforcePolicy,
      rows: payrollRows,
    });
  } catch (err: any) {
    console.error("WorkOS payroll GET error:", err);
    return NextResponse.json({ error: err.message || "Server error" }, { status: 500 });
  }
}
