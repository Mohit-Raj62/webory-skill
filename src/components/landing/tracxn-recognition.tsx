import Link from "next/link";
import { ArrowUpRight, BarChart3, Building2, Calendar, Globe2 } from "lucide-react";

const TRACXN_PROFILE_URL =
    "https://platform.tracxn.com/a/d/company/6afc1b0610201e45a326c8a6/weboryskills.in#a:key-metrics";

export function TracxnRecognition() {
    return (
        <section
            aria-label="Company Recognition and Industry Presence"
            className="relative py-14 px-4 sm:px-6 lg:px-8"
        >
            <div className="max-w-6xl mx-auto">
                <div className="relative overflow-hidden rounded-2xl border border-blue-500/30 bg-gradient-to-br from-blue-500/[0.08] via-white/[0.03] to-indigo-500/[0.05] backdrop-blur-md p-6 sm:p-8 shadow-[0_0_40px_-15px_rgba(59,130,246,0.25)] transition-all duration-300 hover:border-blue-400/50 hover:shadow-[0_0_50px_-12px_rgba(59,130,246,0.35)]">
                    {/* Subtle top accent line */}
                    <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-blue-400/60 to-transparent" />

                    <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
                        {/* Left: Tracxn Listing Info */}
                        <div className="space-y-3 max-w-2xl">
                            <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full border border-blue-400/30 bg-blue-500/15 text-blue-300 text-xs font-semibold tracking-wide">
                                <Globe2 className="w-3.5 h-3.5 text-blue-400" />
                                <span>Industry Presence • Tracxn</span>
                            </div>

                            <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
                                <h2 className="text-2xl sm:text-3xl font-bold text-white tracking-tight">
                                    Webory Skills on Tracxn
                                </h2>
                                <span className="text-sm font-medium text-blue-300/90">
                                    Listed in the EdTech Ecosystem
                                </span>
                            </div>

                            <p className="text-sm sm:text-base text-gray-300 leading-relaxed">
                                Listed on Tracxn as a provider of software engineering training
                                programs and technical career mentorship.
                            </p>
                        </div>

                        {/* Right: Competitive Rank + Actions */}
                        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-4 lg:shrink-0">
                            <div className="rounded-xl border border-blue-400/30 bg-[#070b14]/80 px-5 py-4 min-w-[240px] shadow-inner">
                                <div className="flex items-center gap-2 text-xs font-medium text-blue-300 mb-1.5">
                                    <BarChart3 className="w-4 h-4 text-blue-400" />
                                    <span>Tracxn Competitive Ranking</span>
                                </div>
                                <div className="flex items-baseline gap-2">
                                    <span className="text-3xl font-extrabold bg-gradient-to-r from-blue-400 via-cyan-300 to-indigo-300 bg-clip-text text-transparent">
                                        76th
                                    </span>
                                    <span className="text-sm font-medium text-gray-300">
                                        among 560 competitors
                                    </span>
                                </div>
                                <div className="flex items-center gap-1.5 text-[11px] text-gray-400 mt-2">
                                    <Calendar className="w-3 h-3 text-blue-400/80" />
                                    <span>Report Date: 30 December 2026</span>
                                </div>
                            </div>

                            <div className="flex flex-wrap sm:flex-col gap-2.5 justify-center">
                                <a
                                    href={TRACXN_PROFILE_URL}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-lg bg-gradient-to-r from-blue-500 to-indigo-500 text-white text-xs sm:text-sm font-semibold shadow-md shadow-blue-500/20 hover:from-blue-400 hover:to-indigo-400 transition-all"
                                >
                                    <span>View Company Profile</span>
                                    <ArrowUpRight className="w-4 h-4" />
                                </a>
                                <Link
                                    href="/about#industry-presence"
                                    className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-lg border border-white/15 bg-white/[0.04] text-gray-200 text-xs sm:text-sm font-medium hover:bg-white/[0.09] hover:text-white transition-colors"
                                >
                                    <Building2 className="w-3.5 h-3.5 text-blue-400" />
                                    <span>Company Details</span>
                                </Link>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </section>
    );
}
