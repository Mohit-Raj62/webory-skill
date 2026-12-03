import { NextRequest, NextResponse } from "next/server";
import WorkSubmission from "@/models/WorkSubmission";
import WorkTask from "@/models/WorkTask";
import User from "@/models/User";
import { getWorkforceUser, isWorkforceManager } from "@/lib/workforce";

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { user, error, status } = await getWorkforceUser();
    if (!user) return NextResponse.json({ error }, { status });
    if (!isWorkforceManager(user.role)) {
      return NextResponse.json(
        { error: "Only Managers, Admins, or Superadmins can review work." },
        { status: 403 }
      );
    }

    const { id } = await params;
    const { decision, reviewComments, qualityRating } = await req.json();

    if (!["approved", "changes_requested"].includes(decision)) {
      return NextResponse.json({ error: "Invalid review decision" }, { status: 400 });
    }

    const submission = await WorkSubmission.findById(id);
    if (!submission) {
      return NextResponse.json({ error: "Submission not found" }, { status: 404 });
    }

    submission.reviewStatus = decision;
    submission.reviewedBy = user._id;
    submission.reviewedAt = new Date();
    submission.reviewComments = String(reviewComments || "");
    if (qualityRating) submission.qualityRating = Math.min(5, Math.max(1, Number(qualityRating)));
    await submission.save();

    const taskUpdate: Record<string, any> = {
      status: decision === "approved" ? "done" : "changes_requested",
    };
    if (decision === "approved") {
      taskUpdate.completedAt = new Date();
      // Award performance XP on approval
      await User.findByIdAndUpdate(submission.submittedBy, { $inc: { xp: 50 } }).catch(() => {});
    }

    await WorkTask.findByIdAndUpdate(submission.taskId, { $set: taskUpdate });

    return NextResponse.json({ success: true, submission });
  } catch (err: any) {
    console.error("WorkOS review PATCH error:", err);
    return NextResponse.json({ error: err.message || "Server error" }, { status: 500 });
  }
}
