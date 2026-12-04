import { NextRequest, NextResponse } from "next/server";
import {
  getWorkforceUser,
  isWorkforceMember,
  isWorkforceManager,
  getWorkforcePolicy,
  saveWorkforcePolicy,
} from "@/lib/workforce";
import { DEFAULT_WORKFORCE_POLICY, resolveMemberPolicy } from "@/lib/workforce-policy";

export async function GET() {
  try {
    const { user, error, status } = await getWorkforceUser();
    if (!user) return NextResponse.json({ error }, { status });
    if (!isWorkforceMember(user.role)) {
      return NextResponse.json({ error: "Workforce access required" }, { status: 403 });
    }

    const policy = await getWorkforcePolicy();
    const myPolicy = resolveMemberPolicy(
      policy,
      user.role,
      user.workProfile?.employmentType
    );

    return NextResponse.json({ policy, myPolicy });
  } catch (err: any) {
    console.error("WorkOS policy GET error:", err);
    return NextResponse.json({ error: err.message || "Server error" }, { status: 500 });
  }
}

export async function PUT(req: NextRequest) {
  try {
    const { user, error, status } = await getWorkforceUser();
    if (!user) return NextResponse.json({ error }, { status });
    if (!isWorkforceManager(user.role)) {
      return NextResponse.json(
        { error: "Only Admins or Managers can update Workforce Policies." },
        { status: 403 }
      );
    }

    const body = await req.json();
    const updatedBy = `${user.firstName || ""} ${user.lastName || ""}`.trim() || user.email;

    const payloadToSave = body.resetToDefaults
      ? DEFAULT_WORKFORCE_POLICY
      : body.policy || body;

    const saved = await saveWorkforcePolicy(payloadToSave, updatedBy);
    return NextResponse.json({
      success: true,
      policy: saved,
      message: body.resetToDefaults
        ? "Workforce policies reset to defaults."
        : "Workforce policies & break rules saved.",
    });
  } catch (err: any) {
    console.error("WorkOS policy PUT error:", err);
    return NextResponse.json({ error: err.message || "Server error" }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  return PUT(req);
}
