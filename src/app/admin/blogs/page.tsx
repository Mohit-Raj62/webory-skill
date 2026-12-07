"use client";

import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
    FileText,
    Search,
    Filter,
    Check,
    X,
    Star,
    Trash2,
    Eye,
    EyeOff,
    Maximize,
    ChevronLeft,
    ChevronRight,
    Clock,
    AlertCircle,
    User,
    Bot,
    TrendingUp,
    Loader2,
    RefreshCw,
    Pencil,
    Plus,
    ExternalLink,
    Heart,
    Users,
    Mail,
} from "lucide-react";
import { toast } from "sonner";

interface MarketTrendItem {
    title: string;
    source: string;
    tags: string[];
}

interface Blog {
    _id: string;
    title: string;
    excerpt: string;
    slug: string;
    status: "draft" | "pending" | "published" | "rejected";
    category: string;
    coverImage: string | null;
    readTime: number;
    likesCount?: number;
    viewsCount?: number;
    isFeatured: boolean;
    isAiGenerated?: boolean;
    trendSource?: string | null;
    keyTakeaways?: string[];
    rejectionReason: string | null;
    author: {
        _id: string;
        firstName: string;
        lastName: string;
        email: string;
        avatar: string | null;
    };
    createdAt: string;
    publishedAt: string | null;
    content: string;
    tags: string[];
}

interface Stats {
    totalBlogs: number;
    pendingCount: number;
    publishedCount: number;
    draftCount: number;
    totalLikes?: number;
    totalViews?: number;
    subscribersCount?: number;
    lastAiBlog?: { title: string; publishedAt: string; slug: string } | null;
}

interface SubscriberItem {
    _id: string;
    email: string;
    name?: string;
    source?: string;
    createdAt: string;
}

const statusConfig: Record<string, { label: string; color: string; bg: string }> = {
    draft: { label: "Draft", color: "text-gray-300", bg: "bg-gray-500/20" },
    pending: { label: "Pending", color: "text-yellow-300", bg: "bg-yellow-500/20" },
    published: { label: "Published", color: "text-green-300", bg: "bg-green-500/20" },
    rejected: { label: "Rejected", color: "text-red-300", bg: "bg-red-500/20" },
};

export default function AdminBlogsPage() {
    const [blogs, setBlogs] = useState<Blog[]>([]);
    const [stats, setStats] = useState<Stats>({ totalBlogs: 0, pendingCount: 0, publishedCount: 0, draftCount: 0, totalLikes: 0, subscribersCount: 0 });
    const [subscribers, setSubscribers] = useState<SubscriberItem[]>([]);
    const [showSubscribersModal, setShowSubscribersModal] = useState(false);
    const [loading, setLoading] = useState(true);
    const [statusFilter, setStatusFilter] = useState("all");
    const [searchQuery, setSearchQuery] = useState("");
    const [rejectingId, setRejectingId] = useState<string | null>(null);
    const [rejectReason, setRejectReason] = useState("");
    const [actionLoading, setActionLoading] = useState<string | null>(null);
    const [selectedBlog, setSelectedBlog] = useState<Blog | null>(null);

    // AI Trend Blog Generator state
    const [showAiPanel, setShowAiPanel] = useState(false);
    const [aiTopic, setAiTopic] = useState("");
    const [aiCategory, setAiCategory] = useState("auto");
    const [aiGenerating, setAiGenerating] = useState(false);
    const [runningAutoCron, setRunningAutoCron] = useState(false);
    const [trends, setTrends] = useState<MarketTrendItem[]>([]);
    const [trendsLoading, setTrendsLoading] = useState(false);

    // Create / Edit Blog Modal state
    const [editingBlog, setEditingBlog] = useState<Blog | null>(null);
    const [isCreateMode, setIsCreateMode] = useState(false);
    const [editSaving, setEditSaving] = useState(false);
    const [formState, setFormState] = useState({
        title: "",
        excerpt: "",
        content: "",
        category: "Technology",
        status: "published" as "draft" | "pending" | "published" | "rejected",
        authorDisplayName: "Webory Skills",
        tagsText: "",
        keyTakeawaysText: "",
        coverImage: "",
        publishDate: new Date().toISOString().slice(0, 10),
    });

    const openCreateModal = () => {
        setEditingBlog(null);
        setIsCreateMode(true);
        setFormState({
            title: "",
            excerpt: "",
            content: "<p>Write your article content here...</p>",
            category: "Technology",
            status: "published",
            authorDisplayName: "Webory Skills",
            tagsText: "Webory Skills, Engineering",
            keyTakeawaysText: "",
            coverImage: "",
            publishDate: new Date().toISOString().slice(0, 10),
        });
    };

    const openEditModal = (blog: Blog) => {
        setSelectedBlog(null);
        setIsCreateMode(false);
        setEditingBlog(blog);
        const currentAuthor = `${blog.author?.firstName || ""} ${blog.author?.lastName || ""}`.trim() || "Webory Skills";
        const baseDateStr = blog.publishedAt || blog.createdAt;
        const isoDate = baseDateStr ? new Date(baseDateStr).toISOString().slice(0, 10) : new Date().toISOString().slice(0, 10);
        setFormState({
            title: blog.title || "",
            excerpt: blog.excerpt || "",
            content: blog.content || "",
            category: blog.category || "Technology",
            status: blog.status || "published",
            authorDisplayName: currentAuthor,
            tagsText: (blog.tags || []).join(", "),
            keyTakeawaysText: (blog.keyTakeaways || []).join("\n"),
            coverImage: blog.coverImage || "",
            publishDate: isoDate,
        });
    };

    const closeFormModal = () => {
        setEditingBlog(null);
        setIsCreateMode(false);
    };

    const handleSaveBlogForm = async (e: React.FormEvent) => {
        e.preventDefault();
        setEditSaving(true);
        try {
            const payload = {
                title: formState.title.trim(),
                excerpt: formState.excerpt.trim(),
                content: formState.content,
                category: formState.category,
                status: formState.status,
                authorDisplayName: formState.authorDisplayName.trim(),
                coverImage: formState.coverImage.trim() || null,
                publishedAt: formState.publishDate
                    ? `${formState.publishDate}T10:00:00.000+05:30`
                    : undefined,
                tags: formState.tagsText
                    .split(",")
                    .map((t) => t.trim())
                    .filter(Boolean),
                keyTakeaways: formState.keyTakeawaysText
                    .split("\n")
                    .map((t) => t.trim())
                    .filter(Boolean),
            };

            const url = isCreateMode
                ? "/api/admin/blogs"
                : `/api/admin/blogs/${editingBlog?._id}`;
            const method = isCreateMode ? "POST" : "PUT";

            const res = await fetch(url, {
                method,
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(payload),
            });
            const data = await res.json();
            if (!res.ok) {
                throw new Error(data.error || "Failed to save blog");
            }
            toast.success(isCreateMode ? "New blog created!" : "Blog updated successfully!");
            closeFormModal();
            await fetchBlogs();
        } catch (err: unknown) {
            toast.error(err instanceof Error ? err.message : "Failed to save blog");
        } finally {
            setEditSaving(false);
        }
    };

    const fetchMarketTrends = async () => {
        setTrendsLoading(true);
        try {
            const res = await fetch("/api/admin/blogs/ai-generate");
            const data = await res.json();
            if (res.ok && Array.isArray(data.trends)) {
                setTrends(data.trends);
            }
        } catch (err) {
            console.error("Failed to fetch market trends:", err);
        } finally {
            setTrendsLoading(false);
        }
    };

    const handleRunAutoPilotNow = async () => {
        setRunningAutoCron(true);
        try {
            const res = await fetch("/api/cron/auto-blog?force=true", { method: "POST" });
            const data = await res.json();
            if (!res.ok) {
                throw new Error(data.error || "Auto-blog run failed");
            }
            if (data.skipped) {
                toast.info(data.reason || "Skipped");
            } else {
                toast.success(`Auto-Blog published: "${data.blog?.title}" & sent to subscribers!`);
                await fetchBlogs();
            }
        } catch (err: unknown) {
            toast.error(err instanceof Error ? err.message : "Failed to run auto-blog");
        } finally {
            setRunningAutoCron(false);
        }
    };

    const handleToggleAiPanel = () => {
        const next = !showAiPanel;
        setShowAiPanel(next);
        if (next && trends.length === 0) {
            fetchMarketTrends();
        }
    };

    const handleGenerateAiBlog = async (publishNow: boolean) => {
        setAiGenerating(true);
        try {
            const res = await fetch("/api/admin/blogs/ai-generate", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    topic: aiTopic.trim() || undefined,
                    category: aiCategory,
                    status: publishNow ? "published" : "draft",
                }),
            });
            const data = await res.json();
            if (!res.ok) {
                throw new Error(data.error || "Failed to generate AI blog");
            }
            toast.success(
                publishNow
                    ? `Published "${data.blog?.title}" via ${data.provider?.toUpperCase()}!`
                    : `Draft created: "${data.blog?.title}" via ${data.provider?.toUpperCase()}`
            );
            setAiTopic("");
            await fetchBlogs();
        } catch (err: unknown) {
            const message = err instanceof Error ? err.message : "AI generation failed";
            toast.error(message);
        } finally {
            setAiGenerating(false);
        }
    };

    const fetchBlogs = async () => {
        try {
            const params = new URLSearchParams();
            params.set("limit", "100");
            if (statusFilter !== "all") params.set("status", statusFilter);
            if (searchQuery) params.set("search", searchQuery);

            const res = await fetch(`/api/admin/blogs?${params}`);
            const data = await res.json();
            if (res.ok) {
                setBlogs(Array.isArray(data.data) ? data.data : []);
                if (data.stats) setStats(data.stats);
                if (Array.isArray(data.subscribers)) setSubscribers(data.subscribers);
            } else {
                toast.error(data.error || "Failed to load blogs");
            }
        } catch (error) {
            console.error("Failed to fetch blogs:", error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchBlogs();
    }, [statusFilter]);

    const handleSearch = () => {
        setLoading(true);
        fetchBlogs();
    };

    const handleAction = async (id: string, action: string, extra?: any) => {
        setActionLoading(id);
        try {
            const body: any = { action, ...extra };
            const res = await fetch(`/api/admin/blogs/${id}`, {
                method: action === "delete" ? "DELETE" : "PUT",
                headers: { "Content-Type": "application/json" },
                body: action === "delete" ? undefined : JSON.stringify(body),
            });
            if (res.ok) {
                if (action === "reject") setRejectingId(null);
                const labelMap: Record<string, string> = {
                    approve: "Blog published live!",
                    publish: "Blog published live!",
                    unpublish: "Blog moved to draft",
                    reject: "Blog rejected",
                    toggleFeatured: "Featured status updated",
                    delete: "Blog deleted permanently",
                };
                toast.success(labelMap[action] || "Action completed");
                fetchBlogs();
            } else {
                const errData = await res.json().catch(() => ({}));
                toast.error(errData.error || "Action failed");
            }
        } catch (error) {
            console.error("Action failed:", error);
        } finally {
            setActionLoading(null);
        }
    };

    return (
        <div className="p-4 sm:p-6 md:p-8 max-w-7xl mx-auto w-full">
            {/* Header */}
            <div className="mb-8 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                <div>
                    <h1 className="text-2xl sm:text-3xl font-bold text-white">Blog Management</h1>
                    <p className="text-gray-400 mt-1">Review, approve, or auto-generate trending SEO &amp; GEO articles</p>
                </div>

                <div className="flex flex-wrap items-center gap-3">
                    <div className="inline-flex items-center gap-2 px-3 py-2 rounded-xl bg-emerald-500/10 border border-emerald-500/25 text-emerald-300 text-xs font-medium">
                        <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                        <span>
                            Auto-Pilot: Every 3 Days
                            {stats.lastAiBlog?.publishedAt
                                ? ` (Last: ${new Date(stats.lastAiBlog.publishedAt).toLocaleDateString("en-IN")})`
                                : ""}
                        </span>
                        <button
                            type="button"
                            onClick={handleRunAutoPilotNow}
                            disabled={runningAutoCron}
                            className="ml-1 px-2 py-0.5 rounded-md bg-emerald-600 hover:bg-emerald-500 text-white text-[11px] font-semibold disabled:opacity-50"
                        >
                            {runningAutoCron ? "Running..." : "Run Now"}
                        </button>
                    </div>
                    <button
                        type="button"
                        onClick={openCreateModal}
                        className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-white/[0.06] hover:bg-white/[0.12] border border-white/15 text-white text-sm font-medium transition-all"
                    >
                        <Plus size={16} />
                        <span>New Blog</span>
                    </button>
                    <button
                        type="button"
                        onClick={handleToggleAiPanel}
                        className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-b from-green-500 to-emerald-600 hover:from-green-400 hover:to-emerald-500 text-white text-sm font-semibold border border-emerald-400/35 shadow-sm transition-all"
                    >
                        <Bot size={17} />
                        <span>{showAiPanel ? "Close AI Studio" : "AI Trend Blog Studio"}</span>
                    </button>
                </div>
            </div>

            {/* AI Trend Blog Studio Panel */}
            {showAiPanel && (
                <div className="mb-8">
                    <div className="bg-[#07130e] border border-emerald-500/30 rounded-2xl p-5 sm:p-6 space-y-5">
                            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-emerald-500/15 pb-4">
                                <div>
                                    <h2 className="text-lg font-bold text-white flex items-center gap-2">
                                        <TrendingUp size={18} className="text-emerald-400" />
                                        <span>AI Market-Trend Blog Generator</span>
                                    </h2>
                                    <p className="text-xs sm:text-sm text-zinc-400 mt-0.5">
                                        Pulls live software engineering &amp; AI trends and writes Webory-branded SEO articles with Key Takeaways &amp; FAQs.
                                    </p>
                                </div>
                                <button
                                    type="button"
                                    onClick={fetchMarketTrends}
                                    disabled={trendsLoading}
                                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/[0.06] hover:bg-white/[0.1] border border-white/10 text-xs text-zinc-200 self-start sm:self-auto"
                                >
                                    <RefreshCw size={13} className={trendsLoading ? "animate-spin" : ""} />
                                    <span>Refresh Live Trends</span>
                                </button>
                            </div>

                            {/* Live Market Trend Chips */}
                            <div>
                                <p className="text-xs font-medium text-emerald-300 mb-2">
                                    Live Market Trends (click any to use as topic, or leave input blank for auto-pick):
                                </p>
                                {trendsLoading ? (
                                    <div className="text-xs text-zinc-400 flex items-center gap-2 py-2">
                                        <Loader2 size={14} className="animate-spin text-emerald-400" /> Fetching live market trends...
                                    </div>
                                ) : (
                                    <div className="flex flex-wrap gap-2">
                                        {trends.slice(0, 6).map((t) => (
                                            <button
                                                key={t.title}
                                                type="button"
                                                onClick={() => setAiTopic(t.title)}
                                                className={`text-left px-3 py-1.5 rounded-lg text-xs border transition-colors ${
                                                    aiTopic === t.title
                                                        ? "bg-emerald-500/20 border-emerald-400 text-white"
                                                        : "bg-black/30 border-white/10 text-zinc-300 hover:border-emerald-500/40"
                                                }`}
                                            >
                                                <span className="text-emerald-400 font-semibold mr-1.5">[{t.source}]</span>
                                                <span className="line-clamp-1 inline">{t.title}</span>
                                            </button>
                                        ))}
                                    </div>
                                )}
                            </div>

                            {/* Custom Topic & Controls */}
                            <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
                                <div className="md:col-span-6">
                                    <input
                                        type="text"
                                        placeholder="Optional: Enter custom topic or leave blank for auto-trend..."
                                        value={aiTopic}
                                        onChange={(e) => setAiTopic(e.target.value)}
                                        className="w-full h-11 px-4 bg-black/40 border border-white/15 rounded-xl text-sm text-white placeholder-zinc-500 focus:outline-none focus:border-emerald-500"
                                    />
                                </div>
                                <div className="md:col-span-2">
                                    <select
                                        value={aiCategory}
                                        onChange={(e) => setAiCategory(e.target.value)}
                                        aria-label="Blog category"
                                        className="w-full h-11 px-3 bg-[#0a0e13] border border-white/15 rounded-xl text-sm text-white focus:outline-none focus:border-emerald-500"
                                    >
                                        <option value="auto">Auto Category</option>
                                        <option value="AI">AI</option>
                                        <option value="Development">Development</option>
                                        <option value="Career">Career</option>
                                        <option value="Backend">Backend</option>
                                        <option value="Frontend">Frontend</option>
                                        <option value="DevOps">DevOps</option>
                                        <option value="Technology">Technology</option>
                                    </select>
                                </div>
                                <div className="md:col-span-4 flex gap-2">
                                    <button
                                        type="button"
                                        disabled={aiGenerating}
                                        onClick={() => handleGenerateAiBlog(false)}
                                        className="flex-1 h-11 px-3 rounded-xl bg-white/[0.08] hover:bg-white/[0.14] border border-white/15 text-white text-xs sm:text-sm font-medium disabled:opacity-50 flex items-center justify-center gap-1.5"
                                    >
                                        {aiGenerating ? <Loader2 size={15} className="animate-spin" /> : null}
                                        <span>Save Draft</span>
                                    </button>
                                    <button
                                        type="button"
                                        disabled={aiGenerating}
                                        onClick={() => handleGenerateAiBlog(true)}
                                        className="flex-1 h-11 px-3 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs sm:text-sm font-semibold disabled:opacity-50 flex items-center justify-center gap-1.5"
                                    >
                                        {aiGenerating ? <Loader2 size={15} className="animate-spin" /> : <Check size={15} />}
                                        <span>Generate &amp; Publish</span>
                                    </button>
                                </div>
                            </div>
                        </div>
                </div>
            )}

            {/* Stats */}
            <div className="grid grid-cols-2 sm:grid-cols-4 xl:grid-cols-7 gap-4 mb-8">
                {[
                    { label: "Total Blogs", value: stats.totalBlogs, icon: FileText },
                    { label: "Pending Review", value: stats.pendingCount, icon: Clock },
                    { label: "Published", value: stats.publishedCount, icon: Check },
                    { label: "Drafts", value: stats.draftCount, icon: FileText },
                    { label: "Total Views", value: (stats.totalViews ?? 0).toLocaleString("en-IN"), icon: Eye },
                    { label: "Total Likes", value: (stats.totalLikes ?? 0).toLocaleString("en-IN"), icon: Heart },
                ].map((stat) => (
                    <div
                        key={stat.label}
                        className="bg-white/5 border border-white/10 rounded-xl p-5"
                    >
                        <div className="flex items-center justify-between">
                            <p className="text-gray-400 text-xs sm:text-sm">{stat.label}</p>
                            <stat.icon
                                size={17}
                                className={
                                    stat.label === "Total Likes" || stat.label === "Total Views"
                                        ? "text-emerald-400"
                                        : "text-gray-500"
                                }
                            />
                        </div>
                        <p className="text-2xl sm:text-3xl font-bold text-white mt-2">{stat.value}</p>
                    </div>
                ))}
                <button
                    type="button"
                    onClick={() => setShowSubscribersModal(true)}
                    className="bg-emerald-500/10 hover:bg-emerald-500/15 border border-emerald-500/30 rounded-xl p-5 text-left transition-all"
                >
                    <div className="flex items-center justify-between">
                        <p className="text-emerald-300 text-xs sm:text-sm font-medium">Subscribers</p>
                        <Users size={17} className="text-emerald-400" />
                    </div>
                    <p className="text-2xl sm:text-3xl font-bold text-white mt-2">{stats.subscribersCount ?? 0}</p>
                    <p className="text-[11px] text-emerald-300/80 mt-1">View list →</p>
                </button>
            </div>

            {/* Filters */}
            <div className="flex flex-col md:flex-row gap-4 mb-6">
                <div className="relative flex-1">
                    <Search size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                    <input
                        type="text"
                        placeholder="Search blogs by title..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        onKeyDown={(e) => e.key === "Enter" && handleSearch()}
                        className="w-full pl-10 pr-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white placeholder-gray-500 focus:outline-none focus:border-blue-500"
                    />
                </div>
                <div className="flex items-center gap-2 flex-wrap">
                    {["all", "pending", "published", "draft", "rejected"].map((s) => (
                        <button
                            key={s}
                            onClick={() => { setStatusFilter(s); setLoading(true); }}
                            className={`px-4 py-2.5 rounded-xl text-sm font-medium transition-all ${
                                statusFilter === s
                                    ? "bg-blue-600 text-white"
                                    : "bg-white/5 text-gray-400 hover:bg-white/10"
                            }`}
                        >
                            {s.charAt(0).toUpperCase() + s.slice(1)}
                            {s === "pending" && stats.pendingCount > 0 && (
                                <span className="ml-1.5 px-1.5 py-0.5 bg-yellow-500/30 text-yellow-300 rounded text-xs">
                                    {stats.pendingCount}
                                </span>
                            )}
                        </button>
                    ))}
                </div>
            </div>

            {/* Blog List */}
            {loading ? (
                <div className="space-y-4">
                    {[1, 2, 3].map((i) => (
                        <div key={i} className="bg-white/5 border border-white/10 rounded-xl p-6 animate-pulse">
                            <div className="flex gap-4">
                                <div className="w-24 h-20 bg-white/10 rounded-lg" />
                                <div className="flex-1">
                                    <div className="h-4 bg-white/10 rounded w-3/4 mb-3" />
                                    <div className="h-3 bg-white/10 rounded w-full mb-2" />
                                    <div className="h-3 bg-white/10 rounded w-1/2" />
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            ) : blogs.length === 0 ? (
                <div className="text-center py-20">
                    <FileText size={48} className="text-gray-600 mx-auto mb-4" />
                    <h3 className="text-xl font-semibold text-white mb-2">No blogs found</h3>
                    <p className="text-gray-400">No blogs match the current filters.</p>
                </div>
            ) : (
                <div className="space-y-4">
                        {blogs.map((blog) => {
                            const statusInfo = statusConfig[blog.status] || statusConfig.draft;
                            return (
                                <div
                                    key={blog._id}
                                    className="bg-white/5 border border-white/10 rounded-xl p-5 hover:border-white/20 transition-all"
                                >
                                    <div className="flex flex-col md:flex-row gap-4">
                                        {/* Thumbnail */}
                                        <div className="w-full md:w-32 h-24 rounded-lg overflow-hidden flex-shrink-0">
                                            {blog.coverImage ? (
                                                <img src={blog.coverImage} alt={blog.title} className="w-full h-full object-cover" />
                                            ) : (
                                                <div className="w-full h-full bg-gradient-to-br from-blue-500/20 to-purple-500/20 flex items-center justify-center">
                                                    <FileText size={24} className="text-white/20" />
                                                </div>
                                            )}
                                        </div>

                                        {/* Info */}
                                            <div 
                                                className="flex-1 min-w-0 cursor-pointer"
                                                onClick={() => setSelectedBlog(blog)}
                                            >
                                                <div className="flex items-start justify-between gap-4 mb-2">
                                                    <div className="flex items-center gap-2 flex-wrap">
                                                        <span className={`px-2.5 py-1 rounded-full text-xs font-medium ${statusInfo.bg} ${statusInfo.color}`}>
                                                            {statusInfo.label}
                                                        </span>
                                                        {blog.isFeatured && (
                                                            <span className="px-2.5 py-1 rounded-full text-xs font-medium bg-amber-500/20 text-amber-300">
                                                                ⭐ Featured
                                                            </span>
                                                        )}
                                                        {blog.isAiGenerated && (
                                                            <span className="px-2.5 py-1 rounded-full text-xs font-medium bg-emerald-500/15 text-emerald-300 border border-emerald-500/25">
                                                                🤖 AI Trend
                                                            </span>
                                                        )}
                                                        <span className="text-xs text-gray-500">{blog.category}</span>
                                                        <span className="text-[11px] font-mono text-gray-500 hidden sm:inline">/blog/{blog.slug}</span>
                                                    </div>
                                                </div>

                                                <h3 className="text-lg font-bold text-white mb-1 truncate group-hover:text-blue-400 transition-colors">{blog.title}</h3>
                                                <p className="text-gray-400 text-sm mb-3 line-clamp-1">{blog.excerpt}</p>

                                                {/* Author & Meta */}
                                                <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-gray-500">
                                                    <span className="flex items-center gap-1">
                                                        <Maximize size={12} className="text-blue-400" /> View Full Blog
                                                    </span>
                                                    <span>•</span>
                                                    <span className="flex items-center gap-1 text-emerald-400 font-medium">
                                                        <Eye size={12} /> {(blog.viewsCount ?? 0).toLocaleString("en-IN")} Views
                                                    </span>
                                                    <span>•</span>
                                                    <span className="flex items-center gap-1 text-emerald-400 font-medium">
                                                        <Heart size={12} className="fill-emerald-400/80" /> {blog.likesCount ?? 0} Likes
                                                    </span>
                                                    <span>•</span>
                                                    <span className="flex items-center gap-1">
                                                        {blog.author?.firstName} {blog.author?.lastName}
                                                    </span>
                                                    <span>•</span>
                                                    <span>
                                                        {new Date(blog.publishedAt || blog.createdAt).toLocaleDateString("en-IN", {
                                                            timeZone: "Asia/Kolkata",
                                                            day: "numeric",
                                                            month: "short",
                                                            year: "numeric",
                                                        })}
                                                    </span>
                                                </div>
                                            </div>

                                        {/* Actions */}
                                        <div className="flex flex-wrap md:justify-end items-center gap-2 flex-shrink-0">
                                            <button
                                                type="button"
                                                onClick={() => openEditModal(blog)}
                                                disabled={actionLoading === blog._id}
                                                className="flex items-center gap-1.5 px-3 py-2 bg-white/[0.06] text-gray-200 border border-white/10 rounded-lg text-xs font-medium hover:bg-white/[0.12] transition-all disabled:opacity-50"
                                            >
                                                <Pencil size={13} /> Edit
                                            </button>
                                            {blog.status === "pending" && (
                                                <>
                                                    <button
                                                        onClick={() => handleAction(blog._id, "approve")}
                                                        disabled={actionLoading === blog._id}
                                                        className="flex items-center gap-1.5 px-3 py-2 bg-green-500/10 text-green-400 rounded-lg text-xs font-medium hover:bg-green-500/20 transition-all disabled:opacity-50"
                                                    >
                                                        <Check size={14} /> Approve
                                                    </button>
                                                    <button
                                                        onClick={() => setRejectingId(blog._id)}
                                                        disabled={actionLoading === blog._id}
                                                        className="flex items-center gap-1.5 px-3 py-2 bg-red-500/10 text-red-400 rounded-lg text-xs font-medium hover:bg-red-500/20 transition-all disabled:opacity-50"
                                                    >
                                                        <X size={14} /> Reject
                                                    </button>
                                                </>
                                            )}
                                            {(blog.status === "draft" || blog.status === "rejected") && (
                                                <button
                                                    onClick={() => handleAction(blog._id, "publish")}
                                                    disabled={actionLoading === blog._id}
                                                    className="flex items-center gap-1.5 px-3 py-2 bg-emerald-500/15 text-emerald-300 border border-emerald-500/25 rounded-lg text-xs font-medium hover:bg-emerald-500/25 transition-all disabled:opacity-50"
                                                >
                                                    <Check size={14} /> Publish
                                                </button>
                                            )}
                                            {blog.status === "published" && (
                                                <>
                                                    <a
                                                        href={`/blog/${blog.slug}`}
                                                        target="_blank"
                                                        rel="noopener noreferrer"
                                                        className="flex items-center gap-1.5 px-3 py-2 bg-blue-500/10 text-blue-400 rounded-lg text-xs font-medium hover:bg-blue-500/20 transition-all"
                                                    >
                                                        <ExternalLink size={13} /> View Live
                                                    </a>
                                                    <button
                                                        onClick={() => handleAction(blog._id, "toggleFeatured")}
                                                        disabled={actionLoading === blog._id}
                                                        className={`flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium transition-all disabled:opacity-50 ${
                                                            blog.isFeatured
                                                                ? "bg-amber-500/20 text-amber-300 hover:bg-amber-500/30"
                                                                : "bg-white/5 text-gray-400 hover:bg-white/10"
                                                        }`}
                                                    >
                                                        <Star size={14} /> {blog.isFeatured ? "Unfeature" : "Feature"}
                                                    </button>
                                                    <button
                                                        onClick={() => {
                                                            if (confirm("Unpublish this blog? It will move to Drafts and disappear from /blog.")) handleAction(blog._id, "unpublish");
                                                        }}
                                                        disabled={actionLoading === blog._id}
                                                        className="flex items-center gap-1.5 px-3 py-2 bg-orange-500/10 text-orange-400 rounded-lg text-xs font-medium hover:bg-orange-500/20 transition-all disabled:opacity-50"
                                                    >
                                                        <EyeOff size={14} /> Unpublish
                                                    </button>
                                                </>
                                            )}
                                            <button
                                                onClick={() => {
                                                    if (confirm("Delete this blog permanently?")) handleAction(blog._id, "delete");
                                                }}
                                                disabled={actionLoading === blog._id}
                                                className="flex items-center gap-1.5 px-3 py-2 bg-red-500/10 text-red-400 rounded-lg text-xs font-medium hover:bg-red-500/20 transition-all disabled:opacity-50"
                                            >
                                                <Trash2 size={14} /> Delete
                                            </button>
                                        </div>
                                    </div>

                                    {/* Reject Dialog */}
                                    {rejectingId === blog._id && (
                                        <div className="mt-4 pt-4 border-t border-white/10">
                                            <div className="flex items-start gap-3">
                                                <AlertCircle size={18} className="text-red-400 mt-1 flex-shrink-0" />
                                                <div className="flex-1">
                                                    <p className="text-sm text-gray-300 mb-2">Rejection reason (will be shown to author):</p>
                                                    <textarea
                                                        value={rejectReason}
                                                        onChange={(e) => setRejectReason(e.target.value)}
                                                        placeholder="Enter rejection reason..."
                                                        rows={2}
                                                        className="w-full px-3 py-2 bg-white/5 border border-white/10 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:border-red-500 text-sm resize-none"
                                                    />
                                                    <div className="flex gap-2 mt-2">
                                                        <button
                                                            onClick={() => handleAction(blog._id, "reject", { reason: rejectReason })}
                                                            className="px-4 py-2 bg-red-600 text-white rounded-lg text-sm font-medium hover:bg-red-700 transition-all"
                                                        >
                                                            Confirm Reject
                                                        </button>
                                                        <button
                                                            onClick={() => { setRejectingId(null); setRejectReason(""); }}
                                                            className="px-4 py-2 bg-white/10 text-gray-300 rounded-lg text-sm font-medium hover:bg-white/20 transition-all"
                                                        >
                                                            Cancel
                                                        </button>
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                    )}
                                </div >
                            );
                        })}
                </div>
            )}

            {/* Blog Quick-View Modal */}
            <AnimatePresence>
                {selectedBlog && (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="fixed inset-0 z-[100] flex items-center justify-center p-4 md:p-10 bg-black/80 backdrop-blur-sm"
                        onClick={() => setSelectedBlog(null)}
                    >
                        <motion.div
                            initial={{ scale: 0.9, opacity: 0, y: 20 }}
                            animate={{ scale: 1, opacity: 1, y: 0 }}
                            exit={{ scale: 0.9, opacity: 0, y: 20 }}
                            className="bg-slate-900 border border-white/10 w-full max-w-5xl max-h-[90vh] rounded-3xl overflow-hidden shadow-2xl flex flex-col"
                            onClick={(e) => e.stopPropagation()}
                        >
                            {/* Modal Header */}
                            <div className="relative h-48 md:h-64 shrink-0">
                                {selectedBlog.coverImage ? (
                                    <img 
                                        src={selectedBlog.coverImage} 
                                        alt={selectedBlog.title} 
                                        className="w-full h-full object-cover"
                                    />
                                ) : (
                                    <div className="w-full h-full bg-gradient-to-r from-blue-600/30 to-purple-600/30 flex items-center justify-center">
                                        <FileText size={64} className="text-white/10" />
                                    </div>
                                )}
                                <div className="absolute inset-0 bg-gradient-to-t from-slate-900 via-slate-900/40 to-transparent" />
                                
                                {/* Close Button */}
                                <button
                                    onClick={() => setSelectedBlog(null)}
                                    className="absolute top-4 right-4 p-2 bg-black/50 hover:bg-black/80 text-white rounded-full transition-all backdrop-blur-md border border-white/10"
                                >
                                    <X size={20} />
                                </button>

                                <div className="absolute bottom-6 left-6 right-6">
                                    <div className="flex items-center gap-2 mb-3">
                                        <span className={`px-2.5 py-1 rounded-full text-xs font-bold uppercase tracking-wider ${statusConfig[selectedBlog.status].bg} ${statusConfig[selectedBlog.status].color}`}>
                                            {statusConfig[selectedBlog.status].label}
                                        </span>
                                        <span className="px-2.5 py-1 rounded-full bg-white/10 text-white/70 text-[10px] font-bold uppercase tracking-widest border border-white/5">
                                            {selectedBlog.category}
                                        </span>
                                    </div>
                                    <h2 className="text-2xl md:text-4xl font-black text-white leading-tight">
                                        {selectedBlog.title}
                                    </h2>
                                </div>
                            </div>

                            {/* Modal Content */}
                            <div className="flex-1 overflow-y-auto p-6 md:p-10 custom-scrollbar bg-slate-900">
                                {/* Author info row */}
                                <div className="flex items-center justify-between mb-8 pb-8 border-b border-white/5">
                                    <div className="flex items-center gap-3">
                                        <div className="w-10 h-10 rounded-full bg-blue-500/20 flex items-center justify-center border border-blue-500/30">
                                            <span className="text-blue-400 font-bold uppercase">{selectedBlog.author?.firstName?.[0]}</span>
                                        </div>
                                        <div>
                                            <p className="text-white font-bold">{selectedBlog.author?.firstName} {selectedBlog.author?.lastName}</p>
                                            <p className="text-gray-500 text-xs">{selectedBlog.author?.email}</p>
                                        </div>
                                    </div>
                                    <div className="text-right text-gray-500 text-xs font-medium">
                                        <p>Created on {new Date(selectedBlog.createdAt).toLocaleDateString()}</p>
                                        <p className="mt-1">{selectedBlog.readTime} min read</p>
                                    </div>
                                </div>

                                {/* Main Blog Text */}
                                <div className="prose prose-invert max-w-none">
                                    <div 
                                        className="text-gray-300 leading-relaxed text-base md:text-lg space-y-4"
                                        dangerouslySetInnerHTML={{ __html: selectedBlog.content }}
                                    />
                                </div>

                                {/* Tags */}
                                {selectedBlog.tags?.length > 0 && (
                                    <div className="mt-12 pt-8 border-t border-white/5">
                                        <p className="text-xs font-black text-gray-500 uppercase tracking-widest mb-4">Tags</p>
                                        <div className="flex flex-wrap gap-2">
                                            {selectedBlog.tags?.map(tag => (
                                                <span key={tag} className="px-3 py-1 bg-white/5 text-gray-400 rounded-lg text-xs border border-white/5 italic">
                                                    #{tag}
                                                </span>
                                            ))}
                                        </div>
                                    </div>
                                )}
                            </div>

                            {/* Modal Footer (Actions) */}
                            <div className="p-6 bg-black/40 border-t border-white/10 flex flex-wrap items-center justify-between gap-3 shrink-0">
                                <div className="flex flex-wrap gap-3">
                                    <button
                                        onClick={() => openEditModal(selectedBlog)}
                                        className="px-5 py-2.5 bg-white/10 hover:bg-white/15 text-white rounded-xl font-bold text-sm transition-all flex items-center gap-2"
                                    >
                                        <Pencil size={14} /> Edit Blog
                                    </button>
                                    {selectedBlog.status === 'pending' && (
                                        <>
                                            <button
                                                onClick={() => { handleAction(selectedBlog._id, "approve"); setSelectedBlog(null); }}
                                                className="px-6 py-2.5 bg-green-600 hover:bg-green-700 text-white rounded-xl font-bold text-sm transition-all shadow-lg shadow-green-600/20"
                                            >
                                                Approve Post
                                            </button>
                                            <button
                                                onClick={() => { setRejectingId(selectedBlog._id); setSelectedBlog(null); }}
                                                className="px-6 py-2.5 bg-red-600/10 hover:bg-red-600/20 text-red-400 border border-red-500/30 rounded-xl font-bold text-sm transition-all"
                                            >
                                                Reject
                                            </button>
                                        </>
                                    )}
                                    {(selectedBlog.status === 'draft' || selectedBlog.status === 'rejected') && (
                                        <button
                                            onClick={() => { handleAction(selectedBlog._id, "publish"); setSelectedBlog(null); }}
                                            className="px-6 py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl font-bold text-sm transition-all"
                                        >
                                            Publish Live
                                        </button>
                                    )}
                                    {selectedBlog.status === 'published' && (
                                         <button
                                            onClick={() => { handleAction(selectedBlog._id, "unpublish"); setSelectedBlog(null); }}
                                            className="px-6 py-2.5 bg-orange-600/10 hover:bg-orange-600/20 text-orange-400 border border-orange-500/30 rounded-xl font-bold text-sm transition-all"
                                        >
                                            Unpublish Post
                                        </button>
                                    )}
                                </div>
                                <button
                                    onClick={() => setSelectedBlog(null)}
                                    className="px-6 py-2.5 bg-white/5 hover:bg-white/10 text-gray-300 rounded-xl font-bold text-sm transition-all"
                                >
                                    Close Preview
                                </button>
                            </div>
                        </motion.div>
                    </motion.div>
                )}
            </AnimatePresence>

            {/* Create / Edit Blog Modal */}
            <AnimatePresence>
                {(isCreateMode || editingBlog) && (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="fixed inset-0 z-[110] flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm"
                        onClick={closeFormModal}
                    >
                        <motion.div
                            initial={{ scale: 0.95, opacity: 0, y: 12 }}
                            animate={{ scale: 1, opacity: 1, y: 0 }}
                            exit={{ scale: 0.95, opacity: 0, y: 12 }}
                            className="bg-slate-900 border border-white/15 w-full max-w-3xl max-h-[90vh] rounded-2xl overflow-hidden shadow-2xl flex flex-col"
                            onClick={(e) => e.stopPropagation()}
                        >
                            <div className="px-6 py-4 border-b border-white/10 flex items-center justify-between bg-black/30">
                                <h2 className="text-lg sm:text-xl font-bold text-white">
                                    {isCreateMode ? "Create New Blog Post" : "Edit Blog Post"}
                                </h2>
                                <button
                                    type="button"
                                    onClick={closeFormModal}
                                    className="p-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-gray-400 hover:text-white"
                                >
                                    <X size={18} />
                                </button>
                            </div>

                            <form onSubmit={handleSaveBlogForm} className="flex-1 overflow-y-auto p-6 space-y-4">
                                <div>
                                    <label className="text-xs font-medium text-gray-300 block mb-1.5">Title *</label>
                                    <input
                                        type="text"
                                        required
                                        value={formState.title}
                                        onChange={(e) => setFormState({ ...formState, title: e.target.value })}
                                        className="w-full h-11 px-3.5 bg-black/40 border border-white/15 rounded-xl text-sm text-white focus:outline-none focus:border-emerald-500"
                                        placeholder="Enter SEO blog title"
                                    />
                                </div>

                                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                                    <div>
                                        <label className="text-xs font-medium text-gray-300 block mb-1.5">Author Display Name</label>
                                        <input
                                            type="text"
                                            value={formState.authorDisplayName}
                                            onChange={(e) => setFormState({ ...formState, authorDisplayName: e.target.value })}
                                            className="w-full h-11 px-3.5 bg-black/40 border border-white/15 rounded-xl text-sm text-white focus:outline-none focus:border-emerald-500"
                                            placeholder="Mohit Sinha / Webory Skills"
                                        />
                                    </div>
                                    <div>
                                        <label className="text-xs font-medium text-gray-300 block mb-1.5">Category</label>
                                        <select
                                            value={formState.category}
                                            onChange={(e) => setFormState({ ...formState, category: e.target.value })}
                                            className="w-full h-11 px-3 bg-[#0a0e13] border border-white/15 rounded-xl text-sm text-white focus:outline-none focus:border-emerald-500"
                                        >
                                            {["Technology", "Development", "Career", "Design", "AI", "Backend", "Frontend", "DevOps", "Mobile", "Other"].map((c) => (
                                                <option key={c} value={c}>{c}</option>
                                            ))}
                                        </select>
                                    </div>
                                    <div>
                                        <label className="text-xs font-medium text-gray-300 block mb-1.5">Status</label>
                                        <select
                                            value={formState.status}
                                            onChange={(e) => setFormState({ ...formState, status: e.target.value as any })}
                                            className="w-full h-11 px-3 bg-[#0a0e13] border border-white/15 rounded-xl text-sm text-white focus:outline-none focus:border-emerald-500"
                                        >
                                            <option value="published">Published (Live)</option>
                                            <option value="draft">Draft (Hidden)</option>
                                            <option value="pending">Pending Review</option>
                                            <option value="rejected">Rejected</option>
                                        </select>
                                    </div>
                                    <div>
                                        <label className="text-xs font-medium text-gray-300 block mb-1.5">Publish Date</label>
                                        <input
                                            type="date"
                                            value={formState.publishDate}
                                            onChange={(e) => setFormState({ ...formState, publishDate: e.target.value })}
                                            className="w-full h-11 px-3 bg-black/40 border border-white/15 rounded-xl text-sm text-white focus:outline-none focus:border-emerald-500"
                                        />
                                    </div>
                                </div>

                                <div>
                                    <label className="text-xs font-medium text-gray-300 block mb-1.5">Excerpt / Meta Description * (max 295 chars)</label>
                                    <textarea
                                        required
                                        rows={2}
                                        maxLength={295}
                                        value={formState.excerpt}
                                        onChange={(e) => setFormState({ ...formState, excerpt: e.target.value })}
                                        className="w-full p-3 bg-black/40 border border-white/15 rounded-xl text-sm text-white focus:outline-none focus:border-emerald-500 resize-none"
                                        placeholder="Short summary for Google Search & blog cards"
                                    />
                                </div>

                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                    <div>
                                        <label className="text-xs font-medium text-gray-300 block mb-1.5">Tags (comma separated)</label>
                                        <input
                                            type="text"
                                            value={formState.tagsText}
                                            onChange={(e) => setFormState({ ...formState, tagsText: e.target.value })}
                                            className="w-full h-11 px-3.5 bg-black/40 border border-white/15 rounded-xl text-sm text-white focus:outline-none focus:border-emerald-500"
                                            placeholder="MERN, Next.js, Webory Skills"
                                        />
                                    </div>
                                    <div>
                                        <label className="text-xs font-medium text-gray-300 block mb-1.5">Cover Image URL (optional)</label>
                                        <input
                                            type="text"
                                            value={formState.coverImage}
                                            onChange={(e) => setFormState({ ...formState, coverImage: e.target.value })}
                                            className="w-full h-11 px-3.5 bg-black/40 border border-white/15 rounded-xl text-sm text-white focus:outline-none focus:border-emerald-500"
                                            placeholder="https://..."
                                        />
                                    </div>
                                </div>

                                <div>
                                    <label className="text-xs font-medium text-gray-300 block mb-1.5">Key Takeaways (one bullet per line)</label>
                                    <textarea
                                        rows={3}
                                        value={formState.keyTakeawaysText}
                                        onChange={(e) => setFormState({ ...formState, keyTakeawaysText: e.target.value })}
                                        className="w-full p-3 bg-black/40 border border-white/15 rounded-xl text-sm text-white focus:outline-none focus:border-emerald-500"
                                        placeholder="Key point 1&#10;Key point 2"
                                    />
                                </div>

                                <div>
                                    <label className="text-xs font-medium text-gray-300 block mb-1.5">Article HTML Content *</label>
                                    <textarea
                                        required
                                        rows={9}
                                        value={formState.content}
                                        onChange={(e) => setFormState({ ...formState, content: e.target.value })}
                                        className="w-full p-3 bg-black/40 border border-white/15 rounded-xl text-xs sm:text-sm font-mono text-white focus:outline-none focus:border-emerald-500"
                                    />
                                </div>

                                <div className="pt-3 border-t border-white/10 flex justify-end gap-3">
                                    <button
                                        type="button"
                                        onClick={closeFormModal}
                                        className="px-4 py-2.5 rounded-xl bg-white/5 hover:bg-white/10 text-gray-300 text-sm font-medium"
                                    >
                                        Cancel
                                    </button>
                                    <button
                                        type="submit"
                                        disabled={editSaving}
                                        className="px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-sm font-semibold disabled:opacity-50 flex items-center gap-2"
                                    >
                                        {editSaving && <Loader2 size={15} className="animate-spin" />}
                                        <span>{isCreateMode ? "Create Blog" : "Save Changes"}</span>
                                    </button>
                                </div>
                            </form>
                                </motion.div>
                    </motion.div>
                )}
            </AnimatePresence>

            {/* Subscribers Modal */}
            <AnimatePresence>
                {showSubscribersModal && (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        onClick={() => setShowSubscribersModal(false)}
                        className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4"
                    >
                        <motion.div
                            initial={{ scale: 0.96, opacity: 0 }}
                            animate={{ scale: 1, opacity: 1 }}
                            exit={{ scale: 0.96, opacity: 0 }}
                            onClick={(e) => e.stopPropagation()}
                            className="bg-[#0b0e14] border border-white/15 rounded-2xl w-full max-w-2xl max-h-[82vh] flex flex-col overflow-hidden"
                        >
                            <div className="px-6 py-4 border-b border-white/10 flex items-center justify-between">
                                <div className="flex items-center gap-2.5">
                                    <Users size={18} className="text-emerald-400" />
                                    <h3 className="text-lg font-bold text-white">
                                        Blog Subscribers ({stats.subscribersCount ?? subscribers.length})
                                    </h3>
                                </div>
                                <button
                                    type="button"
                                    onClick={() => setShowSubscribersModal(false)}
                                    className="p-1.5 rounded-lg text-gray-400 hover:text-white hover:bg-white/10"
                                >
                                    <X size={18} />
                                </button>
                            </div>

                            <div className="p-6 overflow-y-auto space-y-3">
                                {subscribers.length === 0 ? (
                                    <div className="text-center py-10 text-gray-400 text-sm">
                                        No blog subscribers yet. Visitors can subscribe directly from /blog or any blog post.
                                    </div>
                                ) : (
                                    subscribers.map((sub) => (
                                        <div
                                            key={sub._id}
                                            className="flex flex-wrap items-center justify-between gap-2 p-3.5 rounded-xl bg-white/[0.04] border border-white/[0.08]"
                                        >
                                            <div className="flex items-center gap-3 min-w-0">
                                                <div className="w-8 h-8 rounded-full bg-emerald-500/15 border border-emerald-500/30 flex items-center justify-center text-emerald-400 shrink-0">
                                                    <Mail size={14} />
                                                </div>
                                                <div className="min-w-0">
                                                    <p className="text-sm font-medium text-white truncate">
                                                        {sub.name || "Webory Reader"}
                                                    </p>
                                                    <p className="text-xs text-gray-400 truncate">{sub.email}</p>
                                                </div>
                                            </div>
                                            <div className="text-right text-[11px] text-gray-500 shrink-0">
                                                <p className="capitalize">{(sub.source || "blog_page").replace("_", " ")}</p>
                                                <p>
                                                    {new Date(sub.createdAt).toLocaleDateString("en-IN", {
                                                        day: "numeric",
                                                        month: "short",
                                                        year: "numeric",
                                                    })}
                                                </p>
                                            </div>
                                        </div>
                                    ))
                                )}
                            </div>
                        </motion.div>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
}
