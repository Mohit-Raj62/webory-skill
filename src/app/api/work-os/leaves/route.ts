import { NextRequest, NextResponse } from "next/server";
import WorkLeave from "@/models/WorkLeave";
import {
  getWorkforceUser,
  isWorkforceMember,
  isWorkforceManager,
} from "@/lib/workforce";

function computeDaysInclusive(startStr: string, endStr: string, leaveType: string): number {
  if (leaveType === "half_day") return 0.5;
  const start = new Date(`${startStr}T00:00:00Z`);
  const end = new Date(`${endStr}T00:00:00Z`);
  if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime()) || end < start) {
    return 0;
  }
  const diffDays = Math.round((end.getTime() - start.getTime()) / 86400_000) + 1;
  return Math.max(1, Math.min(31, diffDays));
}

export async function GET(req: NextRequest) {
  try {
    const { user, error, status } = await getWorkforceUser();
    if (!user) return NextResponse.json({ error }, { status });
    if (!isWorkforceMember(user.role)) {
      return NextResponse.json({ error: "Workforce access required" }, { status: 403 });
    }

    const { searchParams } = new URL(req.url);
    const scope = searchParams.get("scope") || "mine";
    const statusFilter = searchParams.get("status");
    const department = searchParams.get("department");

    const query: Record<string, any> = {};
    if (scope === "all" && isWorkforceManager(user.role)) {
      if (statusFilter && statusFilter !== "ALL") query.status = statusFilter;
      if (department && department !== "ALL") query.department = department;
    } else {
      query.userId = user._id;
    }

    const leaves = await WorkLeave.find(query)
      .populate("userId", "firstName lastName email role workProfile")
      .populate("reviewedBy", "firstName lastName role")
      .sort({ createdAt: -1 })
      .limit(100)
      .lean();

    return NextResponse.json({ leaves });
  } catch (err: any) {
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

    const { leaveType, startDate, endDate, reason } = await req.json();
    if (!["sick", "casual", "half_day", "wfh"].includes(leaveType)) {
      return NextResponse.json({ error: "Invalid leave/WFH type" }, { status: 400 });
    }
    if (!startDate || !reason?.trim()) {
      return NextResponse.json(
        { error: "Start date and reason are required." },
        { status: 400 }
      );
    }

    const resolvedEnd = leaveType === "half_day" ? startDate : endDate || startDate;
    const daysCount = computeDaysInclusive(startDate, resolvedEnd, leaveType);
    if (daysCount <= 0) {
      return NextResponse.json(
        { error: "End date must be on or after start date." },
        { status: 400 }
      );
    }

    const leave = await WorkLeave.create({
      userId: user._id,
      department: user.workProfile?.department || "General",
      leaveType,
      startDate,
      endDate: resolvedEnd,
      daysCount,
      reason: String(reason).trim().slice(0, 1000),
      status: "pending",
    });

    const populated = await WorkLeave.findById(leave._id)
      .populate("userId", "firstName lastName email role workProfile")
      .lean();

    return NextResponse.json({ success: true, leave: populated }, { status: 201 });
  } catch (err: any) {
    return NextResponse.json({ error: err.message || "Server error" }, { status: 500 });
  }
}

export async function PATCH(req: NextRequest) {
  try {
    const { user, error, status } = await getWorkforceUser();
    if (!user) return NextResponse.json({ error }, { status });
    if (!isWorkforceManager(user.role)) {
      return NextResponse.json(
        { error: "Only Managers, Admins, or Superadmins can approve/reject leaves." },
        { status: 403 }
      );
    }

    const { leaveId, decision, reviewNote } = await req.json();
    if (!leaveId || !["approved", "rejected"].includes(decision)) {
      return NextResponse.json({ error: "leaveId and valid decision required" }, { status: 400 });
    }

    const leave = await WorkLeave.findByIdAndUpdate(
      leaveId,
      {
        $set: {
          status: decision,
          reviewedBy: user._id,
          reviewedAt: new Date(),
          reviewNote: String(reviewNote || "").slice(0, 500),
        },
      },
      { new: true }
    )
      .populate("userId", "firstName lastName email role workProfile")
      .populate("reviewedBy", "firstName lastName role")
      .lean();

    if (!leave) {
      return NextResponse.json({ error: "Leave request not found" }, { status: 404 });
    }

    return NextResponse.json({ success: true, leave });
  } catch (err: any) {
    return NextResponse.json({ error: err.message || "Server error" }, { status: 500 });
  }
}
