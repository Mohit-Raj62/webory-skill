import { NextRequest, NextResponse } from "next/server";
import WorkSubmission from "@/models/WorkSubmission";
import WorkTask from "@/models/WorkTask";
import WorkSession from "@/models/WorkSession";
import {
  getWorkforceUser,
  isWorkforceMember,
  isWorkforceManager,
  getISTDateString,
} from "@/lib/workforce";

export async function GET(req: NextRequest) {
  try {
    const { user, error, status } = await getWorkforceUser();
    if (!user) return NextResponse.json({ error }, { status });
    if (!isWorkforceMember(user.role)) {
      return NextResponse.json({ error: "Workforce access required" }, { status: 403 });
    }

    const { searchParams } = new URL(req.url);
    const taskId = searchParams.get("taskId");
    const reviewStatus = searchParams.get("reviewStatus");

    const query: Record<string, any> = {};
    if (taskId) query.taskId = taskId;
    if (reviewStatus) query.reviewStatus = reviewStatus;
    if (!isWorkforceManager(user.role)) {
      query.submittedBy = user._id;
    }

    const submissions = await WorkSubmission.find(query)
      .populate("taskId", "ticketKey title department taskType priority status")
      .populate("submittedBy", "firstName lastName email role avatar workProfile")
      .populate("reviewedBy", "firstName lastName role")
      .sort({ createdAt: -1 })
      .limit(60)
      .lean();

    return NextResponse.json({ submissions });
  } catch (err: any) {
    console.error("WorkOS submissions GET error:", err);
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
    const {
      taskId,
      deliverableType,
      deliverableUrl,
      codeSnapshot,
      notes,
      attachments,
      playback,
    } = body;

    if (!taskId) {
      return NextResponse.json({ error: "taskId is required" }, { status: 400 });
    }

    const task = await WorkTask.findById(taskId);
    if (!task) {
      return NextResponse.json({ error: "Task not found" }, { status: 404 });
    }

    if (task.assignee.toString() !== user._id.toString() && !isWorkforceManager(user.role)) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const today = getISTDateString();
    const session = await WorkSession.findOne({ userId: user._id, date: today }).lean();

    // Cap playback array for Eco Mode storage efficiency (max 40 keyframes)
    const compactPlayback = Array.isArray(playback)
      ? playback.slice(-40).map((p: any) => ({
          offsetSeconds: Number(p.offsetSeconds) || 0,
          content: String(p.content || "").slice(0, 12000),
        }))
      : [];

    const submission = await WorkSubmission.create({
      taskId: task._id,
      sessionId: session?._id || null,
      submittedBy: user._id,
      department: task.department,
      deliverableType: deliverableType || (task.taskType === "code" ? "code" : "report"),
      deliverableUrl: String(deliverableUrl || ""),
      codeSnapshot: String(codeSnapshot || ""),
      notes: String(notes || ""),
      attachments: Array.isArray(attachments) ? attachments : [],
      playback: compactPlayback,
      timeSpentSeconds: task.activeSecondsSpent || 0,
      activeSecondsAtSubmit: session?.activeSeconds || 0,
      focusScoreAtSubmit: session?.focusScore ?? 100,
      reviewStatus: "pending",
    });

    task.status = "in_review";
    task.workspaceDraft = {
      ...task.workspaceDraft,
      code: codeSnapshot ?? task.workspaceDraft?.code ?? "",
      notes: notes ?? task.workspaceDraft?.notes ?? "",
      deliverableUrl: deliverableUrl ?? task.workspaceDraft?.deliverableUrl ?? "",
    };
    task.lastWorkedAt = new Date();
    await task.save();

    return NextResponse.json({ success: true, submission, task }, { status: 201 });
  } catch (err: any) {
    console.error("WorkOS submissions POST error:", err);
    return NextResponse.json({ error: err.message || "Server error" }, { status: 500 });
  }
}
