import { NextRequest, NextResponse, after } from "next/server";
import {
  getMergedPublishedBlogs,
  filterBlogs,
  getPublishedBlogBySlug,
} from "@/lib/blog-queries";
import { runAutoBlogIfDue } from "@/lib/ai-blog-generator";

// GET: Fetch published blogs (DB + curated editorial posts) for public website
export async function GET(request: NextRequest) {
  try {
    after(async () => {
      await runAutoBlogIfDue();
    });
    const { searchParams } = new URL(request.url);
    const category = searchParams.get("category");
    const search = searchParams.get("search");
    const featured = searchParams.get("featured");
    const slug = searchParams.get("slug");
    const page = Math.max(1, parseInt(searchParams.get("page") || "1", 10));
    const limit = Math.max(1, parseInt(searchParams.get("limit") || "12", 10));

    if (slug) {
      const { blog, related } = await getPublishedBlogBySlug(slug);
      if (!blog) {
        return NextResponse.json({ error: "Blog not found" }, { status: 404 });
      }
      return NextResponse.json({ data: blog, related });
    }

    const allBlogs = await getMergedPublishedBlogs();
    const categories = Array.from(new Set(allBlogs.map((b) => b.category)));

    const filtered = filterBlogs(allBlogs, {
      category,
      search,
      featured: featured === "true",
    });

    const total = filtered.length;
    const paginated = filtered.slice((page - 1) * limit, page * limit);

    return NextResponse.json({
      data: paginated,
      categories,
      pagination: {
        total,
        page,
        limit,
        pages: Math.ceil(total / limit),
      },
    });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Failed to fetch blogs";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
