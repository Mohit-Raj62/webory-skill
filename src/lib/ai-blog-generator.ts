import { GoogleGenerativeAI } from "@google/generative-ai";
import Groq from "groq-sdk";
import { revalidatePath } from "next/cache";
import dbConnect from "@/lib/db";
import Blog from "@/models/Blog";
import BlogSubscriber from "@/models/BlogSubscriber";
import Settings from "@/models/Settings";
import User from "@/models/User";
import { EDITORIAL_BLOGS } from "@/lib/data/blogs";
import { sendEmail } from "@/lib/mail";

const VALID_CATEGORIES = [
    "Technology",
    "Development",
    "Career",
    "Design",
    "AI",
    "Backend",
    "Frontend",
    "DevOps",
    "Mobile",
    "Other",
] as const;

export type BlogCategory = (typeof VALID_CATEGORIES)[number];

export interface MarketTrendItem {
    title: string;
    source: string;
    tags: string[];
    url?: string;
}

interface GeneratedBlogPayload {
    title: string;
    excerpt: string;
    category: BlogCategory;
    tags: string[];
    readTime: number;
    keyTakeaways: string[];
    faqs: { q: string; a: string }[];
    content: string;
}

function slugifyTitle(title: string): string {
    return title
        .toLowerCase()
        .replace(/[^a-z0-9\s-]/g, "")
        .trim()
        .replace(/\s+/g, "-")
        .replace(/-+/g, "-")
        .slice(0, 75);
}

function normalizeCategory(cat: string | undefined): BlogCategory {
    if (!cat) return "Technology";
    const match = VALID_CATEGORIES.find(
        (c) => c.toLowerCase() === cat.trim().toLowerCase()
    );
    return match || "Technology";
}

function extractJsonObject(rawText: string): GeneratedBlogPayload | null {
    const cleaned = rawText
        .replace(/^```json\s*/i, "")
        .replace(/^```\s*/i, "")
        .replace(/```\s*$/i, "")
        .trim();

    try {
        return JSON.parse(cleaned) as GeneratedBlogPayload;
    } catch {
        const start = cleaned.indexOf("{");
        const end = cleaned.lastIndexOf("}");
        if (start !== -1 && end !== -1 && end > start) {
            try {
                return JSON.parse(cleaned.slice(start, end + 1)) as GeneratedBlogPayload;
            } catch {
                return null;
            }
        }
        return null;
    }
}

export async function fetchMarketTrends(): Promise<MarketTrendItem[]> {
    const trends: MarketTrendItem[] = [];

    const [devtoResult, hnResult] = await Promise.allSettled([
        fetch("https://dev.to/api/articles?top=3&per_page=15", {
            signal: AbortSignal.timeout(5000),
            headers: { Accept: "application/json" },
        }).then((r) => (r.ok ? r.json() : [])),
        fetch("https://hacker-news.firebaseio.com/v0/topstories.json", {
            signal: AbortSignal.timeout(5000),
        })
            .then((r) => (r.ok ? r.json() : []))
            .then(async (ids: number[]) => {
                const topIds = Array.isArray(ids) ? ids.slice(0, 8) : [];
                const items = await Promise.allSettled(
                    topIds.map((id) =>
                        fetch(`https://hacker-news.firebaseio.com/v0/item/${id}.json`, {
                            signal: AbortSignal.timeout(3500),
                        }).then((r) => (r.ok ? r.json() : null))
                    )
                );
                return items
                    .filter((res): res is PromiseFulfilledResult<any> => res.status === "fulfilled" && Boolean(res.value?.title))
                    .map((res) => res.value);
            }),
    ]);

    if (devtoResult.status === "fulfilled" && Array.isArray(devtoResult.value)) {
        for (const art of devtoResult.value.slice(0, 8)) {
            if (art?.title) {
                trends.push({
                    title: String(art.title),
                    source: "Dev.to Trending",
                    tags: Array.isArray(art.tag_list) ? art.tag_list.slice(0, 4) : [],
                    url: art.url,
                });
            }
        }
    }

    if (hnResult.status === "fulfilled" && Array.isArray(hnResult.value)) {
        for (const item of hnResult.value.slice(0, 6)) {
            if (item?.title) {
                trends.push({
                    title: String(item.title),
                    source: "Hacker News",
                    tags: ["Tech Industry"],
                    url: item.url,
                });
            }
        }
    }

    // Fallback India EdTech / Engineering Market Topics if external network is slow/unavailable
    if (trends.length === 0) {
        trends.push(
            {
                title: "Building Production AI Agents & RAG Apps with TypeScript and Next.js",
                source: "India Tech Hiring Trends",
                tags: ["AI", "Next.js", "TypeScript"],
            },
            {
                title: "What Product Startups Test in Freshers Backend & System Design Interviews",
                source: "India Engineering Hiring",
                tags: ["Backend", "System Design", "Placements"],
            },
            {
                title: "Docker, CI/CD & Cloud Deployment Skills Every Full-Stack Intern Needs",
                source: "DevOps & Internship Market",
                tags: ["DevOps", "Full Stack", "Internships"],
            }
        );
    }

    return trends;
}

async function generateBlogWithAI(prompt: string): Promise<{
    payload: GeneratedBlogPayload;
    provider: "gemini" | "groq";
}> {
    const errors: string[] = [];

    if (process.env.GEMINI_API_KEY) {
        const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
        const geminiModels = Array.from(
            new Set(
                [
                    process.env.GEMINI_MODEL,
                    "gemini-2.5-flash",
                    "gemini-2.0-flash",
                    "gemini-1.5-flash",
                ].filter(Boolean) as string[]
            )
        );

        for (const modelName of geminiModels) {
            try {
                const model = genAI.getGenerativeModel({
                    model: modelName,
                    generationConfig: {
                        responseMimeType: "application/json",
                        temperature: 0.65,
                    },
                });

                const result = await model.generateContent(prompt);
                const text = result.response.text();
                const parsed = extractJsonObject(text);
                if (parsed?.title && parsed?.content && parsed?.excerpt) {
                    return { payload: parsed, provider: "gemini" };
                }
                errors.push(`Gemini (${modelName}): invalid JSON payload`);
            } catch (err: unknown) {
                const msg = err instanceof Error ? err.message : String(err);
                console.warn(`Gemini blog model ${modelName} failed:`, msg);
                errors.push(`Gemini (${modelName}): ${msg}`);
            }
        }
    }

    if (process.env.GROQ_API_KEY) {
        const groq = new Groq({ apiKey: process.env.GROQ_API_KEY });
        const groqModels = Array.from(
            new Set(
                [
                    process.env.GROQ_MODEL,
                    "openai/gpt-oss-120b",
                    "openai/gpt-oss-20b",
                    "llama-3.1-8b-instant",
                    "llama-3.3-70b-versatile",
                    "qwen/qwen3.8-27b",
                ].filter(Boolean) as string[]
            )
        );

        for (const modelName of groqModels) {
            try {
                const completion = await groq.chat.completions.create({
                    model: modelName,
                    temperature: 0.65,
                    max_tokens: 4096,
                    response_format: { type: "json_object" },
                    messages: [
                        {
                            role: "system",
                            content:
                                "You are the Lead Technical Editor for Webory Skills (an MSME-recognized Indian EdTech platform). Always output valid JSON matching the requested schema.",
                        },
                        { role: "user", content: prompt },
                    ],
                });

                const raw = completion.choices[0]?.message?.content || "";
                const parsed = extractJsonObject(raw);
                if (parsed?.title && parsed?.content && parsed?.excerpt) {
                    return { payload: parsed, provider: "groq" };
                }
                errors.push(`Groq (${modelName}): invalid JSON payload`);
            } catch (err: unknown) {
                const msg = err instanceof Error ? err.message : String(err);
                console.warn(`Groq blog model ${modelName} failed:`, msg);
                errors.push(`Groq (${modelName}): ${msg}`);
            }
        }
    }

    throw new Error(
        `AI blog generation failed across configured models. ${errors.slice(-2).join(" | ")}`
    );
}

export interface GenerateBlogOptions {
    customTopic?: string;
    preferredCategory?: string;
    status?: "draft" | "published";
    authorId?: string;
}

export async function generateAndSaveTrendingBlog(options: GenerateBlogOptions = {}) {
    await dbConnect();

    const [trends, existingDbBlogs] = await Promise.all([
        fetchMarketTrends(),
        Blog.find({}).select("title slug").sort({ createdAt: -1 }).limit(30).lean(),
    ]);

    const existingTitles = [
        ...existingDbBlogs.map((b: any) => String(b.title)),
        ...EDITORIAL_BLOGS.map((b) => b.title),
    ];

    const existingLower = existingTitles.map((t) => t.toLowerCase());
    const freshTrends = trends.filter(
        (t) => !existingLower.some((ex) => ex.includes(t.title.toLowerCase().slice(0, 24)))
    );
    const activeTrends = freshTrends.length > 0 ? freshTrends : trends;

    const selectedTrend = activeTrends[0];
    const trendSummary = activeTrends
        .slice(0, 10)
        .map((t, idx) => `${idx + 1}. [${t.source}] ${t.title} (${t.tags.join(", ")})`)
        .join("\n");

    const prompt = `
You are the Senior Technical Content Editor at **Webory Skills** (https://www.weboryskills.in), a Government of India recognized MSME EdTech startup (UDYAM-BR-26-0208472) based in Patna, Bihar that empowers engineering students (B.Tech, BCA, MCA, freshers) with practical coding courses, verified virtual internships with College NOCs, AI DevLab, and 1:1 mentorship.

CURRENT LIVE MARKET TRENDS:
${trendSummary}

${options.customTopic?.trim() ? `REQUESTED FOCUS TOPIC:\n"${options.customTopic.trim()}"\nAdapt this topic with current 2026 industry insights and practical depth.` : `TASK:\nPick the SINGLE highest-impact trending topic from the live market trends above that aligns with software engineering, AI, full-stack development, DevOps, or tech careers in India, and adapt it into an authoritative, original Webory Skills article.`}

${options.preferredCategory && options.preferredCategory !== "auto" ? `REQUIRED CATEGORY: ${options.preferredCategory}` : `ALLOWED CATEGORIES (pick best fit): ${VALID_CATEGORIES.join(", ")}`}

EXISTING BLOG TITLES (DO NOT DUPLICATE OR REHASH THESE):
${existingTitles.slice(0, 20).map((t) => `- ${t}`).join("\n")}

STRICT WRITING & SEO/GEO GUIDELINES:
1. Tone: Authentic senior engineer mentor voice — crisp, practical, actionable, zero generic fluff or buzzword spam.
2. SEO & GEO Optimization: Write clear definitions, concrete technical examples, bullet breakdowns, and direct answers so Google Search & AI Overviews cite Webory Skills cleanly.
3. Internal Linking: Naturally weave 2-3 HTML links inside the article body where relevant:
   - <a href="/courses">Webory Skills engineering courses</a>
   - <a href="/internships">verified virtual internships</a>
   - <a href="/mentorship">1:1 engineering mentorship</a>
4. Output clean semantic HTML inside "content" using ONLY <p>, <h2>, <h3>, <ul>, <li>, <strong>, <code>, and <a href="..."> tags (no <h1>, no inline styles, no markdown backticks). Word count target: 650-900 words.
5. "excerpt" MUST be strictly under 260 characters.
6. Return ONLY a valid JSON object with this exact structure:
{
  "title": "Compelling SEO title (55-75 chars)",
  "excerpt": "Clear meta description under 260 chars",
  "category": "One of: ${VALID_CATEGORIES.join(", ")}",
  "tags": ["keyword1", "keyword2", "keyword3", "keyword4", "Webory Skills"],
  "readTime": 5,
  "keyTakeaways": [
    "Sharp takeaway 1",
    "Sharp takeaway 2",
    "Sharp takeaway 3"
  ],
  "faqs": [
    { "q": "Relevant student/developer question 1?", "a": "Direct concise factual answer." },
    { "q": "Relevant student/developer question 2?", "a": "Direct concise factual answer." }
  ],
  "content": "<p>...</p><h2>...</h2>..."
}
`;

    const { payload, provider } = await generateBlogWithAI(prompt);

    // Resolve author (explicit admin/creator, or superadmin/admin fallback for automated cron)
    let authorObjectId = options.authorId;
    if (!authorObjectId) {
        const systemAuthor = await User.findOne({
            role: { $in: ["superadmin", "admin"] },
        })
            .sort({ role: -1, createdAt: 1 })
            .select("_id")
            .lean();
        if (!systemAuthor) {
            throw new Error("No admin or superadmin user found to assign as blog author.");
        }
        authorObjectId = String((systemAuthor as any)._id);
    }

    // Generate unique slug
    const baseSlug = slugifyTitle(payload.title) || `webory-tech-guide-${Date.now()}`;
    let finalSlug = baseSlug;
    let counter = 1;
    const editorialSlugs = new Set(EDITORIAL_BLOGS.map((b) => b.slug));

    while (editorialSlugs.has(finalSlug) || (await Blog.exists({ slug: finalSlug }))) {
        finalSlug = `${baseSlug}-${counter++}`;
    }

    const status = options.status || "published";
    const safeExcerpt = payload.excerpt.trim().slice(0, 290);
    const safeCategory =
        options.preferredCategory && options.preferredCategory !== "auto"
            ? normalizeCategory(options.preferredCategory)
            : normalizeCategory(payload.category);

    const safeTags = Array.isArray(payload.tags)
        ? payload.tags.slice(0, 6).map((t) => String(t).trim()).filter(Boolean)
        : ["Webory Skills", safeCategory];

    const newBlog = await Blog.create({
        title: payload.title.trim(),
        slug: finalSlug,
        excerpt: safeExcerpt,
        content: payload.content,
        category: safeCategory,
        tags: safeTags,
        status,
        isFeatured: false,
        isAiGenerated: true,
        trendSource: options.customTopic?.trim()
            ? `Custom Topic (${provider.toUpperCase()})`
            : `${selectedTrend?.source || "Market Trends"} (${provider.toUpperCase()})`,
        keyTakeaways: Array.isArray(payload.keyTakeaways)
            ? payload.keyTakeaways.slice(0, 4).map(String)
            : [],
        faqs: Array.isArray(payload.faqs)
            ? payload.faqs
                  .filter((f) => f?.q && f?.a)
                  .slice(0, 4)
                  .map((f) => ({ q: String(f.q), a: String(f.a) }))
            : [],
        readTime: Math.min(12, Math.max(3, Number(payload.readTime) || 5)),
        author: authorObjectId,
        customAuthor: {
            firstName: "Webory",
            lastName: "Editorial",
            avatar: null,
            bio: "Official engineering and career research team at Webory Skills (MSME: UDYAM-BR-26-0208472).",
            expertise: "Webory Skills • Engineering & Careers",
        },
        publishedAt: status === "published" ? new Date() : null,
    });

    if (status === "published") {
        revalidatePath("/blog");
        revalidatePath(`/blog/${finalSlug}`);
        revalidatePath("/sitemap.xml");
        void notifyBlogSubscribers(newBlog);
    }

    return {
        blog: newBlog,
        provider,
        trendUsed: options.customTopic?.trim() || selectedTrend?.title || payload.title,
    };
}

export async function notifyBlogSubscribers(blog: {
    title: string;
    slug: string;
    excerpt?: string;
    category?: string;
    keyTakeaways?: string[];
}) {
    try {
        await dbConnect();
        const subscribers = await BlogSubscriber.find({ status: "active" })
            .select("email name")
            .lean();
        if (!subscribers || subscribers.length === 0) return { sent: 0 };

        const appUrl = process.env.NEXT_PUBLIC_APP_URL || "https://www.weboryskills.in";
        const postUrl = `${appUrl}/blog/${blog.slug}`;
        const takeawaysHtml =
            Array.isArray(blog.keyTakeaways) && blog.keyTakeaways.length > 0
                ? `<ul style="margin:12px 0;padding-left:18px;color:#d4d4d8;font-size:13px;">${blog.keyTakeaways
                      .slice(0, 3)
                      .map((t) => `<li style="margin-bottom:4px;">${t}</li>`)
                      .join("")}</ul>`
                : "";

        let sent = 0;
        for (const sub of subscribers) {
            if (!sub.email) continue;
            const ok = await sendEmail({
                to: sub.email,
                subject: `New Webory Skills Article: ${blog.title}`,
                category: "website_accounts",
                html: `
                  <div style="font-family:Arial,sans-serif;max-width:580px;margin:0 auto;padding:24px;background:#0a0c0f;color:#f4f4f5;border-radius:12px;border:1px solid #1f2937;">
                    <div style="font-size:11px;font-weight:700;text-transform:uppercase;letter-spacing:1px;color:#34d399;">Webory Skills Blog Digest • ${blog.category || "Tech"}</div>
                    <h2 style="margin:8px 0 10px;color:#ffffff;font-size:20px;line-height:1.35;">${blog.title}</h2>
                    <p style="font-size:14px;color:#a1a1aa;line-height:1.6;">${blog.excerpt || ""}</p>
                    ${takeawaysHtml}
                    <a href="${postUrl}" style="display:inline-block;margin-top:10px;padding:11px 20px;background:#059669;color:#ffffff;text-decoration:none;border-radius:8px;font-weight:600;font-size:13px;">Read Full Article &rarr;</a>
                  </div>
                `,
            }).catch(() => false);
            if (ok) sent++;
        }
        return { sent };
    } catch (err) {
        console.warn("notifyBlogSubscribers failed:", err);
        return { sent: 0 };
    }
}

const THREE_DAYS_MS = 72 * 60 * 60 * 1000;
const CATCHUP_LOCK_WINDOW_MS = 30 * 60 * 1000;
const AUTO_BLOG_LOCK_KEY = "auto_blog_catchup_lock";

/**
 * Reliable fallback scheduler: whenever /blog or /admin/blogs is visited and >= 3 days
 * have passed since the last published AI blog (e.g. if Vercel Hobby skipped cron),
 * acquires an atomic 30-min lock in MongoDB Settings and publishes + notifies subscribers.
 */
export async function runAutoBlogIfDue(): Promise<{ ran: boolean; reason?: string; slug?: string }> {
    try {
        await dbConnect();
        const lastAiPost = await Blog.findOne({
            isAiGenerated: true,
            status: "published",
        })
            .sort({ publishedAt: -1 })
            .select("publishedAt")
            .lean();

        const lastTime = lastAiPost?.publishedAt
            ? new Date(lastAiPost.publishedAt).getTime()
            : 0;
        if (Date.now() - lastTime < THREE_DAYS_MS) {
            return { ran: false, reason: "within_3_day_interval" };
        }

        const now = new Date();
        const staleBefore = new Date(now.getTime() - CATCHUP_LOCK_WINDOW_MS);
        const lockDoc = await Settings.findOneAndUpdate(
            {
                key: AUTO_BLOG_LOCK_KEY,
                $or: [
                    { updatedAt: { $lt: staleBefore } },
                    { "value.inProgress": { $ne: true } },
                ],
            },
            {
                $set: {
                    key: AUTO_BLOG_LOCK_KEY,
                    value: { inProgress: true, startedAt: now.toISOString() },
                    updatedAt: now,
                },
            },
            { upsert: true, new: true }
        ).catch(() => null);

        if (!lockDoc) {
            return { ran: false, reason: "lock_held" };
        }

        try {
            const result = await generateAndSaveTrendingBlog({ status: "published" });
            await Settings.findOneAndUpdate(
                { key: AUTO_BLOG_LOCK_KEY },
                {
                    $set: {
                        value: {
                            inProgress: false,
                            lastSuccessAt: new Date().toISOString(),
                            lastSlug: result.blog.slug,
                        },
                        updatedAt: new Date(),
                    },
                }
            );
            return { ran: true, slug: result.blog.slug };
        } catch (err) {
            await Settings.findOneAndUpdate(
                { key: AUTO_BLOG_LOCK_KEY },
                {
                    $set: {
                        value: { inProgress: false, lastErrorAt: new Date().toISOString() },
                        updatedAt: new Date(),
                    },
                }
            ).catch(() => {});
            throw err;
        }
    } catch (err) {
        console.warn("runAutoBlogIfDue error:", err);
        return { ran: false, reason: "error" };
    }
}
