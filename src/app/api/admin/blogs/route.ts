import { NextRequest, NextResponse, after } from "next/server";
import { revalidatePath } from "next/cache";
import dbConnect from "@/lib/db";
import User from "@/models/User";
import Blog from "@/models/Blog";
import BlogSubscriber from "@/models/BlogSubscriber";
import { getDataFromToken } from "@/helpers/getDataFromToken";
import { ensureEditorialBlogsSeeded, attachAuthorsToBlogs } from "@/lib/blog-queries";
import { notifyBlogSubscribers, runAutoBlogIfDue } from "@/lib/ai-blog-generator";

// GET: List all blogs (admin)
export async function GET(request: NextRequest) {
  try {
    await dbConnect();

    let userId: string | null = null;
    try {
      userId = await getDataFromToken(request);
    } catch (authErr: any) {
      console.warn("Auth check failed in /api/admin/blogs:", authErr.message);
      return NextResponse.json(
        { error: authErr.message || "Unauthorized" },
        { status: 401 }
      );
    }

    if (!userId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const user = await User.findById(userId).select("role").lean();
    if (!user || (user.role !== "admin" && user.role !== "superadmin")) {
      return NextResponse.json({ error: "Forbidden: Admin access required" }, { status: 403 });
    }

    await ensureEditorialBlogsSeeded(userId);
    after(async () => {
      await runAutoBlogIfDue();
    });

    const { searchParams } = new URL(request.url);
    const status = searchParams.get("status");
    const category = searchParams.get("category");
    const search = searchParams.get("search");
    const page = parseInt(searchParams.get("page") || "1");
    const limit = parseInt(searchParams.get("limit") || "100");

    const query: any = {};
    if (status && status !== "all") query.status = status;
    if (category && category !== "all") query.category = category;
    if (search) {
      query.$or = [
        { title: { $regex: search, $options: "i" } },
        { excerpt: { $regex: search, $options: "i" } },
      ];
    }

    // Run blogs query, stats aggregation, and subscriber stats in parallel
    const [rawBlogs, statsResult, subscribersCount, subscribers, lastAiBlog] = await Promise.all([
      Blog.find(query)
        .select("-likedBy -viewedBy")
        .sort({ createdAt: -1 })
        .skip((page - 1) * limit)
        .limit(limit)
        .lean(),
      Blog.aggregate([
        {
          $group: {
            _id: null,
            totalBlogs: { $sum: 1 },
            pendingCount: {
              $sum: { $cond: [{ $eq: ["$status", "pending"] }, 1, 0] },
            },
            publishedCount: {
              $sum: { $cond: [{ $eq: ["$status", "published"] }, 1, 0] },
            },
            draftCount: {
              $sum: { $cond: [{ $eq: ["$status", "draft"] }, 1, 0] },
            },
            totalLikes: {
              $sum: { $ifNull: ["$likesCount", 0] },
            },
            totalViews: {
              $sum: { $ifNull: ["$viewsCount", 0] },
            },
          },
        },
      ]),
      BlogSubscriber.countDocuments({ status: "active" }),
      BlogSubscriber.find({ status: "active" })
        .sort({ createdAt: -1 })
        .limit(100)
        .select("_id email name source createdAt")
        .lean(),
      Blog.findOne({ isAiGenerated: true, status: "published" })
        .sort({ publishedAt: -1 })
        .select("title publishedAt slug")
        .lean(),
    ]);

    const blogs = await attachAuthorsToBlogs(rawBlogs || []);

    const total =
      blogs.length < limit && page === 1
        ? blogs.length
        : await Blog.countDocuments(query);
    const baseStats = statsResult[0] || {
      totalBlogs: 0,
      pendingCount: 0,
      publishedCount: 0,
      draftCount: 0,
      totalLikes: 0,
      totalViews: 0,
    };

    return NextResponse.json({
      data: blogs,
      stats: {
        ...baseStats,
        subscribersCount,
        lastAiBlog: lastAiBlog || null,
      },
      subscribers,
      pagination: {
        total,
        page,
        limit,
        pages: Math.ceil(total / limit),
      },
    });
  } catch (error: any) {
    console.error("GET /api/admin/blogs error:", error);
    return NextResponse.json({ error: error.message || "Internal server error" }, { status: 500 });
  }
}

// POST: Create a new blog post as Admin
export async function POST(request: NextRequest) {
  try {
    await dbConnect();

    const userId = await getDataFromToken(request);
    if (!userId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const user = await User.findById(userId).select("role").lean();
    if (!user || (user.role !== "admin" && user.role !== "superadmin")) {
      return NextResponse.json({ error: "Forbidden: Admin access required" }, { status: 403 });
    }

    const body = await request.json();
    const {
      title,
      excerpt,
      content,
      category = "Technology",
      tags = [],
      coverImage = null,
      keyTakeaways = [],
      authorDisplayName,
      status = "published",
      isFeatured = false,
      publishedAt,
    } = body;

    if (!title?.trim() || !excerpt?.trim() || !content?.trim()) {
      return NextResponse.json(
        { error: "Title, excerpt, and content are required" },
        { status: 400 }
      );
    }

    const parsedName = String(authorDisplayName || "Webory Skills").trim();
    const parts = parsedName.split(/\s+/);
    const customAuthor = {
      firstName: parts[0] || "Webory",
      lastName: parts.slice(1).join(" ") || (parts[0] === "Webory" ? "Skills" : ""),
      avatar: null,
      expertise: "Webory Skills Editorial",
    };

    const baseSlug = title
      .toLowerCase()
      .replace(/[^a-z0-9\s-]/g, "")
      .trim()
      .replace(/\s+/g, "-")
      .replace(/-+/g, "-")
      .slice(0, 75) || `blog-${Date.now()}`;

    let slug = baseSlug;
    let counter = 1;
    while (await Blog.exists({ slug })) {
      slug = `${baseSlug}-${counter++}`;
    }

    const plainText = String(content).replace(/<[^>]*>/g, "");
    const words = plainText.split(/\s+/).filter(Boolean).length;
    const readTime = Math.max(1, Math.ceil(words / 200));

    const safeStatus = status === "draft" ? "draft" : "published";

    const parsedPublishedAt =
      publishedAt && !isNaN(new Date(publishedAt).getTime()) ? new Date(publishedAt) : new Date();

    const blog = await Blog.create({
      title: String(title).trim(),
      slug,
      excerpt: String(excerpt).trim().slice(0, 295),
      content: String(content),
      coverImage: coverImage || null,
      category,
      tags: Array.isArray(tags) ? tags : [],
      keyTakeaways: Array.isArray(keyTakeaways) ? keyTakeaways : [],
      status: safeStatus,
      isFeatured: Boolean(isFeatured),
      readTime,
      author: userId,
      customAuthor,
      publishedAt: safeStatus === "published" ? parsedPublishedAt : null,
    });

    if (safeStatus === "published") {
      revalidatePath("/blog");
      revalidatePath(`/blog/${blog.slug}`);
      revalidatePath("/sitemap.xml");
      void notifyBlogSubscribers(blog);
    }

    return NextResponse.json({ message: "Blog created successfully", data: blog }, { status: 201 });
  } catch (error: any) {
    console.error("POST /api/admin/blogs error:", error);
    return NextResponse.json({ error: error.message || "Internal server error" }, { status: 500 });
  }
}
