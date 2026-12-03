import { NextRequest, NextResponse } from "next/server";
import EmployeeVerification from "@/models/EmployeeVerification";
import { getWorkforceUser, isWorkforceMember } from "@/lib/workforce";

export async function POST(req: NextRequest) {
  try {
    const { user, error, status } = await getWorkforceUser();
    if (!user) return NextResponse.json({ error }, { status });
    if (!isWorkforceMember(user.role)) {
      return NextResponse.json(
        { error: "Access restricted to Webory employees, interns, and managers." },
        { status: 403 }
      );
    }

    const { employeeId } = await req.json();
    const entered = String(employeeId || "").trim().toUpperCase();
    if (!entered) {
      return NextResponse.json(
        { error: "Please enter your Employee ID or Intern ID." },
        { status: 400 }
      );
    }

    const assignedCode = String(user.workProfile?.employeeCode || "").trim().toUpperCase();
    const verification = await EmployeeVerification.findOne({ userId: user._id })
      .select("employeeId")
      .lean();
    const kycEmpId = String((verification as any)?.employeeId || "").trim().toUpperCase();

    const isAdminOrFounder = user.role === "admin" || user.role === "superadmin";
    const userEmail = String(user.email || "").trim().toUpperCase();

    const matched =
      (assignedCode && entered === assignedCode) ||
      (kycEmpId && entered === kycEmpId) ||
      (isAdminOrFounder && entered === userEmail);

    if (!matched) {
      return NextResponse.json(
        {
          error:
            "Invalid Employee / Intern ID for this account. Please check your assigned Webory ID.",
        },
        { status: 403 }
      );
    }

    const gateToken = `${user._id}:${user.currentSessionId || "active"}`;
    const response = NextResponse.json({ verified: true, employeeCode: assignedCode || kycEmpId || entered });
    response.cookies.set("wos_verified", gateToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      maxAge: 60 * 60 * 12, // 12 hours shift window
      path: "/",
    });

    return response;
  } catch (err: any) {
    return NextResponse.json({ error: err.message || "Verification failed" }, { status: 500 });
  }
}
