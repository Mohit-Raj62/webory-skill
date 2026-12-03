import { NextRequest, NextResponse } from "next/server";
import WorkMessage from "@/models/WorkMessage";
import { getWorkforceUser, isWorkforceMember, isWorkforceManager } from "@/lib/workforce";

export async function GET(req: NextRequest) {
  try {
    const { user, error, status } = await getWorkforceUser();
    if (!user) return NextResponse.json({ error }, { status });
    if (!isWorkforceMember(user.role)) {
      return NextResponse.json({ error: "Workforce access required" }, { status: 403 });
    }

    const { searchParams } = new URL(req.url);
    const channel = searchParams.get("channel") || "general";

    const messages = await WorkMessage.find({ channel })
      .sort({ createdAt: -1 })
      .limit(50)
      .lean();

    return NextResponse.json({ messages: messages.reverse() });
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

    const { channel, text, isAnnouncement, huddleRoom } = await req.json();
    if (!text || !String(text).trim()) {
      return NextResponse.json({ error: "Message text is required" }, { status: 400 });
    }

    const message = await WorkMessage.create({
      channel: String(channel || "general").slice(0, 60),
      sender: user._id,
      senderName: `${user.firstName} ${user.lastName}`.trim(),
      senderRole: user.role,
      senderDepartment: user.workProfile?.department || "General",
      text: String(text).trim().slice(0, 2000),
      isAnnouncement: Boolean(isAnnouncement) && isWorkforceManager(user.role),
      huddleRoom: huddleRoom ? String(huddleRoom).slice(0, 100) : null,
    });

    return NextResponse.json({ success: true, message }, { status: 201 });
  } catch (err: any) {
    return NextResponse.json({ error: err.message || "Server error" }, { status: 500 });
  }
}
