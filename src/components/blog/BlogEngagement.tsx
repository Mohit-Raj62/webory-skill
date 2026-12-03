"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Heart, BellRing, CheckCircle2, Loader2, Mail, Users } from "lucide-react";
import { toast } from "sonner";

const VISITOR_STORAGE_KEY = "webory_blog_visitor_id";

export interface BlogLikeState {
    likesCount: number;
    liked: boolean;
}

export function getOrCreateBlogVisitorId(): string {
    if (typeof window === "undefined") return "";
    try {
        const existing = window.localStorage.getItem(VISITOR_STORAGE_KEY);
        if (existing && existing.length >= 8) {
            return existing;
        }
        const generated =
            typeof crypto !== "undefined" && typeof crypto.randomUUID === "function"
                ? `wb_${crypto.randomUUID().replace(/-/g, "").slice(0, 20)}`
                : `wb_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 10)}`;
        window.localStorage.setItem(VISITOR_STORAGE_KEY, generated);
        return generated;
    } catch {
        return "";
    }
}

export function useBlogLikes(
    slugs: string[],
    initialCounts: Record<string, number> = {}
) {
    const [likesMap, setLikesMap] = useState<Record<string, BlogLikeState>>(() => {
        const initial: Record<string, BlogLikeState> = {};
        for (const slug of slugs) {
            initial[slug] = {
                likesCount: initialCounts[slug] ?? 0,
                liked: false,
            };
        }
        return initial;
    });
    const [pendingSlugs, setPendingSlugs] = useState<Record<string, boolean>>({});
    const slugsKey = slugs.join(",");
    const initialCountsRef = useRef(initialCounts);
    initialCountsRef.current = initialCounts;

    useEffect(() => {
        if (!slugsKey) return;
        const visitorId = getOrCreateBlogVisitorId();
        let active = true;

        fetch(`/api/blogs/like?slugs=${encodeURIComponent(slugsKey)}`, {
            headers: visitorId ? { "x-blog-visitor": visitorId } : undefined,
        })
            .then((res) => (res.ok ? res.json() : null))
            .then((json) => {
                if (!active || !json?.likesMap) return;
                setLikesMap((prev) => {
                    const next = { ...prev };
                    for (const slug of slugsKey.split(",")) {
                        const serverEntry = json.likesMap[slug];
                        if (serverEntry) {
                            next[slug] = {
                                likesCount: serverEntry.likesCount ?? 0,
                                liked: Boolean(serverEntry.liked),
                            };
                        } else if (!next[slug]) {
                            next[slug] = {
                                likesCount: initialCountsRef.current[slug] ?? 0,
                                liked: false,
                            };
                        }
                    }
                    return next;
                });
            })
            .catch(() => {
                // Keep SSR initial counts silently on transient error
            });

        return () => {
            active = false;
        };
    }, [slugsKey]);

    const toggleLike = useCallback(async (slug: string) => {
        if (!slug || pendingSlugs[slug]) return;

        const visitorId = getOrCreateBlogVisitorId();
        let rollbackState: BlogLikeState | undefined;

        setPendingSlugs((p) => ({ ...p, [slug]: true }));
        setLikesMap((prev) => {
            const current = prev[slug] || { likesCount: 0, liked: false };
            rollbackState = current;
            const nextLiked = !current.liked;
            return {
                ...prev,
                [slug]: {
                    liked: nextLiked,
                    likesCount: Math.max(0, current.likesCount + (nextLiked ? 1 : -1)),
                },
            };
        });

        try {
            const res = await fetch("/api/blogs/like", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    ...(visitorId ? { "x-blog-visitor": visitorId } : {}),
                },
                body: JSON.stringify({ slug, visitorId }),
            });

            const data = await res.json();
            if (!res.ok) {
                throw new Error(data.error || "Could not update like");
            }

            setLikesMap((prev) => ({
                ...prev,
                [slug]: {
                    liked: Boolean(data.liked),
                    likesCount: typeof data.likesCount === "number" ? data.likesCount : 0,
                },
            }));

            if (data.liked) {
                toast.success("Article liked!");
            }
        } catch (err: unknown) {
            if (rollbackState) {
                setLikesMap((prev) => ({
                    ...prev,
                    [slug]: rollbackState!,
                }));
            }
            toast.error(err instanceof Error ? err.message : "Failed to like article");
        } finally {
            setPendingSlugs((p) => ({ ...p, [slug]: false }));
        }
    }, [pendingSlugs]);

    return {
        likesMap,
        pendingSlugs,
        toggleLike,
    };
}

interface BlogLikeButtonProps {
    liked: boolean;
    likesCount: number;
    pending?: boolean;
    onToggle: () => void;
    variant?: "compact" | "pill" | "featured";
}

export function BlogLikeButton({
    liked,
    likesCount,
    pending = false,
    onToggle,
    variant = "compact",
}: BlogLikeButtonProps) {
    if (variant === "pill") {
        return (
            <button
                type="button"
                onClick={onToggle}
                disabled={pending}
                aria-pressed={liked}
                aria-label={liked ? "Unlike article" : "Like article"}
                className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs sm:text-sm font-medium border transition-all active:scale-95 disabled:opacity-60 ${
                    liked
                        ? "bg-emerald-500/15 text-emerald-300 border-emerald-500/40 shadow-[0_0_16px_rgba(16,185,129,0.2)]"
                        : "bg-white/[0.05] hover:bg-white/[0.1] text-zinc-300 hover:text-white border-white/10"
                }`}
            >
                <Heart
                    size={15}
                    className={`transition-transform ${liked ? "fill-emerald-400 text-emerald-400 scale-110" : ""}`}
                />
                <span>{liked ? "Liked" : "Like"}</span>
                <span className="px-1.5 py-0.5 rounded-md bg-black/30 text-[11px] font-semibold tabular-nums">
                    {likesCount}
                </span>
            </button>
        );
    }

    if (variant === "featured") {
        return (
            <button
                type="button"
                onClick={onToggle}
                disabled={pending}
                aria-pressed={liked}
                aria-label={liked ? "Unlike article" : "Like article"}
                className={`inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-semibold border transition-all active:scale-95 disabled:opacity-60 ${
                    liked
                        ? "bg-gradient-to-b from-green-500 to-emerald-600 text-white border-emerald-400/40 shadow-[inset_0_1px_0_rgba(255,255,255,0.25),0_2px_12px_-2px_rgba(16,185,129,0.45)]"
                        : "bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-300 border-emerald-500/30"
                }`}
            >
                <Heart
                    size={16}
                    className={liked ? "fill-white text-white" : "text-emerald-400"}
                />
                <span>{liked ? "Liked Guide" : "Like This Guide"}</span>
                <span className="px-2 py-0.5 rounded-full bg-black/25 text-xs tabular-nums">
                    {likesCount}
                </span>
            </button>
        );
    }

    return (
        <button
            type="button"
            onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                onToggle();
            }}
            disabled={pending}
            aria-pressed={liked}
            aria-label={liked ? "Unlike article" : "Like article"}
            className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-medium border transition-all active:scale-95 disabled:opacity-60 ${
                liked
                    ? "bg-emerald-500/15 text-emerald-300 border-emerald-500/35"
                    : "bg-white/[0.04] hover:bg-white/[0.09] text-zinc-400 hover:text-emerald-300 border-white/[0.08]"
            }`}
        >
            <Heart
                size={13}
                className={liked ? "fill-emerald-400 text-emerald-400" : ""}
            />
            <span className="tabular-nums">{likesCount}</span>
        </button>
    );
}

interface BlogSubscribeCardProps {
    source?: "blog_page" | "blog_post";
}

export function BlogSubscribeCard({ source = "blog_page" }: BlogSubscribeCardProps) {
    const [email, setEmail] = useState("");
    const [name, setName] = useState("");
    const [subscribed, setSubscribed] = useState(false);
    const [subscribersCount, setSubscribersCount] = useState<number | null>(null);
    const [submitting, setSubmitting] = useState(false);

    useEffect(() => {
        let active = true;
        fetch("/api/blogs/subscribe")
            .then((res) => (res.ok ? res.json() : null))
            .then((data) => {
                if (!active || !data) return;
                if (typeof data.subscribersCount === "number") {
                    setSubscribersCount(data.subscribersCount);
                }
                if (data.subscribed) {
                    setSubscribed(true);
                    if (data.subscriberEmail) setEmail(data.subscriberEmail);
                } else {
                    if (data.prefillEmail) setEmail(data.prefillEmail);
                    if (data.prefillName) setName(data.prefillName);
                }
            })
            .catch(() => {});
        return () => {
            active = false;
        };
    }, []);

    const handleSubscribe = async (e: React.FormEvent) => {
        e.preventDefault();
        const trimmed = email.trim();
        if (!trimmed) {
            toast.error("Please enter your email address");
            return;
        }

        setSubmitting(true);
        try {
            const res = await fetch("/api/blogs/subscribe", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    email: trimmed,
                    name: name.trim(),
                    source,
                }),
            });

            const data = await res.json();
            if (!res.ok) {
                throw new Error(data.error || "Subscription failed");
            }

            setSubscribed(true);
            if (typeof data.subscribersCount === "number") {
                setSubscribersCount(data.subscribersCount);
            }
            toast.success(data.message || "Subscribed to Webory Skills Blog!");
        } catch (err: unknown) {
            toast.error(err instanceof Error ? err.message : "Failed to subscribe");
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <section
            aria-label="Subscribe to Webory Skills Blog"
            className="bg-[#07130e] border border-emerald-500/25 rounded-2xl p-5 sm:p-8 shadow-[0_20px_50px_-20px_rgba(16,185,129,0.2)]"
        >
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
                <div className="space-y-2 max-w-xl">
                    <div className="flex flex-wrap items-center gap-2">
                        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-semibold bg-emerald-500/15 text-emerald-300 border border-emerald-500/25">
                            <BellRing size={12} className="text-emerald-400" />
                            <span>Webory Blog Subscribers</span>
                        </span>
                        {subscribersCount !== null && (
                            <span className="inline-flex items-center gap-1 text-xs text-zinc-400">
                                <Users size={13} className="text-emerald-400" />
                                <span className="tabular-nums font-medium text-zinc-300">
                                    {subscribersCount}
                                </span>{" "}
                                {subscribersCount === 1 ? "Subscriber" : "Subscribers"}
                            </span>
                        )}
                    </div>

                    <h2 className="text-lg sm:text-2xl font-bold text-white leading-snug">
                        Subscribe for New Engineering Guides &amp; Career Alerts
                    </h2>
                    <p className="text-xs sm:text-sm text-zinc-400 leading-relaxed">
                        Get notified whenever Webory Skills publishes a new MERN/AI roadmap, internship NOC guide, or trending tech breakdown — zero spam.
                    </p>
                </div>

                <div className="w-full lg:w-auto lg:min-w-[400px]">
                    {subscribed ? (
                        <div className="flex items-center gap-3 p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-200">
                            <CheckCircle2 size={20} className="text-emerald-400 shrink-0" />
                            <div className="min-w-0">
                                <p className="text-sm font-semibold text-white">You&apos;re Subscribed!</p>
                                <p className="text-xs text-emerald-300/90 truncate">
                                    {email ? `Updates will be sent to ${email}` : "You will receive new blog updates."}
                                </p>
                            </div>
                        </div>
                    ) : (
                        <form onSubmit={handleSubscribe} className="space-y-2.5">
                            <div className="flex flex-col sm:flex-row gap-2.5">
                                <input
                                    type="text"
                                    value={name}
                                    onChange={(e) => setName(e.target.value)}
                                    placeholder="Your name (optional)"
                                    aria-label="Your name"
                                    className="w-full sm:w-40 h-11 px-3.5 bg-[#0b0e14] border border-white/10 rounded-xl text-white placeholder-zinc-500 focus:outline-none focus:border-emerald-500/60 text-base sm:text-sm"
                                />
                                <div className="relative flex-1">
                                    <Mail size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-zinc-500 pointer-events-none" />
                                    <input
                                        type="email"
                                        required
                                        value={email}
                                        onChange={(e) => setEmail(e.target.value)}
                                        placeholder="Enter your email address..."
                                        aria-label="Email address for blog subscription"
                                        className="w-full h-11 pl-10 pr-3.5 bg-[#0b0e14] border border-white/10 rounded-xl text-white placeholder-zinc-500 focus:outline-none focus:border-emerald-500/60 text-base sm:text-sm"
                                    />
                                </div>
                            </div>
                            <button
                                type="submit"
                                disabled={submitting}
                                className="w-full h-11 px-5 rounded-xl bg-gradient-to-b from-green-500 to-emerald-600 hover:from-green-400 hover:to-emerald-500 text-white text-xs sm:text-sm font-semibold border border-emerald-400/35 shadow-[inset_0_1px_0_rgba(255,255,255,0.25),0_2px_10px_-2px_rgba(16,185,129,0.45)] transition-all disabled:opacity-60 flex items-center justify-center gap-2"
                            >
                                {submitting ? (
                                    <>
                                        <Loader2 size={15} className="animate-spin" />
                                        <span>Subscribing...</span>
                                    </>
                                ) : (
                                    <>
                                        <BellRing size={15} />
                                        <span>Subscribe to Webory Blog</span>
                                    </>
                                )}
                            </button>
                        </form>
                    )}
                </div>
            </div>
        </section>
    );
}
