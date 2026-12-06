import { NextRequest, NextResponse } from "next/server";
import User from "@/models/User";
import WorkSession from "@/models/WorkSession";
import WorkLeave from "@/models/WorkLeave";
import WorkPayroll from "@/models/WorkPayroll";
import EmployeeVerification from "@/models/EmployeeVerification";
import {
  getWorkforceUser,
  isWorkforceMember,
  isWorkforceManager,
  getISTDateString,
  getWorkforcePolicy,
} from "@/lib/workforce";
import { countWorkingDaysForPolicy, resolveMemberPolicy } from "@/lib/workforce-policy";
import { escapeRegex } from "@/lib/auth-lookup";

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
    const memberEmailRegexes = members
      .map((m: any) => m.email)
      .filter(Boolean)
      .map((em: string) => new RegExp(`^${escapeRegex(em)}$`, "i"));

    const [sessions, approvedLeaves, verifications, payrollRecords, workforcePolicy, recentMinePayouts] =
      await Promise.all([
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
        EmployeeVerification.find({
          $or: [
            { userId: { $in: memberIds } },
            ...(memberEmailRegexes.length > 0 ? [{ email: { $in: memberEmailRegexes } }] : []),
          ],
        })
          .select("userId email employeeId fullName bankDetails")
          .lean(),
        WorkPayroll.find({
          userId: { $in: memberIds },
          month,
        }).lean(),
        getWorkforcePolicy(),
        scope === "mine"
          ? WorkPayroll.find({ userId: user._id, status: "paid" })
              .sort({ month: -1 })
              .limit(6)
              .lean()
          : Promise.resolve([]),
      ]);

    const defaultWorkingDaysInMonth = countWorkingDaysForPolicy(month, workforcePolicy.employee);
    const kycByUser = new Map<string, any>();
    const kycByEmail = new Map<string, any>();
    verifications.forEach((v: any) => {
      kycByUser.set(String(v.userId), v);
      if (v.email) kycByEmail.set(String(v.email).toLowerCase(), v);
    });
    const payrollByUser = new Map<string, any>();
    payrollRecords.forEach((p: any) => payrollByUser.set(String(p.userId), p));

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
      const dailyTargetHours = Math.max(1, Number(memberPolicy.dailyWorkHours || 8));
      const monthlyTargetHours = Number((memberWorkingDays * dailyTargetHours).toFixed(1));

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
      // Cap each day's payable credit to dailyTargetHours so partial days earn exact pro-rata hours
      // and overtime/left-open tabs do not exceed 1 day's credit per session date
      const workedHoursCredited = Number(
        userSessions
          .reduce(
            (acc: number, s: any) => acc + Math.min(dailyTargetHours, (s.activeSeconds || 0) / 3600),
            0
          )
          .toFixed(2)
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
      const paidLeaveHours = paidLeavesCovered * dailyTargetHours;
      const payableHours = Number(
        Math.min(monthlyTargetHours, workedHoursCredited + paidLeaveHours).toFixed(2)
      );
      const payableDays = Number((payableHours / dailyTargetHours).toFixed(2));
      const hourlyRate =
        basePay > 0 ? Math.round((basePay / Math.max(1, monthlyTargetHours)) * 100) / 100 : 0;
      const estimatedPayout =
        basePay > 0
          ? Math.round((basePay / Math.max(1, monthlyTargetHours)) * payableHours)
          : 0;

      const profileBank = m.workProfile?.bankDetails;
      const legacyKyc =
        kycByUser.get(uid) ||
        (m.email ? kycByEmail.get(String(m.email).toLowerCase()) : null);
      const hasProfileBank = Boolean(profileBank?.accountNumber || profileBank?.upiId);
      const hasLegacyBank = Boolean(legacyKyc?.bankDetails?.accountNumber);

      let kycStatus: "not_submitted" | "pending" | "verified" | "rejected" = "not_submitted";
      if (hasProfileBank) {
        kycStatus = profileBank.kycStatus || "pending";
      } else if (hasLegacyBank) {
        kycStatus = "verified";
      }

      const rawAcc = hasProfileBank
        ? profileBank.accountNumber || ""
        : legacyKyc?.bankDetails?.accountNumber || "";
      const bankInfo =
        hasProfileBank || hasLegacyBank
          ? {
              accountHolderName: hasProfileBank
                ? profileBank.accountHolderName || `${m.firstName} ${m.lastName}`.trim()
                : legacyKyc?.fullName || `${m.firstName} ${m.lastName}`.trim(),
              bankName: hasProfileBank
                ? profileBank.bankName || ""
                : legacyKyc?.bankDetails?.bankName || "",
              accountNumber:
                scope === "all" && canManage
                  ? rawAcc
                  : rawAcc
                  ? `••••${String(rawAcc).slice(-4)}`
                  : "",
              ifscCode: hasProfileBank
                ? profileBank.ifscCode || ""
                : legacyKyc?.bankDetails?.ifscCode || "",
              upiId: hasProfileBank ? profileBank.upiId || "" : "",
              panNumber: hasProfileBank ? profileBank.panNumber || "" : "",
              kycStatus,
              kycNote: hasProfileBank ? profileBank.kycNote || "" : "",
            }
          : null;

      const payoutRec = payrollByUser.get(uid);
      const payoutStatus: "pending" | "paid" = payoutRec?.status === "paid" ? "paid" : "pending";

      return {
        userId: uid,
        name: `${m.firstName} ${m.lastName}`.trim(),
        email: m.email,
        role: m.role,
        department: m.workProfile?.department || "General",
        designation: m.workProfile?.designation || m.role,
        employeeCode: m.workProfile?.employeeCode || legacyKyc?.employeeId || "-",
        month,
        workingDaysInMonth: memberWorkingDays,
        dailyTargetHours,
        monthlyTargetHours,
        presentDays,
        eodSubmittedDays,
        wfhDays,
        approvedLeaveDays: totalLeaveRequested,
        paidLeaveQuota,
        paidLeavesCovered,
        unpaidLeaveDays,
        payableDays,
        workedHoursCredited,
        payableHours,
        hourlyRate,
        totalActiveHours: Number((totalActiveSeconds / 3600).toFixed(1)),
        avgFocusScore,
        basePay,
        estimatedPayout,
        kycStatus,
        bankDetails: bankInfo,
        payoutStatus,
        paidAmount: payoutRec?.status === "paid" ? payoutRec.paidAmount : estimatedPayout,
        paymentMethod: payoutRec?.paymentMethod || "",
        utrNumber: payoutRec?.utrNumber || "",
        remarks: payoutRec?.remarks || "",
        paidAt: payoutRec?.paidAt || null,
        paidByName: payoutRec?.paidByName || "",
      };
    });

    return NextResponse.json({
      month,
      workingDaysInMonth: defaultWorkingDaysInMonth,
      policy: workforcePolicy,
      rows: payrollRows,
      recentPayouts: recentMinePayouts,
    });
  } catch (err: any) {
    console.error("WorkOS payroll GET error:", err);
    return NextResponse.json({ error: err.message || "Server error" }, { status: 500 });
  }
}

const ALLOWED_PAYMENT_METHODS = [
  "bank_transfer",
  "upi",
  "neft",
  "imps",
  "cash",
  "other",
] as const;

async function markMemberPayoutPaid({
  targetMember,
  month,
  paidAmount,
  paymentMethod,
  utrNumber,
  remarks,
  basePay,
  workingDaysInMonth,
  presentDays,
  paidLeavesCovered,
  payableDays,
  paidById,
  paidByName,
}: {
  targetMember: any;
  month: string;
  paidAmount: number;
  paymentMethod: string;
  utrNumber: string;
  remarks: string;
  basePay: number;
  workingDaysInMonth: number;
  presentDays: number;
  paidLeavesCovered: number;
  payableDays: number;
  paidById: any;
  paidByName: string;
}) {
  const now = new Date();
  const record = await WorkPayroll.findOneAndUpdate(
    { userId: targetMember._id, month },
    {
      $set: {
        status: "paid",
        basePay,
        workingDaysInMonth,
        presentDays,
        paidLeavesCovered,
        payableDays,
        paidAmount,
        paymentMethod,
        utrNumber,
        remarks,
        paidAt: now,
        paidBy: paidById,
        paidByName,
      },
    },
    { upsert: true, new: true }
  );

  if (targetMember.email) {
    const appUrl = process.env.NEXT_PUBLIC_APP_URL || "https://www.weboryskills.in";
    const payTypeLabel = targetMember.role === "intern" ? "Monthly Stipend" : "Monthly Salary";
    import("@/lib/mail")
      .then(({ sendEmail }) =>
        sendEmail({
          to: targetMember.email,
          subject: `${payTypeLabel} Credited for ${month} — ₹${paidAmount.toLocaleString("en-IN")}`,
          category: "website_accounts",
          html: `
            <div style="font-family:Arial,sans-serif;max-width:560px;margin:0 auto;padding:24px;background:#0a0c0f;color:#f4f4f5;border-radius:12px;border:1px solid #1f2937;">
              <h2 style="margin:0 0 8px;color:#10b981;">${payTypeLabel} Paid</h2>
              <p style="font-size:14px;color:#d4d4d8;">Hi ${targetMember.firstName}, your ${payTypeLabel.toLowerCase()} for <strong>${month}</strong> has been marked as paid.</p>
              <div style="margin:18px 0;padding:16px;background:#050505;border:1px solid #10b981;border-radius:8px;font-size:13px;line-height:1.7;">
                <div><strong>Amount Paid:</strong> ₹${paidAmount.toLocaleString("en-IN")}</div>
                <div><strong>Payment Mode:</strong> ${paymentMethod.replace("_", " ").toUpperCase()}</div>
                <div><strong>UTR / Ref ID:</strong> <span style="font-family:monospace;color:#34d399;">${utrNumber}</span></div>
                ${remarks ? `<div><strong>Note:</strong> ${remarks}</div>` : ""}
              </div>
              <a href="${appUrl}/work-os" style="display:inline-block;padding:10px 18px;background:#059669;color:#ffffff;text-decoration:none;border-radius:8px;font-weight:600;font-size:13px;">View Payslip in Webory Skills</a>
            </div>
          `,
        })
      )
      .catch(() => {});
  }

  return record;
}

export async function POST(req: NextRequest) {
  try {
    const { user, error, status } = await getWorkforceUser();
    if (!user) return NextResponse.json({ error }, { status });
    if (!isWorkforceManager(user.role)) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const body = await req.json();
    const { action, userId: targetUserId, month } = body;

    if (action === "bulk_mark_paid") {
      if (!month || !/^\d{4}-\d{2}$/.test(month)) {
        return NextResponse.json({ error: "Valid month (YYYY-MM) is required" }, { status: 400 });
      }
      const items = Array.isArray(body.items) ? body.items : [];
      if (items.length === 0) {
        return NextResponse.json({ error: "No pending members provided." }, { status: 400 });
      }
      const batchUtr = String(body.batchUtr || "").trim().slice(0, 80);
      if (!batchUtr) {
        return NextResponse.json(
          { error: "Please enter Bank Batch Reference / UTR prefix." },
          { status: 400 }
        );
      }
      const paymentMethod = ALLOWED_PAYMENT_METHODS.includes(body.paymentMethod)
        ? body.paymentMethod
        : "neft";
      const remarks = String(body.remarks || "Bulk Bank NEFT Payout").trim().slice(0, 200);
      const paidByName = `${user.firstName || ""} ${user.lastName || ""}`.trim() || user.email;

      const userIds = items.map((i: any) => i.userId).filter(Boolean);
      const memberDocs = (await User.find({ _id: { $in: userIds } })
        .select("firstName lastName email role workProfile")
        .lean()) as any[];
      const memberMap = new Map<string, any>();
      memberDocs.forEach((m) => memberMap.set(String(m._id), m));

      let paidCount = 0;
      let totalPaidAmount = 0;
      for (const item of items) {
        const member = memberMap.get(String(item.userId));
        if (!member) continue;
        const paidAmount = Math.max(0, Math.round(Number(item.paidAmount) || 0));
        if (paidAmount <= 0) continue;

        await markMemberPayoutPaid({
          targetMember: member,
          month,
          paidAmount,
          paymentMethod,
          utrNumber: batchUtr,
          remarks,
          basePay: Number(item.basePay ?? member.workProfile?.monthlyStipendOrSalary ?? 0),
          workingDaysInMonth: Number(item.workingDaysInMonth || 26),
          presentDays: Number(item.presentDays || 0),
          paidLeavesCovered: Number(item.paidLeavesCovered || 0),
          payableDays: Number(item.payableDays || 0),
          paidById: user._id,
          paidByName,
        });
        paidCount++;
        totalPaidAmount += paidAmount;
      }

      return NextResponse.json({
        success: true,
        paidCount,
        totalPaidAmount,
        message: `Marked ${paidCount} members Paid (₹${totalPaidAmount.toLocaleString("en-IN")}) & sent receipts.`,
      });
    }

    if (!targetUserId) {
      return NextResponse.json({ error: "userId is required" }, { status: 400 });
    }

    if (action === "verify_kyc" || action === "reject_kyc") {
      const nextStatus = action === "verify_kyc" ? "verified" : "rejected";
      const kycNote = String(body.kycNote || "").slice(0, 200);
      const updated = (await User.findByIdAndUpdate(
        targetUserId,
        {
          $set: {
            "workProfile.bankDetails.kycStatus": nextStatus,
            "workProfile.bankDetails.kycNote": kycNote,
          },
        },
        { new: true, strict: false }
      )
        .select("firstName email workProfile.bankDetails")
        .lean()) as any;

      if (!updated) {
        return NextResponse.json({ error: "Member not found" }, { status: 404 });
      }
      return NextResponse.json({
        success: true,
        kycStatus: nextStatus,
        message:
          nextStatus === "verified"
            ? `${updated.firstName}'s Bank KYC marked as Verified.`
            : `${updated.firstName}'s Bank KYC rejected.`,
      });
    }

    if (!month || !/^\d{4}-\d{2}$/.test(month)) {
      return NextResponse.json({ error: "Valid month (YYYY-MM) is required" }, { status: 400 });
    }

    if (action === "mark_paid") {
      const paidAmount = Math.max(0, Math.round(Number(body.paidAmount) || 0));
      const paymentMethod = ALLOWED_PAYMENT_METHODS.includes(body.paymentMethod)
        ? body.paymentMethod
        : "bank_transfer";
      const utrNumber = String(body.utrNumber || "").trim().slice(0, 80);
      const remarks = String(body.remarks || "").trim().slice(0, 200);

      if (!utrNumber) {
        return NextResponse.json(
          { error: "Please enter UTR / Transaction Reference ID." },
          { status: 400 }
        );
      }

      const targetMember = (await User.findById(targetUserId)
        .select("firstName lastName email role workProfile")
        .lean()) as any;
      if (!targetMember) {
        return NextResponse.json({ error: "Member not found" }, { status: 404 });
      }

      const paidByName = `${user.firstName || ""} ${user.lastName || ""}`.trim() || user.email;
      const record = await markMemberPayoutPaid({
        targetMember,
        month,
        paidAmount,
        paymentMethod,
        utrNumber,
        remarks,
        basePay: Number(body.basePay ?? targetMember.workProfile?.monthlyStipendOrSalary ?? 0),
        workingDaysInMonth: Number(body.workingDaysInMonth || 26),
        presentDays: Number(body.presentDays || 0),
        paidLeavesCovered: Number(body.paidLeavesCovered || 0),
        payableDays: Number(body.payableDays || 0),
        paidById: user._id,
        paidByName,
      });

      return NextResponse.json({
        success: true,
        record,
        message: `Marked ${targetMember.firstName} as Paid (₹${paidAmount.toLocaleString("en-IN")}).`,
      });
    }

    if (action === "mark_pending") {
      await WorkPayroll.findOneAndUpdate(
        { userId: targetUserId, month },
        {
          $set: {
            status: "pending",
            utrNumber: "",
            paidAt: null,
          },
        }
      );
      return NextResponse.json({
        success: true,
        message: "Payroll status reverted to Pending.",
      });
    }

    return NextResponse.json({ error: "Unknown action" }, { status: 400 });
  } catch (err: any) {
    console.error("WorkOS payroll POST error:", err);
    return NextResponse.json({ error: err.message || "Server error" }, { status: 500 });
  }
}
