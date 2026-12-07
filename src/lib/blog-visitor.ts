import crypto from "crypto";
import { NextRequest } from "next/server";
import { getDataFromToken } from "@/helpers/getDataFromToken";

export const VISITOR_COOKIE = "webory_blog_visitor";

export function sanitizeVisitorId(raw?: string | null): string | null {
  if (!raw) return null;
  const cleaned = String(raw).trim().replace(/[^a-zA-Z0-9_-]/g, "").slice(0, 64);
  return cleaned.length >= 8 ? cleaned : null;
}

/**
 * Resolves a stable visitor/user key for deduplicating blog engagement
 * (likes and views) across both authenticated users and guest readers.
 */
export async function resolveBlogActor(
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
