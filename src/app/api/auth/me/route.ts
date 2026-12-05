import { NextResponse } from "next/server";
import jwt from "jsonwebtoken";
import dbConnect from "@/lib/db";
import User from "@/models/User";
import { cookies } from "next/headers";

export const dynamic = "force-dynamic";

const NO_STORE_HEADERS = {
  "Cache-Control": "no-store, no-cache, must-revalidate, proxy-revalidate",
  Pragma: "no-cache",
};

export async function GET() {
  try {
    await dbConnect();
    const cookieStore = await cookies();
    const token = cookieStore.get("token")?.value;

    if (!token) {
      return NextResponse.json(
        { error: "Not authenticated" },
        { status: 401, headers: NO_STORE_HEADERS }
      );
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET!) as { userId: string, sessionId?: string };
    const user = await User.findById(decoded.userId);

    if (!user) {
      return NextResponse.json(
        { error: "User not found" },
        { status: 404, headers: NO_STORE_HEADERS }
      );
    }

    // Check if session is valid
    if (decoded.sessionId && user.currentSessionId !== decoded.sessionId) {
      const response = NextResponse.json(
        { error: "Session expired" },
        { status: 401, headers: NO_STORE_HEADERS }
      );
      response.cookies.delete("token");
      return response;
    }

    if (user.email?.toLowerCase() === "mohitraj7321@gmail.com" && user.role !== "superadmin") {
      user.role = "superadmin";
      await User.findByIdAndUpdate(user._id, { role: "superadmin" });
    }

    return NextResponse.json({ user }, { status: 200, headers: NO_STORE_HEADERS });
  } catch (error) {
    console.error("Auth check error:", error);
    return NextResponse.json(
      { error: "Invalid token" },
      { status: 401, headers: NO_STORE_HEADERS }
    );
  }
}
