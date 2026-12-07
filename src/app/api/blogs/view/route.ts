import { NextRequest, NextResponse } from "next/server";
import dbConnect from "@/lib/db";
import Blog from "@/models/Blog";
import { ensureEditorialBlogsSeeded } from "@/lib/blog-queries";
import { resolveBlogActor, VISITOR_COOKIE } from "@/lib/blog-visitor";

/**
 * POST: Records a unique view for a published blog post.
 * Deduplicates per logged-in user or persistent visitor identifier so reloads
 * don't artificially inflate the reader count.
 */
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

    // Atomically increment viewsCount once per unique actorKey
    let doc: { slug: string; viewsCount?: number } | null = await Blog.findOneAndUpdate(
      { slug, status: "published", viewedBy: { $ne: actorKey } },
      {
        $addToSet: { viewedBy: actorKey },
        $inc: { viewsCount: 1 },
      },
      { new: true }
    )
      .select("slug viewsCount")
      .lean<{ slug: string; viewsCount?: number } | null>();

    const counted = Boolean(doc);

    // Already viewed by this actor (or check existence)
    if (!doc) {
      doc = await Blog.findOne({ slug, status: "published" })
        .select("slug viewsCount")
        .lean<{ slug: string; viewsCount?: number } | null>();
    }

    if (!doc) {
      return NextResponse.json({ error: "Blog post not found" }, { status: 404 });
    }

    const viewsCount = typeof doc.viewsCount === "number" ? Math.max(0, doc.viewsCount) : 0;

    const response = NextResponse.json({
      slug: doc.slug,
      viewsCount,
      counted,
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
    const message = error instanceof Error ? error.message : "Failed to record blog view";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
