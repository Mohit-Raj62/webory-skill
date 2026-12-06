import { NextRequest, NextResponse } from "next/server";
import { cookies } from "next/headers";
import WorkSession from "@/models/WorkSession";
import WorkTask from "@/models/WorkTask";
import EmployeeVerification from "@/models/EmployeeVerification";
import {
  getWorkforceUser,
  isWorkforceMember,
  getISTDateString,
  getISTHour,
  computeLiveStatus,
  computeFocusScore,
  getWorkforcePolicy,
} from "@/lib/workforce";
import { escapeRegex } from "@/lib/auth-lookup";
import {
  computeBreakOverSeconds,
  computeTotalOverBreakSeconds,
  formatTime12h,
  isWithinBreakWindow,
  resolveMemberPolicy,
} from "@/lib/workforce-policy";

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function closeOpenBreak(session: any, now: Date) {
  const openBreak = session.breaks.find((b: any) => !b.end);
  if (openBreak) {
    openBreak.end = now;
    openBreak.overBreakSeconds = computeBreakOverSeconds(openBreak, now.getTime());
  }
  session.totalOverBreakSeconds = computeTotalOverBreakSeconds(session.breaks, now.getTime());
}

export async function GET() {
  try {
    const { user, error, status } = await getWorkforceUser();
    if (!user) return NextResponse.json({ error }, { status });
    if (!isWorkforceMember(user.role)) {
      return NextResponse.json(
        { error: "Access restricted to Webory employees, interns, and managers." },
        { status: 403 }
      );
    }

    const today = getISTDateString();
    const hasProfileBank = Boolean(
      user.workProfile?.bankDetails?.accountNumber || user.workProfile?.bankDetails?.upiId
    );
    const [todaySession, history, workforcePolicy, legacyVerification] = await Promise.all([
      WorkSession.findOne({ userId: user._id, date: today }).lean(),
      WorkSession.find({ userId: user._id })
        .sort({ date: -1 })
        .limit(14)
        .select("date status clockIn clockOut activeSeconds idleSeconds awaySeconds focusScore tabSwitchCount eodReport ecoModeEnabled")
        .lean(),
      getWorkforcePolicy(),
      !hasProfileBank
        ? EmployeeVerification.findOne({
            $or: [
              { userId: user._id },
              { email: { $regex: new RegExp(`^${escapeRegex(user.email || "")}$`, "i") } },
            ],
          })
            .select("bankDetails")
            .lean()
        : Promise.resolve(null),
    ]);
    const myPolicy = resolveMemberPolicy(
      workforcePolicy,
      user.role,
      user.workProfile?.employmentType
    );

    const hasLegacyBank = Boolean((legacyVerification as any)?.bankDetails?.accountNumber);
    const hasBankKyc = hasProfileBank || hasLegacyBank;
    const bankKycStatus = hasProfileBank
      ? user.workProfile?.bankDetails?.kycStatus || "pending"
      : hasLegacyBank
      ? "verified"
      : "not_submitted";

    const cookieStore = await cookies();
    const expectedGate = `${user._id}:${user.currentSessionId || "active"}`;
    const idGateVerified = cookieStore.get("wos_verified")?.value === expectedGate;

    return NextResponse.json({
      idGateVerified,
      hasBankKyc,
      bankKycStatus,
      policy: myPolicy,
      workforcePolicy,
      user: {
        _id: user._id,
        firstName: user.firstName,
        lastName: user.lastName,
        email: user.email,
        role: user.role,
        avatar: user.avatar,
        xp: user.xp,
        workProfile: user.workProfile || {
          department: "General",
          designation: user.role === "intern" ? "Intern" : "Team Member",
          employmentType: user.role === "intern" ? "intern" : "full_time",
        },
      },
      today,
      session: todaySession
        ? { ...todaySession, computedStatus: computeLiveStatus(todaySession) }
        : null,
      history,
    });
  } catch (err: any) {
    console.error("WorkOS session GET error:", err);
    return NextResponse.json({ error: err.message || "Server error" }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const { user, error, status } = await getWorkforceUser();
    if (!user) return NextResponse.json({ error }, { status });
    if (!isWorkforceMember(user.role)) {
      return NextResponse.json({ error: "Workforce access required" }, { status: 403 });
    }

    const body = await req.json();
    const { action } = body;
    const today = getISTDateString();
    const now = new Date();
    const currentHour = getISTHour(now);
    const department = user.workProfile?.department || "General";

    let session = await WorkSession.findOne({ userId: user._id, date: today });

    if (action === "clock_in") {
      if (!session) {
        session = await WorkSession.create({
          userId: user._id,
          date: today,
          department,
          status: "online",
          clockIn: now,
          lastHeartbeat: now,
          lastActivityAt: now,
          ecoModeEnabled: body.ecoModeEnabled ?? true,
          deviceSignature: String(body.deviceSignature || "").slice(0, 120),
          currentApp: body.currentApp || "TaskBoard",
        });
      } else {
        // Resume shift if previously clocked out or re-entering OS
        session.status = "online";
        session.clockOut = null;
        session.lastHeartbeat = now;
        session.lastActivityAt = now;
        session.department = department;
        if (body.deviceSignature) {
          session.deviceSignature = String(body.deviceSignature).slice(0, 120);
        }
        await session.save();
      }

      return NextResponse.json({
        success: true,
        session: { ...session.toObject(), computedStatus: "online" },
      });
    }

    if (!session) {
      return NextResponse.json(
        { error: "Please Clock In first to start your shift." },
        { status: 400 }
      );
    }

    if (action === "take_break") {
      if (session.status !== "break") {
        const workforcePolicy = await getWorkforcePolicy();
        const myPolicy = resolveMemberPolicy(
          workforcePolicy,
          user.role,
          user.workProfile?.employmentType
        );
        const requestedType =
          body.breakType === "morning_tea" ||
          body.breakType === "lunch" ||
          body.breakType === "evening"
            ? (body.breakType as "morning_tea" | "lunch" | "evening")
            : "morning_tea";

        const rule = myPolicy.breaks[requestedType];
        if (!rule.enabled || (rule.requirement === "not_compulsory" && rule.durationMinutes === 0)) {
          return NextResponse.json(
            { error: `${rule.label} is not enabled for your role policy.` },
            { status: 400 }
          );
        }

        // Daily quota lock (default 1 per day per break type)
        const usedTodayCount = (session.breaks || []).filter(
          (b: any) => b.breakType === requestedType
        ).length;
        const limitPerDay = rule.maxPerDay || 1;
        if (usedTodayCount >= limitPerDay) {
          return NextResponse.json(
            {
              error: `You have already used your ${rule.label} for today (${limitPerDay}/day limit).`,
            },
            { status: 400 }
          );
        }

        // Optional strict IST time window check
        if (myPolicy.strictBreakWindows && !isWithinBreakWindow(rule, now)) {
          return NextResponse.json(
            {
              error: `${rule.label} is only available between ${formatTime12h(
                rule.windowStart
              )} and ${formatTime12h(rule.windowEnd)} IST.`,
            },
            { status: 400 }
          );
        }

        session.status = "break";
        session.breaks.push({
          start: now,
          end: null,
          reason: rule.label,
          breakType: requestedType,
          allowedMinutes: rule.durationMinutes,
          overBreakSeconds: 0,
        });
      }
      session.lastHeartbeat = now;
      await session.save();
      return NextResponse.json({
        success: true,
        session: { ...session.toObject(), computedStatus: "break" },
      });
    }

    if (action === "resume_work") {
      closeOpenBreak(session, now);
      session.status = "online";
      session.lastHeartbeat = now;
      session.lastActivityAt = now;
      await session.save();
      return NextResponse.json({
        success: true,
        session: { ...session.toObject(), computedStatus: "online" },
      });
    }

    if (action === "presence_ack") {
      session.presenceCheck = {
        pending: false,
        sentAt: session.presenceCheck?.sentAt || now,
        respondedAt: now,
        missedCount: session.presenceCheck?.missedCount || 0,
      };
      session.status = "online";
      session.lastHeartbeat = now;
      session.lastActivityAt = now;
      await session.save();
      return NextResponse.json({ success: true, session: session.toObject() });
    }

    if (action === "heartbeat") {
      // Cap batched deltas to prevent tampered jumps (max 5 minutes per batch)
      const deltaActive = Math.max(0, Math.min(300, Math.round(Number(body.deltaActiveSec) || 0)));
      const deltaIdle = Math.max(0, Math.min(300, Math.round(Number(body.deltaIdleSec) || 0)));
      const deltaAway = Math.max(0, Math.min(300, Math.round(Number(body.deltaAwaySec) || 0)));
      const tabSwitches = Math.max(0, Math.min(50, Math.round(Number(body.tabSwitches) || 0)));

      if (session.status !== "break" && !session.clockOut) {
        session.activeSeconds += deltaActive;
        session.idleSeconds += deltaIdle;
        session.awaySeconds += deltaAway;
        session.tabSwitchCount += tabSwitches;

        // Update hourly Eco bucket
        const bucket = session.hourlyBuckets.find((b: any) => b.hour === currentHour);
        if (!bucket) {
          session.hourlyBuckets.push({
            hour: currentHour,
            activeSec: deltaActive,
            idleSec: deltaIdle,
            awaySec: deltaAway,
          });
        } else {
          bucket.activeSec += deltaActive;
          bucket.idleSec += deltaIdle;
          bucket.awaySec += deltaAway;
        }

        session.focusScore = computeFocusScore(
          session.activeSeconds,
          session.idleSeconds,
          session.awaySeconds,
          session.tabSwitchCount
        );

        session.status = body.isIdle ? "idle" : "online";
        if (deltaActive > 0) {
          session.lastActivityAt = now;
        }
      }

      session.lastHeartbeat = now;
      if (body.currentApp) session.currentApp = String(body.currentApp).slice(0, 40);
      if (body.currentTaskId !== undefined) session.currentTaskId = body.currentTaskId || null;
      if (body.currentTaskKey !== undefined) session.currentTaskKey = String(body.currentTaskKey || "").slice(0, 24);
      if (typeof body.ecoModeEnabled === "boolean") session.ecoModeEnabled = body.ecoModeEnabled;

      await session.save();

      // Credit active time directly to the task being worked on inside Webory OS
      if (body.currentTaskId && deltaActive > 0) {
        await WorkTask.findOneAndUpdate(
          { _id: body.currentTaskId, assignee: user._id },
          {
            $inc: { activeSecondsSpent: deltaActive },
            $set: { lastWorkedAt: now },
          }
        ).catch(() => {});
      }

      const workforcePolicy = await getWorkforcePolicy();
      const myPolicy = resolveMemberPolicy(
        workforcePolicy,
        user.role,
        user.workProfile?.employmentType
      );

      return NextResponse.json({
        success: true,
        policy: myPolicy,
        session: {
          ...session.toObject(),
          computedStatus: computeLiveStatus(session),
        },
      });
    }

    if (action === "clock_out_eod") {
      const completedSummary = String(body.completedSummary || "").trim();
      if (!completedSummary) {
        return NextResponse.json(
          { error: "Please enter a brief EOD summary of what you completed today." },
          { status: 400 }
        );
      }

      closeOpenBreak(session, now);

      const deltaActive = Math.max(0, Math.min(300, Math.round(Number(body.deltaActiveSec) || 0)));
      const deltaIdle = Math.max(0, Math.min(300, Math.round(Number(body.deltaIdleSec) || 0)));
      const deltaAway = Math.max(0, Math.min(300, Math.round(Number(body.deltaAwaySec) || 0)));
      session.activeSeconds += deltaActive;
      session.idleSeconds += deltaIdle;
      session.awaySeconds += deltaAway;
      session.focusScore = computeFocusScore(
        session.activeSeconds,
        session.idleSeconds,
        session.awaySeconds,
        session.tabSwitchCount
      );

      session.status = "offline";
      session.clockOut = now;
      session.lastHeartbeat = now;
      session.eodReport = {
        completedSummary: completedSummary.slice(0, 2000),
        blockers: String(body.blockers || "").slice(0, 1000),
        nextDayPlan: String(body.nextDayPlan || "").slice(0, 1000),
        submittedAt: now,
      };
      await session.save();

      return NextResponse.json({
        success: true,
        session: { ...session.toObject(), computedStatus: "offline" },
      });
    }

    return NextResponse.json({ error: "Unknown action" }, { status: 400 });
  } catch (err: any) {
    console.error("WorkOS session POST error:", err);
    return NextResponse.json({ error: err.message || "Server error" }, { status: 500 });
  }
}
