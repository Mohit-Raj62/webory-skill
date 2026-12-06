import { NextRequest, NextResponse } from "next/server";
import dbConnect from "@/lib/db";
import Blog from "@/models/Blog";
import User from "@/models/User";
import { getDataFromToken } from "@/helpers/getDataFromToken";
import { generateAndSaveTrendingBlog } from "@/lib/ai-blog-generator";

export const dynamic = "force-dynamic";

const MIN_INTERVAL_MS = 48 * 60 * 60 * 1000; // 48-hour minimum gap (posts every 2-3 days)

async function isAuthorizedCronOrAdmin(request: NextRequest): Promise<boolean> {
    const cronSecret = process.env.CRON_SECRET?.trim();
    const authHeader = request.headers.get("authorization") || "";
    const customHeader = request.headers.get("x-cron-secret") || "";
    const querySecret = new URL(request.url).searchParams.get("secret") || "";

    if (cronSecret) {
        if (
            authHeader === `Bearer ${cronSecret}` ||
            customHeader === cronSecret ||
            querySecret === cronSecret
        ) {
            return true;
        }
    } else if (
        process.env.VERCEL === "1" &&
        request.headers.get("x-vercel-cron") === "1"
    ) {
        // Allow Vercel Cron invocation even if CRON_SECRET env var wasn't configured yet
        return true;
    }

    // Fallback: allow logged-in admin/superadmin to test/trigger manually from dashboard
    try {
        const userId = await getDataFromToken(request);
        if (userId) {
            await dbConnect();
            const user = await User.findById(userId).select("role email").lean();
            if (
                user &&
                (user.role === "admin" ||
                    user.role === "superadmin" ||
                    user.email?.toLowerCase() === "mohitraj7321@gmail.com")
            ) {
                return true;
            }
        }
    } catch {
        // Ignore invalid cookie when checking cron secret
    }

    return false;
}

async function handleAutoBlog(request: NextRequest) {
    try {
        const authorized = await isAuthorizedCronOrAdmin(request);
        if (!authorized) {
            return NextResponse.json(
                { error: "Unauthorized cron or admin trigger" },
                { status: 401 }
            );
        }

        await dbConnect();

        const { searchParams } = new URL(request.url);
        const force = searchParams.get("force") === "true";

        if (!force) {
            const lastAiPost = await Blog.findOne({
                isAiGenerated: true,
                status: "published",
            })
                .sort({ publishedAt: -1 })
                .select("publishedAt title slug")
                .lean();

            if (lastAiPost?.publishedAt) {
                const elapsedMs = Date.now() - new Date(lastAiPost.publishedAt).getTime();
                if (elapsedMs < MIN_INTERVAL_MS) {
                    const hoursRemaining = Math.ceil((MIN_INTERVAL_MS - elapsedMs) / (60 * 60 * 1000));
                    return NextResponse.json({
                        success: true,
                        skipped: true,
                        reason: `Cooldown active. Next automated post allowed in ~${hoursRemaining} hours.`,
                        lastPost: lastAiPost.title,
                    });
                }
            }
        }

        const result = await generateAndSaveTrendingBlog({
            status: "published",
        });

        return NextResponse.json({
            success: true,
            skipped: false,
            provider: result.provider,
            trendUsed: result.trendUsed,
            blog: {
                _id: result.blog._id,
                title: result.blog.title,
                slug: result.blog.slug,
                category: result.blog.category,
                status: result.blog.status,
            },
        });
    } catch (error: unknown) {
        console.error("Auto-blog cron error:", error);
        const message = error instanceof Error ? error.message : "Auto-blog generation failed";
        return NextResponse.json({ error: message }, { status: 500 });
    }
}

export async function GET(request: NextRequest) {
    return handleAutoBlog(request);
}

export async function POST(request: NextRequest) {
    return handleAutoBlog(request);
}
