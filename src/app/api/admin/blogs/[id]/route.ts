import { NextRequest, NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import mongoose from "mongoose";
import dbConnect from "@/lib/db";
import User from "@/models/User";
import Blog from "@/models/Blog";
import { getDataFromToken } from "@/helpers/getDataFromToken";

function revalidateBlogRoutes(slug?: string) {
  revalidatePath("/blog");
  if (slug) revalidatePath(`/blog/${slug}`);
  revalidatePath("/sitemap.xml");
}

// PUT: Admin update/approve/publish/reject/feature a blog
export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    await dbConnect();
    const { id } = await params;
    let userId: string | null = null;
    try {
      userId = await getDataFromToken(request);
    } catch (authErr: any) {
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
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const blog = await Blog.findById(id);
    if (!blog) {
      return NextResponse.json({ error: "Blog not found" }, { status: 404 });
    }

    // Repair legacy non-ObjectId author strings (e.g., "Admin") so Mongoose save succeeds
    if (!mongoose.isValidObjectId(String(blog.author)) && mongoose.isValidObjectId(userId)) {
      blog.author = userId as any;
    }

    const body = await request.json();

    // Action: Approve / Publish
    if (body.action === "approve" || body.action === "publish") {
      blog.status = "published";
      blog.publishedAt = blog.publishedAt || new Date();
      (blog as any).rejectionReason = null;
      await blog.save();
      revalidateBlogRoutes(blog.slug);
      return NextResponse.json({
        message: "Blog approved and published",
        data: blog,
      });
    }

    // Action: Reject
    if (body.action === "reject") {
      blog.status = "rejected";
      blog.rejectionReason = body.reason || "Does not meet quality standards";
      (blog as any).publishedAt = null;
      await blog.save();
      revalidateBlogRoutes(blog.slug);
      return NextResponse.json({
        message: "Blog rejected",
        data: blog,
      });
    }

    // Action: Toggle featured
    if (body.action === "toggleFeatured") {
      blog.isFeatured = !blog.isFeatured;
      await blog.save();
      revalidateBlogRoutes(blog.slug);
      return NextResponse.json({
        message: `Blog ${blog.isFeatured ? "featured" : "unfeatured"}`,
        data: blog,
      });
    }

    // Action: Unpublish
    if (body.action === "unpublish") {
      blog.status = "draft";
      (blog as any).publishedAt = null;
      await blog.save();
      revalidateBlogRoutes(blog.slug);
      return NextResponse.json({
        message: "Blog unpublished",
        data: blog,
      });
    }

    // Regular edit by admin
    const {
      title,
      content,
      excerpt,
      coverImage,
      category,
      tags,
      keyTakeaways,
      authorDisplayName,
      status,
      publishedAt,
    } = body;

    let updatedCustomAuthor: Record<string, any> | null = null;
    if (authorDisplayName !== undefined) {
      const trimmed = String(authorDisplayName).trim();
      if (trimmed) {
        const parts = trimmed.split(/\s+/);
        const existingCustom =
          (blog as any).customAuthor?.toObject?.() ??
          (blog as any).customAuthor ??
          {};
        updatedCustomAuthor = {
          avatar: existingCustom.avatar || null,
          bio: existingCustom.bio || null,
          expertise: existingCustom.expertise || null,
          firstName: parts[0],
          lastName: parts.slice(1).join(" "),
        };
        blog.set("customAuthor", updatedCustomAuthor);
        blog.markModified("customAuthor");
      }
    }

    if (title !== undefined && String(title).trim()) {
      blog.title = String(title).trim();
    }
    if (content !== undefined && String(content).trim()) {
      blog.content = String(content);
      const text = String(content).replace(/<[^>]*>/g, "");
      const words = text.split(/\s+/).filter(Boolean).length;
      blog.readTime = Math.max(1, Math.ceil(words / 200));
    }
    if (excerpt !== undefined && String(excerpt).trim()) {
      blog.excerpt = String(excerpt).trim().slice(0, 295);
    }
    if (coverImage !== undefined) {
      blog.coverImage = coverImage || null;
    }
    if (category) {
      blog.category = category;
    }
    if (Array.isArray(tags)) {
      blog.tags = tags;
    }
    if (Array.isArray(keyTakeaways)) {
      blog.keyTakeaways = keyTakeaways;
    }
    if (status && ["draft", "pending", "published", "rejected"].includes(status)) {
      blog.status = status;
      if (status === "published" && !blog.publishedAt) {
        blog.publishedAt = new Date();
      } else if (status !== "published") {
        (blog as any).publishedAt = null;
      }
    }
    if (publishedAt) {
      const parsedDate = new Date(publishedAt);
      if (!isNaN(parsedDate.getTime())) {
        blog.publishedAt = parsedDate;
      }
    }

    await blog.save();
    if (updatedCustomAuthor) {
      await Blog.collection.updateOne(
        { _id: blog._id },
        { $set: { customAuthor: updatedCustomAuthor } }
      );
    }
    revalidateBlogRoutes(blog.slug);

    return NextResponse.json({
      message: "Blog updated successfully",
      data: blog,
    });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

// DELETE: Admin delete any blog
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    await dbConnect();
    const { id } = await params;
    let userId: string | null = null;
    try {
      userId = await getDataFromToken(request);
    } catch (authErr: any) {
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
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const blog = await Blog.findByIdAndDelete(id);
    if (!blog) {
      return NextResponse.json({ error: "Blog not found" }, { status: 404 });
    }

    revalidateBlogRoutes(blog.slug);
    return NextResponse.json({ message: "Blog deleted successfully" });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
