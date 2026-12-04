import { NextRequest, NextResponse } from "next/server";
import User from "@/models/User";
import WorkSession from "@/models/WorkSession";
import WorkTask from "@/models/WorkTask";
import WorkSubmission from "@/models/WorkSubmission";
import {
  getWorkforceUser,
  isWorkforceManager,
  getISTDateString,
  computeLiveStatus,
  WORKFORCE_ROLES,
  getWorkforcePolicy,
} from "@/lib/workforce";
import { resolveMemberPolicy } from "@/lib/workforce-policy";

export async function GET(req: NextRequest) {
  try {
    const { user, error, status } = await getWorkforceUser();
    if (!user) return NextResponse.json({ error }, { status });
    if (!isWorkforceManager(user.role)) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const { searchParams } = new URL(req.url);
    const date = searchParams.get("date") || getISTDateString();
    const department = searchParams.get("department") || "ALL";

    const memberQuery: Record<string, any> = {
      role: { $in: ["intern", "employee", "manager"] },
    };
    const alumniQuery: Record<string, any> = {
      role: "student",
      "workProfile.offboardedAt": { $ne: null },
    };
    if (department !== "ALL") {
      memberQuery["workProfile.department"] = department;
      alumniQuery["workProfile.department"] = department;
    }

    const [members, alumniMembers, sessions, tasks, pendingSubmissions, allUsersForAssign, workforcePolicy] =
      await Promise.all([
        User.find(memberQuery)
          .select("firstName lastName email role avatar xp workProfile createdAt")
          .sort({ role: 1, firstName: 1 })
          .lean(),
        User.find(alumniQuery)
          .select("firstName lastName email role avatar xp workProfile createdAt")
          .sort({ "workProfile.offboardedAt": -1 })
          .limit(100)
          .lean(),
        WorkSession.find({ date }).lean(),
        WorkTask.find(department !== "ALL" ? { department } : {})
          .populate("assignee", "firstName lastName role workProfile")
          .sort({ createdAt: -1 })
          .limit(120)
          .lean(),
        WorkSubmission.find({
          reviewStatus: "pending",
          ...(department !== "ALL" ? { department } : {}),
        })
          .populate("taskId", "ticketKey title department taskType priority status")
          .populate("submittedBy", "firstName lastName email role avatar workProfile")
          .sort({ createdAt: -1 })
          .limit(50)
          .lean(),
        User.find({ role: { $in: ["student", "intern", "employee", "manager"] } })
          .select("firstName lastName email role workProfile")
          .sort({ createdAt: -1 })
          .limit(150)
          .lean(),
        getWorkforcePolicy(),
      ]);

    const sessionByUserId = new Map<string, any>();
    sessions.forEach((s: any) => sessionByUserId.set(String(s.userId), s));

    const liveFloor = members.map((m: any) => {
      const s = sessionByUserId.get(String(m._id)) || null;
      const liveStatus = computeLiveStatus(s);
      const memberTasks = tasks.filter(
        (t: any) => String(t.assignee?._id || t.assignee) === String(m._id)
      );
      return {
        ...m,
        liveStatus,
        session: s,
        taskStats: {
          total: memberTasks.length,
          inProgress: memberTasks.filter((t: any) => t.status === "in_progress").length,
          inReview: memberTasks.filter((t: any) => t.status === "in_review").length,
          done: memberTasks.filter((t: any) => t.status === "done").length,
        },
      };
    });

    const summary = {
      totalMembers: liveFloor.length,
      online: liveFloor.filter((m: any) => m.liveStatus === "online").length,
      idle: liveFloor.filter((m: any) => m.liveStatus === "idle").length,
      break: liveFloor.filter((m: any) => m.liveStatus === "break").length,
      offline: liveFloor.filter((m: any) => m.liveStatus === "offline").length,
      pendingReviews: pendingSubmissions.length,
      activeTasks: tasks.filter((t: any) => t.status === "in_progress").length,
    };

    // Gather historical session counts for offboarded alumni
    const alumniIds = alumniMembers.map((a: any) => a._id);
    const alumniHistoryAgg =
      alumniIds.length > 0
        ? await WorkSession.aggregate([
            { $match: { userId: { $in: alumniIds } } },
            {
              $group: {
                _id: "$userId",
                totalDays: { $sum: 1 },
                totalActiveSeconds: { $sum: "$activeSeconds" },
              },
            },
          ])
        : [];
    const alumniStatsMap = new Map<string, any>();
    alumniHistoryAgg.forEach((row: any) => alumniStatsMap.set(String(row._id), row));

    const offboardedHistory = alumniMembers.map((a: any) => {
      const stats = alumniStatsMap.get(String(a._id));
      const memberTasks = tasks.filter(
        (t: any) => String(t.assignee?._id || t.assignee) === String(a._id)
      );
      return {
        ...a,
        historyStats: {
          daysWorked: stats?.totalDays || 0,
          activeSeconds: stats?.totalActiveSeconds || 0,
          tasksTotal: memberTasks.length,
          tasksDone: memberTasks.filter((t: any) => t.status === "done").length,
        },
      };
    });

    return NextResponse.json({
      date,
      summary,
      liveFloor,
      offboardedHistory,
      tasks,
      pendingSubmissions,
      directoryCandidates: allUsersForAssign,
      policy: workforcePolicy,
    });
  } catch (err: any) {
    console.error("Admin workforce GET error:", err);
    return NextResponse.json({ error: err.message || "Server error" }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const { user, error, status } = await getWorkforceUser();
    if (!user) return NextResponse.json({ error }, { status });
    if (!isWorkforceManager(user.role)) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const body = await req.json();
    const { action } = body;

    if (action === "send_presence_ping") {
      const today = getISTDateString();
      const updated = await WorkSession.findOneAndUpdate(
        { userId: body.userId, date: today, clockOut: null },
        {
          $set: {
            "presenceCheck.pending": true,
            "presenceCheck.sentAt": new Date(),
          },
        },
        { new: true }
      );
      if (!updated) {
        return NextResponse.json(
          { error: "Employee does not have an active shift today." },
          { status: 400 }
        );
      }
      return NextResponse.json({ success: true, session: updated });
    }

    if (action === "assign_member") {
      const {
        targetUserId,
        role,
        department,
        designation,
        employmentType,
        employeeCode,
        monthlyStipendOrSalary,
        paidLeaveQuota,
      } = body;
      if (!targetUserId || !role) {
        return NextResponse.json({ error: "targetUserId and role are required" }, { status: 400 });
      }
      if (!(WORKFORCE_ROLES as readonly string[]).includes(role) && role !== "student") {
        return NextResponse.json({ error: "Invalid role" }, { status: 400 });
      }
      // Protect superadmin/admin from non-superadmin changes
      const target = await User.findById(targetUserId);
      if (!target) return NextResponse.json({ error: "User not found" }, { status: 404 });
      if (target.role === "superadmin" && user.role !== "superadmin") {
        return NextResponse.json({ error: "Cannot modify Superadmin" }, { status: 403 });
      }
      if ((role === "admin" || role === "superadmin") && user.role !== "superadmin") {
        return NextResponse.json({ error: "Only Superadmin can grant Admin role" }, { status: 403 });
      }

      const cleanCode = typeof employeeCode === "string" ? employeeCode.trim().toUpperCase() : "";
      if (cleanCode) {
        const existingCodeOwner = await User.findOne({
          _id: { $ne: targetUserId },
          "workProfile.employeeCode": cleanCode,
        })
          .select("_id")
          .lean();
        if (existingCodeOwner) {
          return NextResponse.json(
            { error: `Login ID ${cleanCode} is already assigned to another member.` },
            { status: 400 }
          );
        }
      }

      const code =
        cleanCode ||
        target.workProfile?.employeeCode ||
        `WBR-${role === "intern" ? "INT" : role === "manager" ? "MGR" : "EMP"}-${Math.floor(1000 + Math.random() * 9000)}`;

      const activePolicy = await getWorkforcePolicy();
      const rolePolicy = resolveMemberPolicy(
        activePolicy,
        role,
        employmentType || (role === "intern" ? "intern" : "full_time")
      );

      const updatedUser = await User.findByIdAndUpdate(
        targetUserId,
        {
          $set: {
            role,
            "workProfile.department": department || target.workProfile?.department || "Tech",
            "workProfile.designation":
              designation ||
              (role === "intern" ? "Department Intern" : role === "manager" ? "Team Lead" : "Associate"),
            "workProfile.employmentType":
              employmentType || (role === "intern" ? "intern" : "full_time"),
            "workProfile.employeeCode": code,
            "workProfile.shiftStart": rolePolicy.officeStart,
            "workProfile.shiftEnd": rolePolicy.officeEnd,
            "workProfile.isWorkOSActive": true,
            "workProfile.offboardedAt": null,
            ...(monthlyStipendOrSalary !== undefined
              ? { "workProfile.monthlyStipendOrSalary": Math.max(0, Number(monthlyStipendOrSalary) || 0) }
              : {}),
            ...(paidLeaveQuota !== undefined
              ? { "workProfile.paidLeaveQuota": Math.max(0, Number(paidLeaveQuota) || 0) }
              : {}),
          },
        },
        { new: true }
      ).select("-password");

      // Send Workforce ID Welcome Email (non-blocking)
      if (updatedUser?.email) {
        const appUrl = process.env.NEXT_PUBLIC_APP_URL || "https://www.weboryskills.in";
        import("@/lib/mail")
          .then(({ sendEmail }) =>
            sendEmail({
              to: updatedUser.email,
              subject: `Your Webory Workforce OS Login ID: ${code}`,
              category: "internship_recruitment",
              html: `
                <div style="font-family:Arial,sans-serif;max-width:560px;margin:0 auto;padding:24px;background:#0a0c0f;color:#f4f4f5;border-radius:12px;border:1px solid #1f2937;">
                  <h2 style="margin:0 0 8px;color:#10b981;">Welcome to Webory Skills Workforce OS</h2>
                  <p style="font-size:14px;color:#d4d4d8;line-height:1.5;">Hi ${updatedUser.firstName}, you have been onboarded as <strong>${updatedUser.workProfile?.designation || role}</strong> in the <strong>${updatedUser.workProfile?.department || "General"}</strong> department.</p>
                  <div style="margin:20px 0;padding:16px;background:#050505;border:1px solid #10b981;border-radius:8px;text-align:center;">
                    <div style="font-size:11px;color:#9ca3af;text-transform:uppercase;letter-spacing:1px;">Your Employee / Intern Login ID</div>
                    <div style="font-size:22px;font-weight:700;color:#34d399;letter-spacing:1.5px;margin-top:6px;font-family:monospace;">${code}</div>
                  </div>
                  <p style="font-size:13px;color:#a1a1aa;">Use this ID (with your Webory account password) to sign in at Workforce OS:</p>
                  <a href="${appUrl}/work-os" style="display:inline-block;margin-top:8px;padding:10px 20px;background:#059669;color:#ffffff;text-decoration:none;border-radius:8px;font-weight:600;font-size:13px;">Open Webory Workforce OS</a>
                </div>
              `,
            })
          )
          .catch(() => {});
      }

      return NextResponse.json({ success: true, user: updatedUser });
    }

    if (action === "resend_id_email") {
      const target = await User.findById(body.userId).select(
        "firstName email role workProfile"
      );
      if (!target || !target.email) {
        return NextResponse.json({ error: "User email not found" }, { status: 404 });
      }
      const code = target.workProfile?.employeeCode;
      if (!code) {
        return NextResponse.json(
          { error: "Member has no assigned Employee/Intern ID yet." },
          { status: 400 }
        );
      }

      const appUrl = process.env.NEXT_PUBLIC_APP_URL || "https://www.weboryskills.in";
      const { sendEmail } = await import("@/lib/mail");
      await sendEmail({
        to: target.email,
        subject: `Your Webory Workforce OS Login ID: ${code}`,
        category: "internship_recruitment",
        html: `
          <div style="font-family:Arial,sans-serif;max-width:560px;margin:0 auto;padding:24px;background:#0a0c0f;color:#f4f4f5;border-radius:12px;border:1px solid #1f2937;">
            <h2 style="margin:0 0 8px;color:#10b981;">Webory Skills Workforce OS Access</h2>
            <p style="font-size:14px;color:#d4d4d8;">Hi ${target.firstName}, here is your assigned Workforce OS Login ID:</p>
            <div style="margin:20px 0;padding:16px;background:#050505;border:1px solid #10b981;border-radius:8px;text-align:center;">
              <div style="font-size:11px;color:#9ca3af;text-transform:uppercase;letter-spacing:1px;">Employee / Intern ID</div>
              <div style="font-size:22px;font-weight:700;color:#34d399;letter-spacing:1.5px;margin-top:6px;font-family:monospace;">${code}</div>
            </div>
            <a href="${appUrl}/work-os" style="display:inline-block;padding:10px 20px;background:#059669;color:#ffffff;text-decoration:none;border-radius:8px;font-weight:600;font-size:13px;">Open Webory Workforce OS</a>
          </div>
        `,
      });

      return NextResponse.json({ success: true, message: `ID sent to ${target.email}` });
    }

    if (action === "update_compensation") {
      const { userId, monthlyStipendOrSalary, paidLeaveQuota } = body;
      if (!userId) {
        return NextResponse.json({ error: "userId is required" }, { status: 400 });
      }
      const update: Record<string, any> = {};
      if (monthlyStipendOrSalary !== undefined) {
        update["workProfile.monthlyStipendOrSalary"] = Math.max(
          0,
          Number(monthlyStipendOrSalary) || 0
        );
      }
      if (paidLeaveQuota !== undefined) {
        update["workProfile.paidLeaveQuota"] = Math.max(0, Number(paidLeaveQuota) || 0);
      }

      const updatedUser = await User.findByIdAndUpdate(
        userId,
        { $set: update },
        { new: true }
      ).select("-password");

      if (!updatedUser) {
        return NextResponse.json({ error: "User not found" }, { status: 404 });
      }
      return NextResponse.json({ success: true, user: updatedUser });
    }

    if (action === "offboard_member") {
      const { userId: targetId } = body;
      if (!targetId) {
        return NextResponse.json({ error: "userId is required" }, { status: 400 });
      }
      if (String(targetId) === String(user._id)) {
        return NextResponse.json(
          { error: "You cannot remove yourself from Workforce." },
          { status: 400 }
        );
      }

      const target = await User.findById(targetId);
      if (!target) {
        return NextResponse.json({ error: "Member not found" }, { status: 404 });
      }
      if (target.role === "admin" || target.role === "superadmin") {
        return NextResponse.json(
          { error: "Admin / Superadmin accounts cannot be offboarded here." },
          { status: 403 }
        );
      }

      const now = new Date();
      const updatedUser = await User.findByIdAndUpdate(
        targetId,
        {
          $set: {
            role: "student",
            currentSessionId: null,
            "workProfile.isWorkOSActive": false,
            "workProfile.offboardedAt": now,
            "workProfile.previousWorkRole": target.role,
          },
        },
        { new: true }
      ).select("-password");

      // Close today's active session cleanly while preserving all WorkSession, Task, Submission & Leave history
      const today = getISTDateString();
      await WorkSession.findOneAndUpdate(
        { userId: targetId, date: today, clockOut: null },
        { $set: { status: "offline", clockOut: now } }
      ).catch(() => {});

      return NextResponse.json({
        success: true,
        user: updatedUser,
        message: `${target.firstName} removed from active Workforce. All history preserved.`,
      });
    }

    return NextResponse.json({ error: "Unknown action" }, { status: 400 });
  } catch (err: any) {
    console.error("Admin workforce POST error:", err);
    return NextResponse.json({ error: err.message || "Server error" }, { status: 500 });
  }
}
