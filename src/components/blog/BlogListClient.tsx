"use client";

import { useState, useMemo } from "react";
import Link from "next/link";
import { Navbar } from "@/components/ui/navbar";
import { Footer } from "@/components/ui/footer";
import { Calendar, User, ArrowRight, Search, Clock, ShieldCheck, X, Eye } from "lucide-react";
import type { BlogPostData } from "@/lib/data/blogs";
import { formatBlogDate } from "@/lib/data/blogs";
import { BlogCover, WeborySkillsBrandMark } from "@/components/blog/BlogBrandElements";
import { BlogLikeButton, BlogSubscribeCard, useBlogLikes } from "@/components/blog/BlogEngagement";

interface BlogListClientProps {
    initialBlogs: BlogPostData[];
    categories: string[];
}

export function BlogListClient({ initialBlogs, categories }: BlogListClientProps) {
    const [activeCategory, setActiveCategory] = useState("all");
    const [searchQuery, setSearchQuery] = useState("");

    const allSlugs = useMemo(() => initialBlogs.map((b) => b.slug), [initialBlogs]);
    const initialLikeCounts = useMemo(() => {
        const map: Record<string, number> = {};
        for (const b of initialBlogs) {
            map[b.slug] = b.likesCount ?? 0;
        }
        return map;
    }, [initialBlogs]);

    const { likesMap, pendingSlugs, toggleLike } = useBlogLikes(allSlugs, initialLikeCounts);

    const filteredBlogs = useMemo(() => {
        let list = initialBlogs;

        if (activeCategory !== "all") {
            list = list.filter((b) => b.category.toLowerCase() === activeCategory.toLowerCase());
        }

        if (searchQuery.trim()) {
            const q = searchQuery.trim().toLowerCase();
            list = list.filter(
                (b) =>
                    b.title.toLowerCase().includes(q) ||
                    b.excerpt.toLowerCase().includes(q) ||
                    b.category.toLowerCase().includes(q) ||
                    b.tags.some((t) => t.toLowerCase().includes(q))
            );
        }

        return list;
    }, [initialBlogs, activeCategory, searchQuery]);

    const showFeaturedSpotlight =
        activeCategory === "all" && !searchQuery.trim() && filteredBlogs.length > 0 && filteredBlogs[0].isFeatured;

    const spotlightBlog = showFeaturedSpotlight ? filteredBlogs[0] : null;
    const gridBlogs = showFeaturedSpotlight ? filteredBlogs.slice(1) : filteredBlogs;

    return (
        <main className="min-h-screen bg-[#06080c] text-white selection:bg-emerald-500/30 font-sans overflow-x-hidden">
            <Navbar />

            {/* Architectural Grid + Signature Webory Emerald Glow */}
            <div className="fixed inset-0 z-0 pointer-events-none">
                <div className="absolute inset-0 bg-[linear-gradient(to_right,#ffffff06_1px,transparent_1px),linear-gradient(to_bottom,#ffffff06_1px,transparent_1px)] bg-[size:32px_32px] [mask-image:radial-gradient(ellipse_75%_55%_at_50%_10%,#000_65%,transparent_100%)]" />
                <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[90vw] max-w-[820px] h-[300px] bg-emerald-500/[0.08] rounded-full blur-[120px]" />
            </div>

            {/* Hero Header */}
            <header className="relative z-10 pt-24 sm:pt-32 pb-10 sm:pb-14 px-4 sm:px-6 md:px-8 border-b border-white/[0.06]">
                <div className="max-w-5xl mx-auto text-center">
                    <div className="inline-flex flex-wrap items-center justify-center gap-x-2 gap-y-1 px-4 pt-2 pb-1.5 rounded-full bg-emerald-500/10 border border-emerald-500/25 text-xs font-medium text-emerald-300 mb-5">
                        <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse shrink-0" />
                        <WeborySkillsBrandMark />
                        <span className="text-zinc-400">• Engineering &amp; Career Blog</span>
                    </div>

                    <h1 className="text-3xl sm:text-5xl md:text-6xl font-bold text-white tracking-tight leading-[1.12] mb-4">
                        Learn, Build &amp; Grow With{" "}
                        <span className="text-transparent bg-clip-text bg-gradient-to-r from-green-400 to-emerald-500">
                            Webory Insights
                        </span>
                    </h1>

                    <p className="text-zinc-400 text-sm sm:text-base md:text-lg max-w-2xl mx-auto leading-relaxed mb-8">
                        Practical engineering roadmaps, internship NOC guides, system design playbooks, and career strategies crafted for Indian students and developers.
                    </p>

                    {/* Search Bar */}
                    <div className="max-w-xl mx-auto relative">
                        <Search size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-zinc-400 pointer-events-none" />
                        <input
                            type="text"
                            placeholder="Search guides, MERN, NOC, mentorship, certificates..."
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            aria-label="Search Webory Skills blog articles"
                            className="w-full h-12 pl-11 pr-10 bg-[#0b0e14] border border-white/10 rounded-xl text-white placeholder-zinc-500 focus:outline-none focus:border-emerald-500/60 focus:ring-2 focus:ring-emerald-500/15 text-base sm:text-sm transition-all"
                        />
                        {searchQuery && (
                            <button
                                type="button"
                                onClick={() => setSearchQuery("")}
                                aria-label="Clear search"
                                className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-white p-1"
                            >
                                <X size={16} />
                            </button>
                        )}
                    </div>
                </div>
            </header>

            {/* Category Tabs */}
            {categories.length > 0 && (
                <section aria-label="Blog Categories" className="relative z-10 px-4 sm:px-6 md:px-8 pt-6 pb-2">
                    <div className="max-w-7xl mx-auto flex items-center gap-2 sm:gap-2.5 overflow-x-auto pb-2 no-scrollbar">
                        <button
                            type="button"
                            onClick={() => setActiveCategory("all")}
                            className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-medium whitespace-nowrap transition-all ${
                                activeCategory === "all"
                                    ? "bg-gradient-to-b from-green-500 to-emerald-600 text-white border border-emerald-400/40 shadow-[inset_0_1px_0_rgba(255,255,255,0.25),0_2px_10px_-2px_rgba(16,185,129,0.45)]"
                                    : "bg-[#0b0e14] text-zinc-400 hover:text-white border border-white/10 hover:border-white/20"
                            }`}
                        >
                            All Articles ({initialBlogs.length})
                        </button>
                        {categories.map((cat) => (
                            <button
                                type="button"
                                key={cat}
                                onClick={() => setActiveCategory(cat)}
                                className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-medium whitespace-nowrap transition-all ${
                                    activeCategory === cat
                                        ? "bg-gradient-to-b from-green-500 to-emerald-600 text-white border border-emerald-400/40 shadow-[inset_0_1px_0_rgba(255,255,255,0.25),0_2px_10px_-2px_rgba(16,185,129,0.45)]"
                                        : "bg-[#0b0e14] text-zinc-400 hover:text-white border border-white/10 hover:border-white/20"
                                }`}
                            >
                                {cat}
                            </button>
                        ))}
                    </div>
                </section>
            )}

            {/* Main Content */}
            <section className="relative z-10 py-6 sm:py-10 px-4 sm:px-6 md:px-8">
                <div className="max-w-7xl mx-auto space-y-8 sm:space-y-10">
                    {/* Featured Spotlight */}
                    {spotlightBlog && (
                        <article className="bg-[#0b0e14] border border-emerald-500/25 hover:border-emerald-500/45 rounded-2xl overflow-hidden transition-all group shadow-[0_20px_50px_-15px_rgba(16,185,129,0.12)]">
                            <div className="grid grid-cols-1 lg:grid-cols-12">
                                <Link
                                    href={`/blog/${spotlightBlog.slug}`}
                                    className="lg:col-span-5 min-h-[220px] sm:min-h-[260px] lg:min-h-[280px] relative overflow-hidden block border-b lg:border-b-0 lg:border-r border-white/[0.08]"
                                >
                                    <BlogCover
                                        coverImage={spotlightBlog.coverImage}
                                        title={spotlightBlog.title}
                                        category={spotlightBlog.category}
                                        size="lg"
                                        featuredLabel="Featured Guide"
                                    />
                                </Link>

                                <div className="lg:col-span-7 p-5 sm:p-8 flex flex-col justify-between">
                                    <div>
                                        <div className="flex flex-wrap items-center gap-3 mb-3.5 text-xs text-zinc-400">
                                            <span className="px-2.5 py-0.5 rounded-full font-semibold bg-emerald-500/15 text-emerald-300 border border-emerald-500/25">
                                                {spotlightBlog.category}
                                            </span>
                                            <span className="flex items-center gap-1">
                                                <Clock size={12} className="text-emerald-400" /> {spotlightBlog.readTime} min read
                                            </span>
                                            <span className="flex items-center gap-1" title="Total views">
                                                <Eye size={12} className="text-emerald-400" /> {(spotlightBlog.viewsCount ?? 0).toLocaleString("en-IN")} views
                                            </span>
                                            <span className="flex items-center gap-1">
                                                <Calendar size={12} />
                                                {formatBlogDate(spotlightBlog.publishedAt, true)}
                                            </span>
                                        </div>

                                        <Link href={`/blog/${spotlightBlog.slug}`}>
                                            <h2 className="text-xl sm:text-2xl md:text-3xl font-bold text-white group-hover:text-emerald-400 transition-colors leading-snug mb-3">
                                                {spotlightBlog.title}
                                            </h2>
                                        </Link>

                                        <p className="text-zinc-400 text-sm sm:text-base leading-relaxed mb-5">
                                            {spotlightBlog.excerpt}
                                        </p>
                                    </div>

                                    <div className="flex flex-wrap items-center justify-between gap-4 pt-4 border-t border-white/[0.08]">
                                        <div className="flex items-center gap-2.5">
                                            {spotlightBlog.author?.avatar ? (
                                                <img
                                                    src={spotlightBlog.author.avatar}
                                                    alt={`${spotlightBlog.author.firstName} ${spotlightBlog.author.lastName}`}
                                                    className="w-8 h-8 rounded-full object-cover border border-emerald-500/30"
                                                />
                                            ) : (
                                                <div className="w-8 h-8 rounded-full bg-emerald-500/15 border border-emerald-500/30 flex items-center justify-center text-emerald-400">
                                                    <User size={14} />
                                                </div>
                                            )}
                                            <div>
                                                <p className="text-xs sm:text-sm font-medium text-white">
                                                    {spotlightBlog.author?.firstName} {spotlightBlog.author?.lastName}
                                                </p>
                                                {spotlightBlog.author?.expertise && (
                                                    <p className="text-[11px] text-zinc-500">{spotlightBlog.author.expertise}</p>
                                                )}
                                            </div>
                                        </div>

                                        <div className="flex flex-wrap items-center gap-3 shrink-0">
                                            <BlogLikeButton
                                                variant="pill"
                                                liked={Boolean(likesMap[spotlightBlog.slug]?.liked)}
                                                likesCount={likesMap[spotlightBlog.slug]?.likesCount ?? spotlightBlog.likesCount ?? 0}
                                                pending={Boolean(pendingSlugs[spotlightBlog.slug])}
                                                onToggle={() => toggleLike(spotlightBlog.slug)}
                                            />
                                            <Link
                                                href={`/blog/${spotlightBlog.slug}`}
                                                className="inline-flex items-center gap-1.5 text-sm font-semibold text-emerald-400 hover:text-emerald-300 transition-colors"
                                            >
                                                Read Full Article
                                                <ArrowRight size={15} className="group-hover:translate-x-0.5 transition-transform" />
                                            </Link>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </article>
                    )}

                    {/* Empty State */}
                    {filteredBlogs.length === 0 ? (
                        <div className="text-center py-16 bg-[#0b0e14] border border-white/[0.08] rounded-2xl px-4">
                            <h3 className="text-lg sm:text-xl font-semibold text-white mb-2">No matching articles found</h3>
                            <p className="text-zinc-400 text-sm mb-5">Try another keyword or switch back to all categories.</p>
                            <button
                                type="button"
                                onClick={() => {
                                    setActiveCategory("all");
                                    setSearchQuery("");
                                }}
                                className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs sm:text-sm font-medium transition-colors"
                            >
                                Reset Filters
                            </button>
                        </div>
                    ) : (
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                            {gridBlogs.map((blog) => (
                                <article
                                    key={blog._id}
                                    className="bg-[#0b0e14] border border-white/[0.09] hover:border-emerald-500/35 rounded-2xl overflow-hidden transition-all group flex flex-col h-full"
                                >
                                    <Link
                                        href={`/blog/${blog.slug}`}
                                        className="min-h-[195px] sm:min-h-[205px] w-full overflow-hidden relative block border-b border-white/[0.07]"
                                    >
                                        <BlogCover
                                            coverImage={blog.coverImage}
                                            title={blog.title}
                                            category={blog.category}
                                            featuredLabel={blog.isFeatured ? "Featured" : undefined}
                                        />
                                    </Link>

                                    <div className="p-5 sm:p-6 flex flex-col flex-1">
                                        <div className="flex items-center justify-between gap-2 mb-3.5">
                                            <span className="px-2.5 py-0.5 rounded-full text-[11px] font-medium bg-emerald-500/10 text-emerald-300 border border-emerald-500/20">
                                                {blog.category}
                                            </span>
                                            <div className="flex items-center text-zinc-500 text-xs gap-3">
                                                <span className="flex items-center gap-1">
                                                    <Clock size={12} /> {blog.readTime} min
                                                </span>
                                                <span className="flex items-center gap-1" title="Total views">
                                                    <Eye size={12} /> {(blog.viewsCount ?? 0).toLocaleString("en-IN")}
                                                </span>
                                                <span className="flex items-center gap-1">
                                                    <Calendar size={12} />
                                                    {formatBlogDate(blog.publishedAt, true)}
                                                </span>
                                            </div>
                                        </div>

                                        <Link href={`/blog/${blog.slug}`}>
                                            <h2 className="text-lg sm:text-xl font-bold text-white mb-2.5 group-hover:text-emerald-400 transition-colors line-clamp-2 leading-snug">
                                                {blog.title}
                                            </h2>
                                        </Link>

                                        <p className="text-zinc-400 text-xs sm:text-sm mb-5 line-clamp-3 flex-1 leading-relaxed">
                                            {blog.excerpt}
                                        </p>

                                        <div className="flex flex-wrap items-center justify-between gap-2 mt-auto pt-4 border-t border-white/[0.07]">
                                            <div className="flex items-center text-zinc-300 text-xs sm:text-sm gap-2 min-w-0">
                                                {blog.author?.avatar ? (
                                                    <img
                                                        src={blog.author.avatar}
                                                        alt={`${blog.author.firstName} ${blog.author.lastName}`}
                                                        className="w-6 h-6 rounded-full object-cover shrink-0 border border-emerald-500/25"
                                                    />
                                                ) : (
                                                    <div className="w-6 h-6 rounded-full bg-emerald-500/15 border border-emerald-500/25 flex items-center justify-center text-emerald-400 shrink-0">
                                                        <User size={12} />
                                                    </div>
                                                )}
                                                <span className="truncate">
                                                    {blog.author?.firstName} {blog.author?.lastName}
                                                </span>
                                            </div>

                                            <div className="flex items-center gap-3 shrink-0">
                                                <BlogLikeButton
                                                    variant="compact"
                                                    liked={Boolean(likesMap[blog.slug]?.liked)}
                                                    likesCount={likesMap[blog.slug]?.likesCount ?? blog.likesCount ?? 0}
                                                    pending={Boolean(pendingSlugs[blog.slug])}
                                                    onToggle={() => toggleLike(blog.slug)}
                                                />
                                                <Link
                                                    href={`/blog/${blog.slug}`}
                                                    className="text-emerald-400 hover:text-emerald-300 text-xs sm:text-sm font-semibold flex items-center shrink-0"
                                                >
                                                    Read More
                                                    <ArrowRight size={14} className="ml-1 group-hover:translate-x-0.5 transition-transform" />
                                                </Link>
                                            </div>
                                        </div>
                                    </div>
                                </article>
                            ))}
                        </div>
                    )}

                    {/* Blog Subscribers Box */}
                    <BlogSubscribeCard source="blog_page" />

                    {/* Webory Skills Official Brand Banner */}
                    <div className="bg-[#0b0e14] border border-emerald-500/20 rounded-2xl p-6 sm:p-8 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
                        <div className="space-y-2 max-w-2xl">
                            <div className="inline-flex items-center gap-2 text-xs font-semibold text-emerald-400">
                                <ShieldCheck size={15} />
                                <span>Govt. of India Recognized MSME Startup • UDYAM-BR-26-0208472</span>
                            </div>
                            <h3 className="text-xl sm:text-2xl font-bold text-white">
                                Turn Reading Into Verified Engineering Proof
                            </h3>
                            <p className="text-xs sm:text-sm text-zinc-400 leading-relaxed">
                                Apply what you learn with structured cohorts, verified virtual internships with College NOC support, and 1:1 mentorship on Webory Skills.
                            </p>
                        </div>
                        <div className="flex flex-col sm:flex-row gap-3 shrink-0 w-full md:w-auto">
                            <Link
                                href="/internships"
                                className="text-center px-5 py-2.5 rounded-xl bg-gradient-to-b from-green-500 to-emerald-600 hover:from-green-400 hover:to-emerald-500 text-white text-xs sm:text-sm font-semibold border border-emerald-400/35 shadow-[inset_0_1px_0_rgba(255,255,255,0.25),0_2px_10px_-2px_rgba(16,185,129,0.45)] transition-all whitespace-nowrap"
                            >
                                Explore Internships
                            </Link>
                            <Link
                                href="/courses"
                                className="text-center px-5 py-2.5 rounded-xl bg-white/[0.05] hover:bg-white/[0.1] text-zinc-200 text-xs sm:text-sm font-medium border border-white/10 transition-colors whitespace-nowrap"
                            >
                                View Courses
                            </Link>
                        </div>
                    </div>
                </div>
            </section>

            <Footer />
        </main>
    );
}
