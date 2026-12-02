import { NextRequest, NextResponse } from "next/server";
import dbConnect from "@/lib/db";
import User from "@/models/User";
import { getDataFromToken } from "@/helpers/getDataFromToken";
import {
    fetchMarketTrends,
    generateAndSaveTrendingBlog,
} from "@/lib/ai-blog-generator";

async function verifyAdminUser(request: NextRequest): Promise<{ userId: string } | NextResponse> {
    await dbConnect();
    let userId: string | null = null;
    try {
        userId = await getDataFromToken(request);
    } catch (authErr: unknown) {
        const message = authErr instanceof Error ? authErr.message : "Unauthorized";
        return NextResponse.json({ error: message }, { status: 401 });
    }

    if (!userId) {
        return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const user = await User.findById(userId).select("role").lean();
    if (!user || (user.role !== "admin" && user.role !== "superadmin")) {
        return NextResponse.json({ error: "Forbidden: Admin access required" }, { status: 403 });
    }

    return { userId };
}

// GET: Preview current live tech & engineering market trends
export async function GET(request: NextRequest) {
    try {
        const authResult = await verifyAdminUser(request);
        if (authResult instanceof NextResponse) return authResult;

        const trends = await fetchMarketTrends();
        return NextResponse.json({ success: true, trends });
    } catch (error: unknown) {
        const message = error instanceof Error ? error.message : "Failed to fetch market trends";
        return NextResponse.json({ error: message }, { status: 500 });
    }
}

// POST: Generate an AI SEO/GEO blog from live market trends or custom topic
export async function POST(request: NextRequest) {
    try {
        const authResult = await verifyAdminUser(request);
        if (authResult instanceof NextResponse) return authResult;

        const body = await request.json().catch(() => ({}));
        const customTopic = typeof body.topic === "string" ? body.topic : undefined;
        const preferredCategory = typeof body.category === "string" ? body.category : "auto";
        const status = body.status === "published" ? "published" : "draft";

        const result = await generateAndSaveTrendingBlog({
            customTopic,
            preferredCategory,
            status,
            authorId: authResult.userId,
        });

        return NextResponse.json({
            success: true,
            blog: result.blog,
            provider: result.provider,
            trendUsed: result.trendUsed,
        });
    } catch (error: unknown) {
        console.error("POST /api/admin/blogs/ai-generate error:", error);
        const message = error instanceof Error ? error.message : "Failed to generate AI blog";
        return NextResponse.json({ error: message }, { status: 500 });
    }
}
