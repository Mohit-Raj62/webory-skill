import { NextRequest, NextResponse } from "next/server";
import WorkTask from "@/models/WorkTask";
import User from "@/models/User";
import {
  getWorkforceUser,
  isWorkforceMember,
  isWorkforceManager,
} from "@/lib/workforce";

export async function GET(req: NextRequest) {
  try {
    const { user, error, status } = await getWorkforceUser();
    if (!user) return NextResponse.json({ error }, { status });
    if (!isWorkforceMember(user.role)) {
      return NextResponse.json({ error: "Workforce access required" }, { status: 403 });
    }

    const { searchParams } = new URL(req.url);
    const department = searchParams.get("department");
    const scope = searchParams.get("scope") || "mine";

    const query: Record<string, any> = {};
    const canManage = isWorkforceManager(user.role);

    if (scope === "all" && canManage) {
      if (department && department !== "ALL") query.department = department;
    } else if (scope === "department") {
      query.department = user.workProfile?.department || "General";
    } else {
      query.assignee = user._id;
    }

    const tasks = await WorkTask.find(query)
      .populate("assignee", "firstName lastName email role avatar workProfile")
      .populate("assignedBy", "firstName lastName role")
      .sort({ priority: 1, createdAt: -1 })
      .lean();

    return NextResponse.json({ tasks });
  } catch (err: any) {
    console.error("WorkOS tasks GET error:", err);
    return NextResponse.json({ error: err.message || "Server error" }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const { user, error, status } = await getWorkforceUser();
    if (!user) return NextResponse.json({ error }, { status });
    if (!isWorkforceManager(user.role)) {
      return NextResponse.json(
        { error: "Only Managers, Admins, or Superadmins can assign tasks." },
        { status: 403 }
      );
    }

    const body = await req.json();
    const {
      title,
      description,
      department,
      taskType,
      priority,
      assigneeId,
      sprintName,
      dueDate,
      estimatedMinutes,
      checklist,
      referenceLinks,
      initialCode,
      language,
    } = body;

    if (!title || !assigneeId || !dueDate) {
      return NextResponse.json(
        { error: "Title, Assignee, and Due Date are required." },
        { status: 400 }
      );
    }

    const assignee = await User.findById(assigneeId).select("_id workProfile role");
    if (!assignee) {
      return NextResponse.json({ error: "Assignee not found" }, { status: 404 });
    }

    const count = await WorkTask.countDocuments();
    const ticketNumber = 101 + count;
    const deptPrefix = String(department || assignee.workProfile?.department || "WBR")
      .slice(0, 3)
      .toUpperCase();
    const ticketKey = `${deptPrefix}-${ticketNumber}-${Math.floor(10 + Math.random() * 89)}`;

    const task = await WorkTask.create({
      ticketKey,
      title: String(title).trim(),
      description: String(description || ""),
      department: department || assignee.workProfile?.department || "Tech",
      taskType: taskType || "general",
      priority: priority || "P2",
      status: "todo",
      assignee: assigneeId,
      assignedBy: user._id,
      sprintName: sprintName || "Sprint-1",
      dueDate: new Date(dueDate),
      estimatedMinutes: Number(estimatedMinutes) || 120,
      checklist: Array.isArray(checklist)
        ? checklist
            .filter((item: any) => item?.text?.trim())
            .map((item: any, idx: number) => ({
              id: item.id || `chk-${idx + 1}`,
              text: String(item.text).trim(),
              done: false,
            }))
        : [],
      referenceLinks: Array.isArray(referenceLinks) ? referenceLinks : [],
      workspaceDraft: {
        code: initialCode || "",
        language: language || "typescript",
        notes: "",
        deliverableUrl: "",
        attachments: [],
      },
    });

    const populated = await WorkTask.findById(task._id)
      .populate("assignee", "firstName lastName email role avatar workProfile")
      .populate("assignedBy", "firstName lastName role")
      .lean();

    return NextResponse.json({ success: true, task: populated }, { status: 201 });
  } catch (err: any) {
    console.error("WorkOS tasks POST error:", err);
    return NextResponse.json({ error: err.message || "Server error" }, { status: 500 });
  }
}
