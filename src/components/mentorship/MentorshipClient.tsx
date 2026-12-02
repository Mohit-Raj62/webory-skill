"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { Navbar } from "@/components/ui/navbar";
import { Footer } from "@/components/ui/footer";
import { Button } from "@/components/ui/button";
import {
    UserCheck,
    Rocket,
    Shield,
    Check,
    Minus,
    Mic,
    Video,
    Calendar,
    Code2,
    Users,
    ArrowRight,
    Zap,
    Trophy,
    Target,
    Terminal,
    Clock,
    Layers,
    Cpu,
    Database,
    ChevronDown,
    HelpCircle,
} from "lucide-react";
import { toast } from "sonner";
import { MentorshipPaymentModal } from "@/components/mentorship/mentorship-payment-modal";
import { MENTORSHIP_PLANS, MENTORSHIP_FAQS } from "@/lib/data/mentorship";
import { motion } from "framer-motion";

const DOMAINS = [
    {
        title: "Full-Stack Web (MERN & Next.js)",
        desc: "React, Next.js App Router, TypeScript, REST APIs, MongoDB schema design, and cloud deployment.",
        icon: Layers,
        accent: "text-blue-400 bg-blue-500/10 border-blue-500/20",
    },
    {
        title: "Backend & System Design",
        desc: "API performance, Redis caching, database indexing, auth architecture, and scalable service patterns.",
        icon: Database,
        accent: "text-emerald-400 bg-emerald-500/10 border-emerald-500/20",
    },
    {
        title: "DSA & Technical Interviews",
        desc: "Pattern-based problem solving, complexity optimization, dry-run clarity, and timed mock rounds.",
        icon: Code2,
        accent: "text-amber-400 bg-amber-500/10 border-amber-500/20",
    },
    {
        title: "AI Engineering & DevOps",
        desc: "LLM workflows, Docker containers, CI/CD pipelines, Linux fundamentals, and production debugging.",
        icon: Cpu,
        accent: "text-cyan-400 bg-cyan-500/10 border-cyan-500/20",
    },
];

const SESSION_TIMELINE = [
    {
        time: "00 – 10 min",
        title: "Progress & Blocker Audit",
        detail: "Review your weekly commits, study milestones, and pinpoint exactly where you got stuck.",
    },
    {
        time: "10 – 35 min",
        title: "Live Code Review / Mock Round",
        detail: "Hands-on refactoring of your GitHub PR, system architecture whiteboard, or timed interview simulation.",
    },
    {
        time: "35 – 45 min",
        title: "Action Plan & Next Deliverables",
        detail: "Leave with a concrete 7-day build checklist, curated problem set, and clear targets for next week.",
    },
];

const STEPS = [
    {
        num: "01",
        title: "Match With Your Mentor",
        desc: "Share your current stack and target role. We pair you with an engineer who builds in that domain daily.",
        icon: Users,
        accent: "text-blue-400 bg-blue-500/10 border-blue-500/20",
    },
    {
        num: "02",
        title: "Get a Clear Roadmap",
        desc: "Skip random tutorials. Receive a week-by-week plan covering projects, core CS, and interview prep.",
        icon: Target,
        accent: "text-emerald-400 bg-emerald-500/10 border-emerald-500/20",
    },
    {
        num: "03",
        title: "Build, Review & Ship",
        desc: "Meet 1:1 each week, get real PR feedback on your code, and walk into interviews with confidence.",
        icon: Zap,
        accent: "text-amber-400 bg-amber-500/10 border-amber-500/20",
    },
];

const COMPARISON_ROWS: { label: string; standard: string | boolean; pro: string | boolean; elite: string | boolean }[] = [
    { label: "1:1 Live Video Sessions (45 min)", standard: "1 / month", pro: "4 / month", elite: "Weekly + Check-ins" },
    { label: "Personalized Skill Roadmap", standard: true, pro: true, elite: true },
    { label: "GitHub & PR Code Reviews", standard: "Monthly", pro: "Weekly", elite: "Unlimited PRs" },
    { label: "Resume, LinkedIn & Portfolio Audit", standard: false, pro: true, elite: true },
    { label: "Mock Technical & DSA Interviews", standard: false, pro: "2 / month", elite: "Unlimited" },
    { label: "System Design & Production Coaching", standard: false, pro: "Core", elite: "Deep-Dive" },
    { label: "Direct WhatsApp Mentor Support", standard: false, pro: false, elite: true },
];

export function MentorshipClient() {
    const [mentorshipEnabled, setMentorshipEnabled] = useState(true);
    const [selectedPlan, setSelectedPlan] = useState("pro");
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [openFaq, setOpenFaq] = useState<number | null>(0);

    useEffect(() => {
        const fetchSettings = async () => {
            try {
                const res = await fetch("/api/settings");
                if (res.ok) {
                    const data = await res.json();
                    setMentorshipEnabled(data.mentorshipEnabled);
                }
            } catch (error) {
                console.error("Failed to fetch settings", error);
            }
        };
        fetchSettings();
    }, []);

    const handlePlanSelect = (planId: string) => {
        if (!mentorshipEnabled) {
            toast.info("Mentorship is coming soon! Stay tuned.");
            return;
        }
        setSelectedPlan(planId);
        setIsModalOpen(true);
    };

    const scrollToSection = (id: string) => {
        document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });
    };

    const selectedPlanData = MENTORSHIP_PLANS.find((p) => p.id === selectedPlan) || MENTORSHIP_PLANS[1];

    const renderCell = (value: string | boolean, highlight = false) => {
        if (typeof value === "boolean") {
            return value ? (
                <Check className={`w-4 h-4 mx-auto ${highlight ? "text-blue-400" : "text-emerald-400"}`} />
            ) : (
                <Minus className="w-4 h-4 mx-auto text-zinc-600" />
            );
        }
        return (
            <span className={`text-xs sm:text-sm font-medium ${highlight ? "text-white" : "text-zinc-300"}`}>
                {value}
            </span>
        );
    };

    return (
        <main className="min-h-screen bg-[#06080c] text-white selection:bg-blue-500/30 font-sans overflow-x-hidden">
            <Navbar />

            {/* Subtle architectural grid background */}
            <div className="fixed inset-0 z-0 pointer-events-none">
                <div className="absolute inset-0 bg-[linear-gradient(to_right,#ffffff06_1px,transparent_1px),linear-gradient(to_bottom,#ffffff06_1px,transparent_1px)] bg-[size:32px_32px] [mask-image:radial-gradient(ellipse_75%_55%_at_50%_10%,#000_65%,transparent_100%)]" />
                <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[90vw] max-w-[820px] h-[300px] bg-blue-600/[0.07] rounded-full blur-[120px]" />
            </div>

            {/* Hero Section */}
            <header className="relative z-10 pt-24 sm:pt-32 pb-14 sm:pb-20 px-4 sm:px-6 md:px-8 border-b border-white/[0.06]">
                <div className="max-w-7xl mx-auto">
                    <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
                        {/* Left Content */}
                        <div className="lg:col-span-6 text-left">
                            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/[0.04] border border-white/10 text-xs font-medium text-zinc-300 mb-5">
                                <span className={`w-2 h-2 rounded-full ${mentorshipEnabled ? "bg-emerald-500 animate-pulse" : "bg-amber-500"}`} />
                                <span>{mentorshipEnabled ? "1:1 Engineering Mentorship • India" : "Mentorship Program • Coming Soon"}</span>
                            </div>

                            <h1 className="text-3xl sm:text-4xl md:text-5xl xl:text-[52px] font-bold text-white tracking-tight leading-[1.12] mb-5">
                                Learn Directly From{" "}
                                <span className="text-blue-400">Practicing Engineers</span>
                            </h1>

                            <p className="text-zinc-400 text-sm sm:text-base md:text-lg max-w-xl leading-relaxed mb-7">
                                Move beyond passive video tutorials. Work 1:1 with experienced developers through weekly live sessions, real GitHub PR reviews, and structured placement preparation.
                            </p>

                            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 mb-8">
                                <Button
                                    onClick={() => (mentorshipEnabled ? scrollToSection("plans") : toast.info("Mentorship is coming soon! Stay tuned."))}
                                    disabled={!mentorshipEnabled}
                                    className={`group h-12 sm:h-11 px-6 rounded-xl text-sm font-semibold transition-all duration-200 active:scale-[0.98] ${
                                        mentorshipEnabled
                                            ? "bg-gradient-to-b from-blue-500 to-blue-600 hover:from-blue-400 hover:to-blue-500 text-white border border-blue-400/35 shadow-[inset_0_1px_0_rgba(255,255,255,0.28),0_2px_10px_-2px_rgba(37,99,235,0.5)]"
                                            : "bg-zinc-800 text-zinc-400 cursor-not-allowed border border-white/10"
                                    }`}
                                >
                                    <span className="flex items-center justify-center gap-2">
                                        {mentorshipEnabled ? "View Mentorship Plans" : "Coming Soon"}
                                        <ArrowRight size={15} className="group-hover:translate-x-0.5 transition-transform" />
                                    </span>
                                </Button>

                                <Button
                                    variant="ghost"
                                    onClick={() => scrollToSection("how-it-works")}
                                    className="h-12 sm:h-11 px-5 rounded-xl bg-white/[0.04] hover:bg-white/[0.08] text-zinc-200 border border-white/10 text-sm font-medium transition-colors"
                                >
                                    See How It Works
                                </Button>
                            </div>

                            {/* Grounded Key Capabilities */}
                            <div className="grid grid-cols-1 min-[380px]:grid-cols-3 gap-3 sm:gap-4 pt-6 border-t border-white/[0.08] max-w-lg">
                                <div>
                                    <div className="flex items-center gap-1.5 text-white font-semibold text-xs sm:text-sm">
                                        <Video size={14} className="text-blue-400 shrink-0" />
                                        <span>1:1 Calls</span>
                                    </div>
                                    <p className="text-[11px] sm:text-xs text-zinc-500 mt-0.5">45-min live video</p>
                                </div>
                                <div>
                                    <div className="flex items-center gap-1.5 text-white font-semibold text-xs sm:text-sm">
                                        <Code2 size={14} className="text-emerald-400 shrink-0" />
                                        <span>Code Reviews</span>
                                    </div>
                                    <p className="text-[11px] sm:text-xs text-zinc-500 mt-0.5">GitHub PR feedback</p>
                                </div>
                                <div>
                                    <div className="flex items-center gap-1.5 text-white font-semibold text-xs sm:text-sm">
                                        <Target size={14} className="text-amber-400 shrink-0" />
                                        <span>Interview Prep</span>
                                    </div>
                                    <p className="text-[11px] sm:text-xs text-zinc-500 mt-0.5">DSA & System Design</p>
                                </div>
                            </div>
                        </div>

                        {/* Right Session Preview Card */}
                        <div className="lg:col-span-6">
                            <motion.div
                                initial={{ opacity: 0, y: 14 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ duration: 0.5 }}
                                className="bg-[#0b0e14] border border-white/10 rounded-2xl p-4 sm:p-6 shadow-[0_24px_60px_-15px_rgba(0,0,0,0.75)]"
                            >
                                <div className="flex items-center justify-between gap-3 mb-4 pb-3.5 border-b border-white/[0.07]">
                                    <div className="flex items-center gap-1.5">
                                        <span className="w-2.5 h-2.5 rounded-full bg-zinc-700" />
                                        <span className="w-2.5 h-2.5 rounded-full bg-zinc-700" />
                                        <span className="w-2.5 h-2.5 rounded-full bg-zinc-700" />
                                        <span className="ml-2 text-[11px] text-zinc-500 font-mono hidden min-[400px]:inline">
                                            webory-session / code-review
                                        </span>
                                    </div>
                                    <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-[11px] text-emerald-400 font-medium">
                                        <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                                        <span>Live 1:1 Session</span>
                                    </div>
                                </div>

                                <div className="grid grid-cols-1 min-[380px]:grid-cols-2 gap-3 sm:gap-4 mb-4">
                                    <div className="min-h-[112px] sm:min-h-[132px] bg-[#07090d] rounded-xl border border-white/[0.07] p-2.5 sm:p-3 flex flex-col justify-between gap-2">
                                        <div className="flex-1 flex items-center justify-center pt-1">
                                            <div className="w-11 h-11 sm:w-12 sm:h-12 rounded-full bg-blue-600/20 border border-blue-500/40 flex items-center justify-center text-blue-300 font-bold text-sm sm:text-base">
                                                MS
                                            </div>
                                        </div>
                                        <div className="flex items-center justify-between gap-1.5">
                                            <span className="text-[10px] sm:text-[11px] text-zinc-200 font-medium bg-black/60 px-2 py-0.5 rounded-md truncate">
                                                Mentor • Senior SDE
                                            </span>
                                            <span className="p-1 rounded-md bg-black/60 text-emerald-400 shrink-0">
                                                <Mic size={10} />
                                            </span>
                                        </div>
                                    </div>

                                    <div className="min-h-[112px] sm:min-h-[132px] bg-[#07090d] rounded-xl border border-white/[0.07] p-2.5 sm:p-3 flex flex-col justify-between gap-2">
                                        <div className="flex-1 flex items-center justify-center pt-1">
                                            <div className="w-11 h-11 sm:w-12 sm:h-12 rounded-full bg-zinc-800 border border-white/10 flex items-center justify-center text-zinc-200 font-semibold text-xs sm:text-sm">
                                                You
                                            </div>
                                        </div>
                                        <div className="flex items-center justify-start">
                                            <span className="text-[10px] sm:text-[11px] text-zinc-300 font-medium bg-black/60 px-2 py-0.5 rounded-md">
                                                Mentee
                                            </span>
                                        </div>
                                    </div>
                                </div>

                                <div className="space-y-2.5 bg-[#07090d] border border-white/[0.06] rounded-xl p-3.5">
                                    <div className="flex gap-2.5 items-start">
                                        <div className="w-6 h-6 rounded-full bg-blue-600/25 border border-blue-500/30 shrink-0 flex items-center justify-center text-blue-300 text-[10px] font-bold mt-0.5">
                                            M
                                        </div>
                                        <div className="text-xs sm:text-[13px] text-zinc-300 leading-relaxed">
                                            Let&apos;s index the <code className="text-blue-300 bg-blue-500/10 px-1 py-0.5 rounded text-[11px]">studentId</code> query and add Redis caching — latency will drop below 25ms.
                                        </div>
                                    </div>
                                    <div className="flex gap-2.5 items-start pt-2 border-t border-white/[0.05]">
                                        <div className="w-6 h-6 rounded-full bg-zinc-800 border border-white/10 shrink-0 flex items-center justify-center text-zinc-300 text-[10px] font-semibold mt-0.5">
                                            Y
                                        </div>
                                        <div className="text-xs sm:text-[13px] text-zinc-400 leading-relaxed">
                                            Got it! Should we invalidate on write or set a 60s TTL?
                                        </div>
                                    </div>
                                </div>

                                <div className="mt-4 pt-3.5 border-t border-white/[0.07] flex flex-wrap items-center justify-between gap-2 text-xs">
                                    <div className="flex items-center gap-2 text-zinc-300">
                                        <Calendar size={14} className="text-emerald-400 shrink-0" />
                                        <span>Next PR Review: <strong className="text-white font-medium">Tomorrow, 10:00 AM</strong></span>
                                    </div>
                                    <div className="flex items-center gap-1.5 text-zinc-500">
                                        <Clock size={13} />
                                        <span>45 min session</span>
                                    </div>
                                </div>
                            </motion.div>
                        </div>
                    </div>
                </div>
            </header>

            {/* Specialization Domains */}
            <section aria-labelledby="domains-heading" className="relative z-10 py-14 sm:py-20 px-4 sm:px-6 md:px-8 border-b border-white/[0.06]">
                <div className="max-w-7xl mx-auto">
                    <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
                        <div className="max-w-2xl">
                            <span className="text-xs font-semibold uppercase tracking-wider text-blue-400">Mentorship Tracks</span>
                            <h2 id="domains-heading" className="text-2xl sm:text-3xl font-bold text-white tracking-tight mt-1.5">
                                Guidance Across Core Engineering Domains
                            </h2>
                        </div>
                        <p className="text-zinc-400 text-xs sm:text-sm max-w-md">
                            Matched to your exact stack — whether preparing for internships, full-stack roles, or SDE placements.
                        </p>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
                        {DOMAINS.map((domain) => {
                            const Icon = domain.icon;
                            return (
                                <article
                                    key={domain.title}
                                    className="bg-[#0b0e14] border border-white/[0.08] hover:border-white/15 rounded-2xl p-5 transition-colors flex flex-col"
                                >
                                    <div className={`w-10 h-10 rounded-xl border flex items-center justify-center mb-4 ${domain.accent}`}>
                                        <Icon size={18} />
                                    </div>
                                    <h3 className="text-base font-semibold text-white mb-1.5">{domain.title}</h3>
                                    <p className="text-xs sm:text-sm text-zinc-400 leading-relaxed">{domain.desc}</p>
                                </article>
                            );
                        })}
                    </div>
                </div>
            </section>

            {/* How It Works + Inside a 45-Min Session */}
            <section id="how-it-works" aria-labelledby="how-heading" className="relative z-10 py-14 sm:py-20 px-4 sm:px-6 md:px-8">
                <div className="max-w-7xl mx-auto">
                    <div className="text-center max-w-2xl mx-auto mb-10 sm:mb-14">
                        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-blue-500/10 border border-blue-500/20 text-blue-400 text-[11px] sm:text-xs font-semibold uppercase tracking-wider mb-3">
                            <Rocket size={12} />
                            <span>Simple Process</span>
                        </span>
                        <h2 id="how-heading" className="text-2xl sm:text-3xl md:text-4xl font-bold text-white tracking-tight mb-3">
                            How Webory Mentorship Works
                        </h2>
                        <p className="text-zinc-400 text-sm sm:text-base leading-relaxed">
                            A structured 3-step loop designed to take you from self-taught confusion to production confidence.
                        </p>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-5 sm:gap-6 mb-10 sm:mb-12">
                        {STEPS.map((step) => {
                            const Icon = step.icon;
                            return (
                                <div
                                    key={step.num}
                                    className="bg-[#0b0e14] border border-white/[0.08] hover:border-white/15 rounded-2xl p-6 transition-colors"
                                >
                                    <div className="flex items-center justify-between mb-5">
                                        <div className={`w-11 h-11 rounded-xl border flex items-center justify-center ${step.accent}`}>
                                            <Icon size={20} />
                                        </div>
                                        <span className="text-xs font-mono font-semibold text-zinc-500 bg-white/[0.03] border border-white/[0.07] px-2.5 py-1 rounded-lg">
                                            Step {step.num}
                                        </span>
                                    </div>
                                    <h3 className="text-lg font-semibold text-white mb-2">{step.title}</h3>
                                    <p className="text-sm text-zinc-400 leading-relaxed">{step.desc}</p>
                                </div>
                            );
                        })}
                    </div>

                    {/* Inside a 45-Min Session */}
                    <div className="bg-[#0b0e14] border border-white/[0.08] rounded-2xl p-5 sm:p-8">
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-5 mb-6 border-b border-white/[0.07]">
                            <div>
                                <h3 className="text-lg sm:text-xl font-bold text-white">Inside Every 45-Minute 1:1 Session</h3>
                                <p className="text-xs sm:text-sm text-zinc-400 mt-0.5">Focused, zero-fluff format built around your code and career targets.</p>
                            </div>
                            <span className="inline-flex items-center gap-1.5 text-xs font-medium text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 px-3 py-1 rounded-full self-start sm:self-auto">
                                <Clock size={13} />
                                <span>45 Min Agenda</span>
                            </span>
                        </div>
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-5 sm:gap-6">
                            {SESSION_TIMELINE.map((slot) => (
                                <div key={slot.time} className="bg-[#07090d] border border-white/[0.06] rounded-xl p-4 sm:p-5">
                                    <span className="inline-block text-[11px] font-mono font-semibold text-blue-400 bg-blue-500/10 border border-blue-500/20 px-2 py-0.5 rounded mb-3">
                                        {slot.time}
                                    </span>
                                    <h4 className="text-sm sm:text-base font-semibold text-white mb-1.5">{slot.title}</h4>
                                    <p className="text-xs sm:text-sm text-zinc-400 leading-relaxed">{slot.detail}</p>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            </section>

            {/* Benefits Grid */}
            <section aria-labelledby="benefits-heading" className="relative z-10 py-14 sm:py-20 px-4 sm:px-6 md:px-8 border-y border-white/[0.06] bg-white/[0.015]">
                <div className="max-w-7xl mx-auto">
                    <div className="text-center max-w-2xl mx-auto mb-10 sm:mb-14">
                        <h2 id="benefits-heading" className="text-2xl sm:text-3xl md:text-4xl font-bold text-white tracking-tight mb-3">
                            Why Learn With a <span className="text-blue-400">Dedicated Mentor</span>
                        </h2>
                        <p className="text-zinc-400 text-sm sm:text-base leading-relaxed">
                            Consistent feedback cuts months of trial-and-error out of your engineering journey.
                        </p>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-5 sm:gap-6">
                        <div className="md:col-span-2 bg-[#0b0e14] border border-white/[0.08] rounded-2xl p-6 sm:p-8 flex flex-col justify-between">
                            <div>
                                <div className="w-11 h-11 bg-blue-500/10 border border-blue-500/20 rounded-xl flex items-center justify-center text-blue-400 mb-5">
                                    <Terminal size={20} />
                                </div>
                                <h3 className="text-xl sm:text-2xl font-bold text-white mb-2.5">
                                    Stop Guessing. Follow a Production Path.
                                </h3>
                                <p className="text-zinc-400 text-sm sm:text-base max-w-xl leading-relaxed">
                                    Instead of bouncing between half-finished playlists, understand why architectural choices are made, how teams debug in production, and what hiring managers actually evaluate.
                                </p>
                            </div>
                            <div className="mt-6 pt-5 border-t border-white/[0.07] flex flex-wrap gap-2">
                                {["System Design", "Clean Architecture", "Git Workflows", "Deployment"].map((tag) => (
                                    <span
                                        key={tag}
                                        className="text-xs text-zinc-300 bg-white/[0.04] border border-white/[0.08] px-2.5 py-1 rounded-lg"
                                    >
                                        {tag}
                                    </span>
                                ))}
                            </div>
                        </div>

                        <div className="md:row-span-2 bg-[#0b0e14] border border-white/[0.08] rounded-2xl p-6 sm:p-8 flex flex-col justify-between">
                            <div>
                                <div className="w-11 h-11 bg-emerald-500/10 border border-emerald-500/20 rounded-xl flex items-center justify-center text-emerald-400 mb-5">
                                    <Trophy size={20} />
                                </div>
                                <h3 className="text-xl sm:text-2xl font-bold text-white mb-2.5">
                                    Career & Placement Acceleration
                                </h3>
                                <p className="text-zinc-400 text-sm leading-relaxed mb-6">
                                    Get targeted feedback on your resume, LinkedIn positioning, mock technical rounds, and project storytelling so you stand out in campus and off-campus drives.
                                </p>
                            </div>

                            <div className="p-4 bg-[#07090d] rounded-xl border border-white/[0.07]">
                                <div className="flex items-center gap-2 mb-2">
                                    <span className="w-2 h-2 rounded-full bg-emerald-500" />
                                    <span className="text-[11px] font-semibold text-zinc-400 uppercase tracking-wider">
                                        Mentee Outcome
                                    </span>
                                </div>
                                <p className="text-xs sm:text-sm text-zinc-300 leading-relaxed">
                                    &ldquo;Weekly code reviews fixed gaps I didn&apos;t know I had. Helped me crack my first backend engineering role.&rdquo;
                                </p>
                                <div className="mt-3 pt-3 border-t border-white/[0.06] flex items-center gap-2.5">
                                    <div className="w-7 h-7 rounded-full bg-blue-600/20 border border-blue-500/30 flex items-center justify-center text-blue-300 text-xs font-bold">
                                        R
                                    </div>
                                    <div>
                                        <p className="text-xs font-medium text-zinc-200">Rahul Kumar</p>
                                        <p className="text-[11px] text-zinc-500">Software Engineer</p>
                                    </div>
                                </div>
                            </div>
                        </div>

                        <div className="bg-[#0b0e14] border border-white/[0.08] rounded-2xl p-6">
                            <div className="w-11 h-11 bg-emerald-500/10 border border-emerald-500/20 rounded-xl flex items-center justify-center text-emerald-400 mb-4">
                                <Shield size={20} />
                            </div>
                            <h3 className="text-lg font-semibold text-white mb-2">Strict Code Quality Reviews</h3>
                            <p className="text-sm text-zinc-400 leading-relaxed">
                                Write clean, maintainable code from day one with honest feedback on naming, edge cases, and security.
                            </p>
                        </div>

                        <div className="bg-[#0b0e14] border border-white/[0.08] rounded-2xl p-6">
                            <div className="w-11 h-11 bg-amber-500/10 border border-amber-500/20 rounded-xl flex items-center justify-center text-amber-400 mb-4">
                                <UserCheck size={20} />
                            </div>
                            <h3 className="text-lg font-semibold text-white mb-2">Mock Interviews & Referrals</h3>
                            <p className="text-sm text-zinc-400 leading-relaxed">
                                Practice realistic technical rounds with actionable scorecards and build credible engineering connections.
                            </p>
                        </div>
                    </div>
                </div>
            </section>

            {/* Pricing Section + Comparison Table */}
            <section id="plans" aria-labelledby="plans-heading" className="relative z-10 py-14 sm:py-20 px-4 sm:px-6 md:px-8">
                <div className="max-w-6xl mx-auto">
                    <div className="text-center max-w-2xl mx-auto mb-10 sm:mb-14">
                        <h2 id="plans-heading" className="text-2xl sm:text-3xl md:text-4xl font-bold text-white tracking-tight mb-3">
                            Simple, Transparent <span className="text-blue-400">Pricing</span>
                        </h2>
                        <p className="text-zinc-400 text-sm sm:text-base">
                            Choose a plan that fits your pace. No hidden fees, flexible monthly renewal.
                        </p>
                    </div>

                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-stretch mb-12">
                        {MENTORSHIP_PLANS.map((plan) => (
                            <div
                                key={plan.id}
                                className={`relative rounded-2xl p-6 sm:p-7 flex flex-col transition-all duration-200 ${
                                    plan.popular
                                        ? "bg-[#0d121c] border-2 border-blue-500/70 shadow-[0_0_50px_-15px_rgba(37,99,235,0.4)]"
                                        : "bg-[#0b0e14] border border-white/[0.09] hover:border-white/20"
                                }`}
                            >
                                {!mentorshipEnabled ? (
                                    <div className="inline-flex items-center self-start mb-4 px-2.5 py-0.5 rounded-full bg-zinc-800 text-zinc-400 text-[11px] font-semibold border border-white/10">
                                        COMING SOON
                                    </div>
                                ) : plan.popular ? (
                                    <div className="inline-flex items-center self-start mb-4 px-2.5 py-0.5 rounded-full bg-blue-500/15 text-blue-300 text-[11px] font-semibold border border-blue-500/30 uppercase tracking-wide">
                                        Most Popular
                                    </div>
                                ) : (
                                    <div className="inline-flex items-center self-start mb-4 px-2.5 py-0.5 rounded-full bg-white/[0.04] text-zinc-400 text-[11px] font-medium border border-white/[0.08]">
                                        {plan.cadence}
                                    </div>
                                )}

                                <div className="mb-6">
                                    <h3 className="text-xl font-bold text-white">{plan.name}</h3>
                                    <p className="text-zinc-400 text-xs sm:text-sm mt-1 min-h-[36px]">{plan.tagline}</p>
                                    <div className="flex items-baseline gap-1 mt-4">
                                        <span className="text-3xl sm:text-4xl font-bold text-white tracking-tight">
                                            ₹{plan.price.toLocaleString("en-IN")}
                                        </span>
                                        <span className="text-zinc-500 text-sm">/month</span>
                                    </div>
                                </div>

                                <div className="w-full h-px bg-white/[0.08] mb-6" />

                                <ul className="space-y-3 mb-7 flex-grow">
                                    {plan.features.map((feature) => (
                                        <li key={feature} className="flex items-start gap-2.5 text-xs sm:text-sm text-zinc-300">
                                            <Check
                                                className={`w-4 h-4 shrink-0 mt-0.5 ${
                                                    plan.popular ? "text-blue-400" : "text-emerald-400"
                                                }`}
                                            />
                                            <span>{feature}</span>
                                        </li>
                                    ))}
                                </ul>

                                <Button
                                    onClick={() => handlePlanSelect(plan.id)}
                                    disabled={!mentorshipEnabled}
                                    className={`w-full h-11 rounded-xl text-sm font-semibold transition-all duration-200 active:scale-[0.98] ${
                                        !mentorshipEnabled
                                            ? "bg-zinc-800 text-zinc-400 border border-white/10 cursor-not-allowed"
                                            : plan.popular
                                            ? "bg-gradient-to-b from-blue-500 to-blue-600 hover:from-blue-400 hover:to-blue-500 text-white border border-blue-400/35 shadow-[inset_0_1px_0_rgba(255,255,255,0.28),0_2px_10px_-2px_rgba(37,99,235,0.5)]"
                                            : "bg-white/[0.06] hover:bg-white/[0.12] text-white border border-white/10"
                                    }`}
                                >
                                    {mentorshipEnabled ? `Choose ${plan.name}` : "Coming Soon"}
                                </Button>
                            </div>
                        ))}
                    </div>

                    {/* Plan Comparison Table (Great for decision-making + GEO) */}
                    <div className="bg-[#0b0e14] border border-white/[0.08] rounded-2xl overflow-hidden">
                        <div className="px-5 py-4 border-b border-white/[0.07] flex items-center justify-between">
                            <h3 className="text-sm sm:text-base font-semibold text-white">Plan Comparison Breakdown</h3>
                            <span className="text-[11px] text-zinc-500">All prices in INR / month</span>
                        </div>
                        <div className="overflow-x-auto">
                            <table className="w-full text-left border-collapse min-w-[560px]">
                                <thead>
                                    <tr className="border-b border-white/[0.07] bg-white/[0.02]">
                                        <th className="py-3.5 px-5 text-xs font-semibold text-zinc-400 uppercase tracking-wider">Feature</th>
                                        <th className="py-3.5 px-4 text-xs font-semibold text-zinc-300 text-center">Standard (₹999)</th>
                                        <th className="py-3.5 px-4 text-xs font-semibold text-blue-400 text-center">Pro (₹2,999)</th>
                                        <th className="py-3.5 px-4 text-xs font-semibold text-zinc-300 text-center">Elite (₹5,999)</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-white/[0.06]">
                                    {COMPARISON_ROWS.map((row) => (
                                        <tr key={row.label} className="hover:bg-white/[0.02] transition-colors">
                                            <td className="py-3 px-5 text-xs sm:text-sm text-zinc-300">{row.label}</td>
                                            <td className="py-3 px-4 text-center">{renderCell(row.standard)}</td>
                                            <td className="py-3 px-4 text-center bg-blue-500/[0.03]">{renderCell(row.pro, true)}</td>
                                            <td className="py-3 px-4 text-center">{renderCell(row.elite)}</td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </div>
                </div>
            </section>

            {/* FAQ Section (SEO + GEO Rich Answers) */}
            <section id="faq" aria-labelledby="faq-heading" className="relative z-10 py-14 sm:py-20 px-4 sm:px-6 md:px-8 border-t border-white/[0.06] bg-white/[0.015]">
                <div className="max-w-4xl mx-auto">
                    <div className="text-center mb-10">
                        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/[0.04] border border-white/10 text-zinc-300 text-xs font-medium mb-3">
                            <HelpCircle size={13} className="text-blue-400" />
                            <span>Frequently Asked Questions</span>
                        </span>
                        <h2 id="faq-heading" className="text-2xl sm:text-3xl font-bold text-white tracking-tight">
                            Everything You Need to Know
                        </h2>
                    </div>

                    <div className="space-y-3">
                        {MENTORSHIP_FAQS.map((item, idx) => {
                            const isOpen = openFaq === idx;
                            return (
                                <div
                                    key={item.q}
                                    className="bg-[#0b0e14] border border-white/[0.08] rounded-xl overflow-hidden transition-colors"
                                >
                                    <button
                                        type="button"
                                        onClick={() => setOpenFaq(isOpen ? null : idx)}
                                        aria-expanded={isOpen}
                                        className="w-full px-5 py-4 text-left flex items-center justify-between gap-4 hover:bg-white/[0.02] transition-colors"
                                    >
                                        <span className="text-sm sm:text-base font-medium text-white">{item.q}</span>
                                        <ChevronDown
                                            size={18}
                                            className={`text-zinc-400 shrink-0 transition-transform duration-200 ${
                                                isOpen ? "rotate-180 text-blue-400" : ""
                                            }`}
                                        />
                                    </button>
                                    {isOpen && (
                                        <div className="px-5 pb-4 pt-1 text-xs sm:text-sm text-zinc-400 leading-relaxed border-t border-white/[0.05]">
                                            {item.a}
                                        </div>
                                    )}
                                </div>
                            );
                        })}
                    </div>
                </div>
            </section>

            {/* Bottom CTA */}
            <section className="relative z-10 pb-16 sm:pb-24 pt-10 px-4 sm:px-6 md:px-8">
                <div className="max-w-4xl mx-auto bg-[#0b0e14] border border-white/[0.09] rounded-2xl p-6 sm:p-10 md:p-12 text-center shadow-2xl">
                    <h2 className="text-2xl sm:text-3xl font-bold text-white tracking-tight mb-3">
                        Ready to Accelerate Your Engineering Journey?
                    </h2>
                    <p className="text-zinc-400 text-sm sm:text-base max-w-xl mx-auto mb-7 leading-relaxed">
                        Pick a mentorship plan to get paired with a senior developer, or explore our hands-on courses and MSME-certified internships.
                    </p>
                    <div className="flex flex-col sm:flex-row gap-3 justify-center max-w-sm sm:max-w-none mx-auto">
                        <Button
                            onClick={() => (mentorshipEnabled ? scrollToSection("plans") : toast.info("Mentorship is coming soon! Stay tuned."))}
                            disabled={!mentorshipEnabled}
                            className={`h-12 sm:h-11 px-7 rounded-xl text-sm font-semibold transition-all active:scale-[0.98] ${
                                mentorshipEnabled
                                    ? "bg-gradient-to-b from-blue-500 to-blue-600 hover:from-blue-400 hover:to-blue-500 text-white border border-blue-400/35 shadow-[inset_0_1px_0_rgba(255,255,255,0.28),0_2px_10px_-2px_rgba(37,99,235,0.5)]"
                                    : "bg-zinc-800 text-zinc-400 cursor-not-allowed"
                            }`}
                        >
                            {mentorshipEnabled ? "Book Your Mentor" : "Coming Soon"}
                        </Button>
                        <Link href="/courses" className="w-full sm:w-auto">
                            <Button
                                variant="outline"
                                className="w-full sm:w-auto h-12 sm:h-11 px-6 rounded-xl border-white/15 bg-white/[0.03] text-zinc-200 hover:bg-white/[0.08] hover:text-white text-sm font-medium transition-colors"
                            >
                                Explore Courses
                            </Button>
                        </Link>
                        <Link href="/internships" className="w-full sm:w-auto">
                            <Button
                                variant="outline"
                                className="w-full sm:w-auto h-12 sm:h-11 px-6 rounded-xl border-white/15 bg-white/[0.03] text-zinc-200 hover:bg-white/[0.08] hover:text-white text-sm font-medium transition-colors"
                            >
                                Explore Internships
                            </Button>
                        </Link>
                    </div>
                </div>
            </section>

            <Footer />

            <MentorshipPaymentModal
                isOpen={isModalOpen}
                onClose={() => setIsModalOpen(false)}
                plan={selectedPlanData.id}
                amount={selectedPlanData.price}
            />
        </main>
    );
}
