import { NextRequest, NextResponse } from "next/server";
import WorkTask from "@/models/WorkTask";
import {
  getWorkforceUser,
  isWorkforceMember,
  isWorkforceManager,
} from "@/lib/workforce";

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { user, error, status } = await getWorkforceUser();
    if (!user) return NextResponse.json({ error }, { status });
    if (!isWorkforceMember(user.role)) {
      return NextResponse.json({ error: "Workforce access required" }, { status: 403 });
    }

    const { id } = await params;
    const task = await WorkTask.findById(id);
    if (!task) {
      return NextResponse.json({ error: "Task not found" }, { status: 404 });
    }

    const canManage = isWorkforceManager(user.role);
    const isOwner = task.assignee.toString() === user._id.toString();

    if (!isOwner && !canManage) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const body = await req.json();
    if (body.status && ["todo", "in_progress", "in_review", "changes_requested", "done"].includes(body.status)) {
      // Employees can move to todo / in_progress / in_review; only managers mark done directly
      if (body.status === "done" && !canManage) {
        return NextResponse.json(
          { error: "Tasks must be submitted for review before marking Done." },
          { status: 403 }
        );
      }
      task.status = body.status;
      if (body.status === "done") task.completedAt = new Date();
    }

    if (Array.isArray(body.checklist)) {
      task.checklist = body.checklist;
    }

    if (body.workspaceDraft && typeof body.workspaceDraft === "object") {
      task.workspaceDraft = {
        ...task.workspaceDraft,
        ...body.workspaceDraft,
      };
      task.lastWorkedAt = new Date();
    }

    if (canManage) {
      if (body.priority) task.priority = body.priority;
      if (body.dueDate) task.dueDate = new Date(body.dueDate);
      if (body.assignee) task.assignee = body.assignee;
    }

    await task.save();

    const updated = await WorkTask.findById(task._id)
      .populate("assignee", "firstName lastName email role avatar workProfile")
      .populate("assignedBy", "firstName lastName role")
      .lean();

    return NextResponse.json({ success: true, task: updated });
  } catch (err: any) {
    console.error("WorkOS task PATCH error:", err);
    return NextResponse.json({ error: err.message || "Server error" }, { status: 500 });
  }
}

export async function DELETE(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { user, error, status } = await getWorkforceUser();
    if (!user) return NextResponse.json({ error }, { status });
    if (!isWorkforceManager(user.role)) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const { id } = await params;
    await WorkTask.findByIdAndDelete(id);
    return NextResponse.json({ success: true });
  } catch (err: any) {
    return NextResponse.json({ error: err.message || "Server error" }, { status: 500 });
  }
}
