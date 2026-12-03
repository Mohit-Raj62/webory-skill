import { NextRequest, NextResponse } from "next/server";
import dbConnect from "@/lib/db";
import BlogSubscriber from "@/models/BlogSubscriber";
import User from "@/models/User";
import { getDataFromToken } from "@/helpers/getDataFromToken";
import { sendEmail } from "@/lib/mail";

const SUBSCRIBER_COOKIE = "webory_blog_sub_email";
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

async function getCurrentUserInfo(request: NextRequest) {
  try {
    const userId = await getDataFromToken(request);
    if (!userId) return null;
    const user = await User.findById(userId).select("_id email firstName lastName").lean();
    return user || null;
  } catch {
    return null;
  }
}

// GET: Return total active blog subscribers and current user's subscription state
export async function GET(request: NextRequest) {
  try {
    await dbConnect();

    const user = await getCurrentUserInfo(request);
    const cookieEmail = request.cookies.get(SUBSCRIBER_COOKIE)?.value?.trim().toLowerCase() || "";
    const lookupEmail = (user?.email || cookieEmail || "").trim().toLowerCase();

    const [subscribersCount, existingSub] = await Promise.all([
      BlogSubscriber.countDocuments({ status: "active" }),
      lookupEmail
        ? BlogSubscriber.findOne({ email: lookupEmail, status: "active" }).select("email name").lean()
        : Promise.resolve(null),
    ]);

    return NextResponse.json({
      subscribersCount,
      subscribed: Boolean(existingSub),
      subscriberEmail: existingSub ? (existingSub as any).email : null,
      prefillEmail: user?.email || null,
      prefillName: user ? `${user.firstName || ""} ${user.lastName || ""}`.trim() : null,
    });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Failed to check subscription status";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

// POST: Subscribe to Webory Skills Blog updates
export async function POST(request: NextRequest) {
  try {
    await dbConnect();

    const body = await request.json().catch(() => ({}));
    const rawEmail = typeof body.email === "string" ? body.email.trim().toLowerCase() : "";
    const rawName = typeof body.name === "string" ? body.name.trim().slice(0, 80) : "";
    const source = typeof body.source === "string" ? body.source.trim().slice(0, 40) : "blog_page";

    if (!rawEmail || !EMAIL_REGEX.test(rawEmail)) {
      return NextResponse.json(
        { error: "Please enter a valid email address" },
        { status: 400 }
      );
    }

    const user = await getCurrentUserInfo(request);
    const existing = await BlogSubscriber.findOne({ email: rawEmail }).lean();
    const alreadyActive = Boolean(existing && (existing as any).status === "active");

    await BlogSubscriber.findOneAndUpdate(
      { email: rawEmail },
      {
        $set: {
          email: rawEmail,
          name: rawName || (existing as any)?.name || (user ? `${user.firstName || ""} ${user.lastName || ""}`.trim() : ""),
          userId: user?._id || (existing as any)?.userId || null,
          status: "active",
          source,
        },
      },
      { upsert: true, new: true }
    );

    const subscribersCount = await BlogSubscriber.countDocuments({ status: "active" });

    if (!alreadyActive) {
      // Non-blocking welcome email to new blog subscriber
      const displayName = rawName || user?.firstName || "Developer";
      void sendEmail({
        to: rawEmail,
        subject: "Welcome to Webory Skills Engineering & Career Blog!",
        category: "education_learning",
        html: `
          <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; background: #06080c; color: #f4f4f5; padding: 28px; border-radius: 14px; border: 1px solid #10b98133;">
            <h2 style="color: #34d399; margin-top: 0;">Welcome to Webory Skills Blog, ${displayName}!</h2>
            <p style="color: #d4d4d8; line-height: 1.6;">
              You are now subscribed to Webory Insights — practical MERN &amp; Next.js roadmaps, verified internship NOC guides, system design playbooks, and career strategies.
            </p>
            <p style="margin: 22px 0;">
              <a href="https://www.weboryskills.in/blog" style="background: #10b981; color: #ffffff; padding: 10px 18px; border-radius: 8px; text-decoration: none; font-weight: bold;">
                Explore Latest Articles
              </a>
            </p>
            <p style="color: #71717a; font-size: 12px; margin-bottom: 0;">
              Webory Skills • Govt. of India Recognized MSME Platform (UDYAM-BR-26-0208472)
            </p>
          </div>
        `,
      }).catch(() => {});
    }

    const response = NextResponse.json({
      subscribed: true,
      alreadySubscribed: alreadyActive,
      subscribersCount,
      subscriberEmail: rawEmail,
      message: alreadyActive
        ? "You are already subscribed to Webory Skills Blog!"
        : "Subscribed! Welcome to Webory Skills Insights.",
    });

    response.cookies.set(SUBSCRIBER_COOKIE, rawEmail, {
      httpOnly: false,
      sameSite: "lax",
      maxAge: 60 * 60 * 24 * 365,
      path: "/",
    });

    return response;
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Failed to subscribe";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
