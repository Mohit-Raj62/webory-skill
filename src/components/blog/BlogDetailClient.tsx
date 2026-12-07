"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { Navbar } from "@/components/ui/navbar";
import { Footer } from "@/components/ui/footer";
import {
    Calendar,
    User,
    ArrowLeft,
    ArrowRight,
    Clock,
    Share2,
    CheckCircle2,
    ShieldCheck,
    Eye,
} from "lucide-react";
import { toast } from "sonner";
import type { BlogPostData } from "@/lib/data/blogs";
import { BlogCover, WeborySkillsBrandMark } from "@/components/blog/BlogBrandElements";
import {
    BlogLikeButton,
    BlogSubscribeCard,
    getOrCreateBlogVisitorId,
    useBlogLikes,
} from "@/components/blog/BlogEngagement";

interface BlogDetailClientProps {
    blog: BlogPostData;
    related: BlogPostData[];
}

export function BlogDetailClient({ blog, related }: BlogDetailClientProps) {
    const [readProgress, setReadProgress] = useState(0);
    const [viewsCount, setViewsCount] = useState<number>(blog.viewsCount ?? 0);
    const trackedSlugs = useMemo(
        () => [blog.slug, ...related.map((r) => r.slug)],
        [blog.slug, related]
    );
    const initialLikeCounts = useMemo(() => {
        const map: Record<string, number> = { [blog.slug]: blog.likesCount ?? 0 };
        for (const r of related) {
            map[r.slug] = r.likesCount ?? 0;
        }
        return map;
    }, [blog.slug, blog.likesCount, related]);
    const { likesMap, pendingSlugs, toggleLike } = useBlogLikes(trackedSlugs, initialLikeCounts);
    const currentLikeState = likesMap[blog.slug] || {
        likesCount: blog.likesCount ?? 0,
        liked: false,
    };
    const isLikePending = Boolean(pendingSlugs[blog.slug]);

    useEffect(() => {
        const handleScroll = () => {
            const totalHeight = document.documentElement.scrollHeight - window.innerHeight;
            if (totalHeight <= 0) return;
            const progress = Math.min(100, Math.max(0, (window.scrollY / totalHeight) * 100));
            setReadProgress(progress);
        };
        window.addEventListener("scroll", handleScroll, { passive: true });
        return () => window.removeEventListener("scroll", handleScroll);
    }, []);

    useEffect(() => {
        setViewsCount(blog.viewsCount ?? 0);
        if (!blog.slug) return;

        const sessionKey = `webory_blog_viewed_${blog.slug}`;
        try {
            if (typeof window !== "undefined" && window.sessionStorage.getItem(sessionKey) === "1") {
                return;
            }
        } catch {
            // Ignore sessionStorage read errors
        }

        let cancelled = false;
        const visitorId = getOrCreateBlogVisitorId();

        fetch("/api/blogs/view", {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                ...(visitorId ? { "x-blog-visitor": visitorId } : {}),
            },
            body: JSON.stringify({ slug: blog.slug, visitorId }),
        })
            .then(async (res) => {
                if (!res.ok) return;
                const data = await res.json();
                if (!cancelled && typeof data.viewsCount === "number") {
                    setViewsCount(data.viewsCount);
                }
                try {
                    if (typeof window !== "undefined") {
                        window.sessionStorage.setItem(sessionKey, "1");
                    }
                } catch {
                    // Ignore sessionStorage write errors
                }
            })
            .catch(() => {
                // Non-critical analytics call
            });

        return () => {
            cancelled = true;
        };
    }, [blog.slug, blog.viewsCount]);

    const handleShare = async () => {
        try {
            if (navigator.share) {
                await navigator.share({
                    title: blog.title,
                    text: blog.excerpt,
                    url: window.location.href,
                });
            } else {
                await navigator.clipboard.writeText(window.location.href);
                toast.success("Article link copied to clipboard!");
            }
        } catch {
            // Ignore user-cancelled share sheet
        }
    };

    return (
        <main className="min-h-screen bg-[#06080c] text-white selection:bg-emerald-500/30 font-sans overflow-x-hidden">
            <Navbar />

            {/* Signature Emerald Reading Progress Bar */}
            <div className="fixed top-0 left-0 right-0 h-0.5 z-[60] bg-transparent pointer-events-none">
                <div
                    className="h-full bg-gradient-to-r from-green-400 to-emerald-500 transition-[width] duration-150"
                    style={{ width: `${readProgress}%` }}
                />
            </div>

            {/* Subtle Grid & Signature Green Glow */}
            <div className="fixed inset-0 z-0 pointer-events-none">
                <div className="absolute inset-0 bg-[linear-gradient(to_right,#ffffff06_1px,transparent_1px),linear-gradient(to_bottom,#ffffff06_1px,transparent_1px)] bg-[size:32px_32px] [mask-image:radial-gradient(ellipse_75%_55%_at_50%_10%,#000_65%,transparent_100%)]" />
                <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[90vw] max-w-[780px] h-[280px] bg-emerald-500/[0.07] rounded-full blur-[120px]" />
            </div>

            <article className="relative z-10 max-w-4xl mx-auto px-4 sm:px-6 md:px-8 pt-24 sm:pt-32 pb-16 sm:pb-24">
                {/* Breadcrumb / Back Navigation */}
                <div className="flex flex-wrap items-center justify-between gap-3 mb-6 sm:mb-8">
                    <Link
                        href="/blog"
                        className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-medium text-emerald-400 hover:text-emerald-300 transition-colors"
                    >
                        <ArrowLeft size={15} /> Back to Webory Blog
                    </Link>

                    <div className="text-xs text-zinc-400 flex items-center gap-2">
                        <WeborySkillsBrandMark />
                        <span>• Official Guide</span>
                    </div>
                </div>

                {/* Category & Tags */}
                <div className="flex items-center gap-2 flex-wrap mb-4 sm:mb-5">
                    <span className="px-3 py-1 rounded-full text-xs font-semibold bg-emerald-500/15 text-emerald-300 border border-emerald-500/25">
                        {blog.category}
                    </span>
                    {blog.tags.map((tag) => (
                        <span
                            key={tag}
                            className="px-2.5 py-1 rounded-full text-[11px] bg-white/[0.04] border border-white/[0.08] text-zinc-400"
                        >
                            #{tag}
                        </span>
                    ))}
                </div>

                <h1 className="text-2xl sm:text-4xl md:text-[42px] font-bold text-white mb-4 leading-[1.18] tracking-tight">
                    {blog.title}
                </h1>

                <p className="text-zinc-400 text-sm sm:text-base md:text-lg leading-relaxed mb-6 sm:mb-8">
                    {blog.excerpt}
                </p>

                {/* Author & Meta Bar */}
                <div className="flex items-center justify-between flex-wrap gap-4 mb-8 pb-6 border-b border-white/[0.08]">
                    <div className="flex items-center gap-4 flex-wrap">
                        <div className="flex items-center gap-3">
                            {blog.author?.avatar ? (
                                <img
                                    src={blog.author.avatar}
                                    alt={`${blog.author.firstName} ${blog.author.lastName}`}
                                    className="w-10 h-10 rounded-full object-cover border border-emerald-500/30"
                                />
                            ) : (
                                <div className="w-10 h-10 rounded-full bg-emerald-500/15 border border-emerald-500/30 flex items-center justify-center text-emerald-400">
                                    <User size={18} />
                                </div>
                            )}
                            <div>
                                <p className="text-white font-semibold text-sm">
                                    {blog.author?.firstName} {blog.author?.lastName}
                                </p>
                                {blog.author?.expertise && (
                                    <p className="text-zinc-500 text-xs">{blog.author.expertise}</p>
                                )}
                            </div>
                        </div>
                        <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-zinc-400 text-xs sm:text-sm">
                            <span className="flex items-center gap-1.5">
                                <Calendar size={14} className="text-emerald-400" />
                                {new Date(blog.publishedAt).toLocaleDateString("en-IN", {
                                    timeZone: "Asia/Kolkata",
                                    day: "numeric",
                                    month: "long",
                                    year: "numeric",
                                })}
                            </span>
                            <span className="flex items-center gap-1.5">
                                <Clock size={14} className="text-emerald-400" /> {blog.readTime} min read
                            </span>
                            <span className="flex items-center gap-1.5" title="Total views">
                                <Eye size={14} className="text-emerald-400" /> {viewsCount.toLocaleString("en-IN")} {viewsCount === 1 ? "view" : "views"}
                            </span>
                        </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-2.5">
                        <BlogLikeButton
                            variant="pill"
                            liked={currentLikeState.liked}
                            likesCount={currentLikeState.likesCount}
                            pending={isLikePending}
                            onToggle={() => toggleLike(blog.slug)}
                        />
                        <button
                            type="button"
                            onClick={handleShare}
                            className="flex items-center gap-2 px-3.5 py-2 bg-white/[0.05] hover:bg-white/[0.1] border border-white/10 rounded-xl text-zinc-300 hover:text-white text-xs sm:text-sm font-medium transition-colors"
                        >
                            <Share2 size={15} /> Share
                        </button>
                    </div>
                </div>

                {/* Cover Visual */}
                <div className="rounded-2xl overflow-hidden mb-8 sm:mb-10 border border-white/10 min-h-[220px] sm:min-h-[260px] md:min-h-[300px]">
                    <BlogCover
                        coverImage={blog.coverImage}
                        title={blog.title}
                        category={blog.category}
                        size="lg"
                    />
                </div>

                {/* Key Takeaways Box (High value for Readers + GEO AI Summarizers) */}
                {blog.keyTakeaways && blog.keyTakeaways.length > 0 && (
                    <aside className="mb-8 sm:mb-10 bg-[#07130e] border border-emerald-500/25 rounded-2xl p-5 sm:p-6">
                        <h2 className="text-sm sm:text-base font-bold text-emerald-300 uppercase tracking-wider mb-3 flex items-center gap-2">
                            <CheckCircle2 size={16} className="text-emerald-400 shrink-0" />
                            <span>Key Takeaways</span>
                        </h2>
                        <ul className="space-y-2.5">
                            {blog.keyTakeaways.map((point) => (
                                <li key={point} className="flex items-start gap-2.5 text-xs sm:text-sm text-zinc-200 leading-relaxed">
                                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 mt-2 shrink-0" />
                                    <span>{point}</span>
                                </li>
                            ))}
                        </ul>
                    </aside>
                )}

                {/* Article Body */}
                <div
                    className="prose prose-invert prose-base sm:prose-lg max-w-none break-words overflow-x-hidden prose-headings:text-white prose-headings:font-bold prose-headings:tracking-tight prose-p:text-zinc-300 prose-p:leading-relaxed prose-li:text-zinc-300 prose-strong:text-white prose-a:text-emerald-400 hover:prose-a:text-emerald-300 prose-a:font-medium prose-code:text-emerald-300 prose-code:bg-emerald-500/10 prose-code:px-1.5 prose-code:py-0.5 prose-code:rounded prose-code:break-words"
                    dangerouslySetInnerHTML={{ __html: blog.content }}
                />

                {/* Article FAQs (When present) */}
                {blog.faqs && blog.faqs.length > 0 && (
                    <section aria-label="Frequently Asked Questions" className="mt-10 pt-8 border-t border-white/[0.08]">
                        <h2 className="text-xl sm:text-2xl font-bold text-white mb-4">Quick Questions Answered</h2>
                        <div className="space-y-3">
                            {blog.faqs.map((item) => (
                                <div key={item.q} className="bg-[#0b0e14] border border-white/[0.08] rounded-xl p-4 sm:p-5">
                                    <h3 className="text-sm sm:text-base font-semibold text-white mb-1.5">{item.q}</h3>
                                    <p className="text-xs sm:text-sm text-zinc-400 leading-relaxed">{item.a}</p>
                                </div>
                            ))}
                        </div>
                    </section>
                )}

                {/* Reader Engagement Bar (Like & Share) */}
                <div className="mt-10 bg-[#0b0e14] border border-white/[0.08] rounded-2xl p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div>
                        <p className="text-sm sm:text-base font-semibold text-white">
                            Found this Webory Skills guide helpful?
                        </p>
                        <p className="text-xs sm:text-sm text-zinc-400">
                            Tap Like to support this article and share it with your classmates or tech community.
                        </p>
                    </div>
                    <div className="flex flex-wrap items-center gap-2.5 shrink-0">
                        <BlogLikeButton
                            variant="featured"
                            liked={currentLikeState.liked}
                            likesCount={currentLikeState.likesCount}
                            pending={isLikePending}
                            onToggle={() => toggleLike(blog.slug)}
                        />
                        <button
                            type="button"
                            onClick={handleShare}
                            className="inline-flex items-center gap-2 px-4 py-2.5 bg-white/[0.05] hover:bg-white/[0.1] border border-white/10 rounded-xl text-zinc-200 text-xs sm:text-sm font-medium transition-colors"
                        >
                            <Share2 size={15} /> Share
                        </button>
                    </div>
                </div>

                {/* Author Bio Card */}
                {blog.author?.bio && (
                    <div className="mt-10 bg-[#0b0e14] border border-white/[0.08] rounded-2xl p-5 sm:p-6 flex items-start gap-4">
                        {blog.author.avatar ? (
                            <img
                                src={blog.author.avatar}
                                alt={`${blog.author.firstName} ${blog.author.lastName}`}
                                className="w-12 h-12 rounded-full object-cover border border-emerald-500/30 shrink-0"
                            />
                        ) : (
                            <div className="w-12 h-12 rounded-full bg-emerald-500/15 border border-emerald-500/30 flex items-center justify-center text-emerald-400 shrink-0">
                                <User size={20} />
                            </div>
                        )}
                        <div>
                            <p className="text-xs uppercase tracking-wider text-emerald-400 font-semibold">Written By</p>
                            <h3 className="text-base font-bold text-white mt-0.5">
                                {blog.author.firstName} {blog.author.lastName}
                            </h3>
                            <p className="text-xs sm:text-sm text-zinc-400 mt-1 leading-relaxed">{blog.author.bio}</p>
                        </div>
                    </div>
                )}

                {/* Webory Skills CTA */}
                <div className="mt-10 bg-[#07130e] border border-emerald-500/30 rounded-2xl p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-5">
                    <div className="space-y-1.5">
                        <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-400">
                            <ShieldCheck size={14} />
                            <span>Webory Skills • MSME Certified Platform</span>
                        </div>
                        <h3 className="text-lg sm:text-xl font-bold text-white">
                            Build Real Projects &amp; Earn Verified Credentials
                        </h3>
                        <p className="text-xs sm:text-sm text-zinc-400">
                            Explore our practical courses, virtual internships with College NOCs, or 1:1 mentorship.
                        </p>
                    </div>
                    <div className="flex flex-col min-[380px]:flex-row flex-wrap gap-2.5 w-full md:w-auto shrink-0">
                        <Link
                            href="/internships"
                            className="w-full sm:w-auto text-center px-4 py-2.5 rounded-xl bg-gradient-to-b from-green-500 to-emerald-600 hover:from-green-400 hover:to-emerald-500 text-white text-xs sm:text-sm font-semibold border border-emerald-400/35 shadow-sm transition-all"
                        >
                            Apply for Internship
                        </Link>
                        <Link
                            href="/mentorship"
                            className="w-full sm:w-auto text-center px-4 py-2.5 rounded-xl bg-white/[0.06] hover:bg-white/[0.12] text-zinc-200 text-xs sm:text-sm font-medium border border-white/10 transition-colors"
                        >
                            1:1 Mentorship
                        </Link>
                    </div>
                </div>

                {/* Blog Subscribers Box */}
                <div className="mt-10">
                    <BlogSubscribeCard source="blog_post" />
                </div>

                {/* Related Posts */}
                {related.length > 0 && (
                    <div className="mt-14 pt-8 border-t border-white/[0.08]">
                        <h2 className="text-xl sm:text-2xl font-bold text-white mb-6">More From Webory Skills Blog</h2>
                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                            {related.map((post) => (
                                <Link
                                    key={post._id}
                                    href={`/blog/${post.slug}`}
                                    className="bg-[#0b0e14] border border-white/[0.09] hover:border-emerald-500/35 rounded-xl overflow-hidden transition-all group flex flex-col"
                                >
                                    <div className="min-h-[168px] overflow-hidden border-b border-white/[0.07]">
                                        <BlogCover
                                            coverImage={post.coverImage}
                                            title={post.title}
                                            category={post.category}
                                            size="sm"
                                        />
                                    </div>
                                    <div className="p-4 flex flex-col flex-1">
                                        <h3 className="text-sm font-bold text-white mb-2 line-clamp-2 group-hover:text-emerald-400 transition-colors">
                                            {post.title}
                                        </h3>
                                        <div className="mt-auto flex items-center justify-between text-zinc-500 text-xs">
                                            <span className="flex items-center gap-3">
                                                <span>{post.readTime} min read</span>
                                                <span className="inline-flex items-center gap-1">
                                                    <Eye size={12} /> {(post.viewsCount ?? 0).toLocaleString("en-IN")}
                                                </span>
                                            </span>
                                            <span className="text-emerald-400 inline-flex items-center gap-1 font-medium">
                                                Read <ArrowRight size={12} />
                                            </span>
                                        </div>
                                    </div>
                                </Link>
                            ))}
                        </div>
                    </div>
                )}
            </article>

            <Footer />
        </main>
    );
}
