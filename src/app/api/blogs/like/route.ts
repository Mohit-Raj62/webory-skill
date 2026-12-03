import crypto from "crypto";
import { NextRequest, NextResponse } from "next/server";
import dbConnect from "@/lib/db";
import Blog from "@/models/Blog";
import { getDataFromToken } from "@/helpers/getDataFromToken";
import { ensureEditorialBlogsSeeded } from "@/lib/blog-queries";

const VISITOR_COOKIE = "webory_blog_visitor";

function sanitizeVisitorId(raw?: string | null): string | null {
  if (!raw) return null;
  const cleaned = String(raw).trim().replace(/[^a-zA-Z0-9_-]/g, "").slice(0, 64);
  return cleaned.length >= 8 ? cleaned : null;
}

async function resolveLikeActor(
  request: NextRequest,
  bodyVisitorId?: string | null
): Promise<{ actorKey: string; newVisitorCookie?: string }> {
  try {
    const userId = await getDataFromToken(request);
    if (userId) {
      return { actorKey: `user:${userId}` };
    }
  } catch {
    // Unauthenticated or expired token -> fall back to visitor identifier
  }

  const fromBody = sanitizeVisitorId(bodyVisitorId);
  const fromHeader = sanitizeVisitorId(request.headers.get("x-blog-visitor"));
  const fromCookie = sanitizeVisitorId(request.cookies.get(VISITOR_COOKIE)?.value);
  const visitorId = fromBody || fromHeader || fromCookie;

  if (visitorId) {
    return {
      actorKey: `visitor:${visitorId}`,
      newVisitorCookie: fromCookie ? undefined : visitorId,
    };
  }

  const ip =
    request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    request.headers.get("x-real-ip") ||
    "unknown";
  const ua = request.headers.get("user-agent") || "unknown";
  const fingerprint = crypto
    .createHash("sha256")
    .update(`${ip}|${ua}`)
    .digest("hex")
    .slice(0, 24);

  return { actorKey: `fp:${fingerprint}` };
}

// GET: Fetch current like counts and whether current user/visitor liked given slug(s)
export async function GET(request: NextRequest) {
  try {
    await dbConnect();
    await ensureEditorialBlogsSeeded();

    const { searchParams } = new URL(request.url);
    const singleSlug = searchParams.get("slug");
    const slugsParam = searchParams.get("slugs");

    const requestedSlugs = Array.from(
      new Set(
        [
          ...(singleSlug ? [singleSlug] : []),
          ...(slugsParam ? slugsParam.split(",").map((s) => s.trim()) : []),
        ].filter(Boolean)
      )
    );

    const { actorKey } = await resolveLikeActor(request);

    const query: Record<string, unknown> = { status: "published" };
    if (requestedSlugs.length > 0) {
      query.slug = { $in: requestedSlugs };
    }

    const docs = await Blog.find(query)
      .select("slug likesCount likedBy")
      .lean();

    const likesMap: Record<string, { likesCount: number; liked: boolean }> = {};
    for (const doc of docs as any[]) {
      const likedByArr: string[] = Array.isArray(doc.likedBy) ? doc.likedBy : [];
      const count =
        typeof doc.likesCount === "number"
          ? Math.max(doc.likesCount, likedByArr.length)
          : likedByArr.length;
      likesMap[doc.slug] = {
        likesCount: count,
        liked: likedByArr.includes(actorKey),
      };
    }

    return NextResponse.json({
      likesMap,
      ...(singleSlug && likesMap[singleSlug] ? likesMap[singleSlug] : {}),
    });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Failed to fetch blog likes";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

// POST: Toggle like on a published blog post (supports logged-in users & guest readers/subscribers)
export async function POST(request: NextRequest) {
  try {
    await dbConnect();
    await ensureEditorialBlogsSeeded();

    const body = await request.json().catch(() => ({}));
    const slug = typeof body.slug === "string" ? body.slug.trim() : "";

    if (!slug) {
      return NextResponse.json({ error: "Blog slug is required" }, { status: 400 });
    }

    const { actorKey, newVisitorCookie } = await resolveLikeActor(request, body.visitorId);

    // Atomic pull if already liked
    let liked = false;
    let updatedDoc: any = await Blog.findOneAndUpdate(
      { slug, status: "published", likedBy: actorKey },
      { $pull: { likedBy: actorKey } },
      { new: true }
    )
      .select("_id slug likedBy likesCount")
      .lean();

    // Otherwise atomic add if not yet liked
    if (!updatedDoc) {
      updatedDoc = await Blog.findOneAndUpdate(
        { slug, status: "published", likedBy: { $ne: actorKey } },
        { $addToSet: { likedBy: actorKey } },
        { new: true }
      )
        .select("_id slug likedBy likesCount")
        .lean();
      liked = Boolean(updatedDoc);
    }

    if (!updatedDoc) {
      return NextResponse.json({ error: "Blog post not found" }, { status: 404 });
    }

    const likesCount = Array.isArray(updatedDoc.likedBy) ? updatedDoc.likedBy.length : 0;
    await Blog.updateOne({ _id: updatedDoc._id }, { $set: { likesCount } });

    const response = NextResponse.json({
      slug,
      liked,
      likesCount,
      message: liked ? "Thanks for liking this Webory Skills article!" : "Like removed",
    });

    if (newVisitorCookie) {
      response.cookies.set(VISITOR_COOKIE, newVisitorCookie, {
        httpOnly: false,
        sameSite: "lax",
        maxAge: 60 * 60 * 24 * 365,
        path: "/",
      });
    }

    return response;
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Failed to toggle blog like";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
