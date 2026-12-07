import mongoose from "mongoose";
import dbConnect from "@/lib/db";
import Blog from "@/models/Blog";
import User from "@/models/User";
import Settings from "@/models/Settings";
import { EDITORIAL_BLOGS, type BlogPostData } from "@/lib/data/blogs";

const SEED_KEY = "editorial_blogs_seeded_v1";
const AUTHOR_BACKFILL_KEY = "editorial_blogs_author_v2";

export async function attachAuthorsToBlogs(rawBlogs: any[]): Promise<any[]> {
    const validIds = Array.from(
        new Set(
            rawBlogs
                .map((b) => (b?.author ? String(b.author) : ""))
                .filter((id) => mongoose.isValidObjectId(id))
        )
    );

    const users = validIds.length
        ? await User.find({ _id: { $in: validIds } })
              .select("firstName lastName email avatar bio expertise")
              .lean()
        : [];

    const userMap = new Map<string, any>(
        users.map((u: any) => [String(u._id), u])
    );

    return rawBlogs.map((doc: any) => {
        // Prefer explicit editorial/brand author attribution when present
        if (doc?.customAuthor?.firstName) {
            return {
                ...doc,
                author: {
                    _id: doc.author ? String(doc.author) : "webory",
                    firstName: doc.customAuthor.firstName,
                    lastName: doc.customAuthor.lastName || "",
                    email: "editorial@weboryskills.in",
                    avatar: doc.customAuthor.avatar || null,
                    bio: doc.customAuthor.bio || undefined,
                    expertise: doc.customAuthor.expertise || undefined,
                },
            };
        }

        const rawAuthor = doc?.author;
        const rawAuthorId = rawAuthor ? String(rawAuthor) : "";
        const matchedUser = mongoose.isValidObjectId(rawAuthorId)
            ? userMap.get(rawAuthorId)
            : null;

        const fallbackName =
            typeof rawAuthor === "string" && rawAuthor.trim() && !mongoose.isValidObjectId(rawAuthor)
                ? rawAuthor.trim()
                : "Webory";

        return {
            ...doc,
            author: matchedUser || {
                _id: rawAuthorId || "admin",
                firstName: fallbackName,
                lastName: fallbackName === "Webory" ? "Skills" : "",
                email: "info@weboryskills.in",
                avatar: null,
            },
        };
    });
}

function serializeDbBlog(doc: any): BlogPostData {
    const authorDoc = doc.author && typeof doc.author === "object" ? doc.author : {};
    return {
        _id: String(doc._id),
        title: doc.title || "",
        slug: doc.slug || "",
        excerpt: doc.excerpt || "",
        content: doc.content || "",
        coverImage: doc.coverImage || null,
        category: doc.category || "Other",
        tags: Array.isArray(doc.tags) ? doc.tags : [],
        isFeatured: Boolean(doc.isFeatured),
        readTime: typeof doc.readTime === "number" ? doc.readTime : 3,
        likesCount: typeof doc.likesCount === "number" ? Math.max(0, doc.likesCount) : 0,
        viewsCount: typeof doc.viewsCount === "number" ? Math.max(0, doc.viewsCount) : 0,
        keyTakeaways: Array.isArray(doc.keyTakeaways) ? doc.keyTakeaways : [],
        faqs: Array.isArray(doc.faqs)
            ? doc.faqs
                  .filter((f: any) => f && f.q && f.a)
                  .map((f: any) => ({ q: String(f.q), a: String(f.a) }))
            : [],
        publishedAt: doc.publishedAt
            ? new Date(doc.publishedAt).toISOString()
            : doc.createdAt
            ? new Date(doc.createdAt).toISOString()
            : new Date().toISOString(),
        author: {
            firstName: authorDoc.firstName || "Webory",
            lastName: authorDoc.lastName ?? "Skills",
            avatar: authorDoc.avatar || null,
            bio: authorDoc.bio || undefined,
            expertise: authorDoc.expertise || undefined,
        },
    };
}

export async function ensureEditorialBlogsSeeded(fallbackAuthorId?: string): Promise<void> {
    try {
        await dbConnect();
        const [existingFlag, authorBackfillFlag, existingCount] = await Promise.all([
            Settings.findOne({ key: SEED_KEY }).lean(),
            Settings.findOne({ key: AUTHOR_BACKFILL_KEY }).lean(),
            Blog.countDocuments(),
        ]);

        // Backfill proper Webory/Founder author attribution on existing seeded & AI blogs
        if (!authorBackfillFlag?.value && existingCount > 0) {
            await Promise.all([
                ...EDITORIAL_BLOGS.map((post) =>
                    Blog.updateOne(
                        { slug: post.slug, "customAuthor.firstName": { $in: [null, undefined, ""] } },
                        { $set: { customAuthor: post.author } }
                    )
                ),
                Blog.updateMany(
                    { isAiGenerated: true, "customAuthor.firstName": { $in: [null, undefined, ""] } },
                    {
                        $set: {
                            customAuthor: {
                                firstName: "Webory",
                                lastName: "Editorial",
                                avatar: null,
                                bio: "Official engineering and career research team at Webory Skills (MSME: UDYAM-BR-26-0208472).",
                                expertise: "Webory Skills • Engineering & Careers",
                            },
                        },
                    }
                ),
            ]);

            await Settings.findOneAndUpdate(
                { key: AUTHOR_BACKFILL_KEY },
                { key: AUTHOR_BACKFILL_KEY, value: true, updatedAt: new Date() },
                { upsert: true }
            );
        }

        if (existingFlag?.value && existingCount > 0) return;

        let authorId =
            fallbackAuthorId && mongoose.isValidObjectId(fallbackAuthorId)
                ? fallbackAuthorId
                : undefined;

        if (!authorId) {
            const adminUser = await User.findOne({
                role: { $in: ["superadmin", "admin", "teacher"] },
            })
                .sort({ role: -1, createdAt: 1 })
                .select("_id")
                .lean();
            if (adminUser) {
                authorId = String((adminUser as any)._id);
            }
        }

        if (!authorId) return;

        for (const post of EDITORIAL_BLOGS) {
            try {
                const exists = await Blog.exists({ slug: post.slug });
                if (!exists) {
                    await Blog.create({
                        title: post.title,
                        slug: post.slug,
                        excerpt: post.excerpt,
                        content: post.content,
                        coverImage: post.coverImage,
                        author: authorId,
                        customAuthor: post.author,
                        category: post.category,
                        tags: post.tags,
                        status: "published",
                        isFeatured: post.isFeatured,
                        isAiGenerated: false,
                        keyTakeaways: post.keyTakeaways || [],
                        faqs: post.faqs || [],
                        readTime: post.readTime,
                        publishedAt: new Date(post.publishedAt),
                    });
                }
            } catch (createErr: any) {
                if (createErr?.code !== 11000) {
                    console.error("Failed to seed editorial blog:", post.slug, createErr);
                }
            }
        }

        await Promise.all([
            Settings.findOneAndUpdate(
                { key: SEED_KEY },
                { key: SEED_KEY, value: true, updatedAt: new Date() },
                { upsert: true }
            ),
            Settings.findOneAndUpdate(
                { key: AUTHOR_BACKFILL_KEY },
                { key: AUTHOR_BACKFILL_KEY, value: true, updatedAt: new Date() },
                { upsert: true }
            ),
        ]);
    } catch (error) {
        console.error("Failed to seed editorial blogs:", error);
    }
}

export async function getMergedPublishedBlogs(): Promise<BlogPostData[]> {
    try {
        await dbConnect();
        await ensureEditorialBlogsSeeded();

        const rawDocs = await Blog.find({ status: "published" })
            .select("-likedBy -viewedBy")
            .sort({ isFeatured: -1, publishedAt: -1 })
            .lean();

        const populatedDocs = await attachAuthorsToBlogs(rawDocs || []);
        return populatedDocs.map(serializeDbBlog);
    } catch (error) {
        console.error("Failed to fetch blogs from DB, falling back to editorial posts:", error);
        return [...EDITORIAL_BLOGS].sort((a, b) => {
            if (a.isFeatured !== b.isFeatured) return a.isFeatured ? -1 : 1;
            return new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime();
        });
    }
}

export function filterBlogs(
    blogs: BlogPostData[],
    options?: { category?: string | null; search?: string | null; featured?: boolean }
): BlogPostData[] {
    let result = blogs;

    if (options?.category && options.category !== "all") {
        result = result.filter((b) => b.category.toLowerCase() === options.category!.toLowerCase());
    }

    if (options?.featured) {
        result = result.filter((b) => b.isFeatured);
    }

    if (options?.search && options.search.trim()) {
        const q = options.search.trim().toLowerCase();
        result = result.filter(
            (b) =>
                b.title.toLowerCase().includes(q) ||
                b.excerpt.toLowerCase().includes(q) ||
                b.category.toLowerCase().includes(q) ||
                b.tags.some((t) => t.toLowerCase().includes(q))
        );
    }

    return result;
}

export async function getPublishedBlogBySlug(slug: string): Promise<{
    blog: BlogPostData | null;
    related: BlogPostData[];
}> {
    const allBlogs = await getMergedPublishedBlogs();
    const blog = allBlogs.find((b) => b.slug === slug) || null;

    if (!blog) {
        return { blog: null, related: [] };
    }

    const sameCategory = allBlogs.filter(
        (b) => b.slug !== slug && b.category === blog.category
    );
    const others = allBlogs.filter(
        (b) => b.slug !== slug && b.category !== blog.category
    );
    const related = [...sameCategory, ...others].slice(0, 3);

    return { blog, related };
}
