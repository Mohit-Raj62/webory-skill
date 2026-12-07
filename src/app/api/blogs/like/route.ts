import { NextRequest, NextResponse } from "next/server";
import dbConnect from "@/lib/db";
import Blog from "@/models/Blog";
import { ensureEditorialBlogsSeeded } from "@/lib/blog-queries";
import { resolveBlogActor, VISITOR_COOKIE } from "@/lib/blog-visitor";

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

    const { actorKey } = await resolveBlogActor(request);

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

    const { actorKey, newVisitorCookie } = await resolveBlogActor(request, body.visitorId);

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
