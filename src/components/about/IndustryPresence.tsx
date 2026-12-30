import {
    ArrowUpRight,
    BarChart3,
    Building2,
    Calendar,
    Compass,
    Globe2,
    Layers,
    MapPin,
    User,
} from "lucide-react";

const TRACXN_PROFILE_URL =
    "https://platform.tracxn.com/a/d/company/6afc1b0610201e45a326c8a6/weboryskills.in#a:key-metrics";

const companyDetails = [
    {
        label: "Company Name",
        value: "Webory Skills",
        icon: Building2,
    },
    {
        label: "Established",
        value: "2025",
        icon: Calendar,
    },
    {
        label: "Location",
        value: "Dehradun, Uttarakhand, India",
        icon: MapPin,
    },
    {
        label: "Industry",
        value: "EdTech",
        icon: Layers,
    },
    {
        label: "Founder & CEO",
        value: "Mohit Raj Sinha",
        icon: User,
    },
    {
        label: "Focus Areas",
        value: "Full Stack Development, Artificial Intelligence, Machine Learning and Software Engineering Training",
        icon: Compass,
    },
];

export function IndustryPresence() {
    return (
        <section
            id="industry-presence"
            aria-labelledby="industry-presence-heading"
            className="relative z-10 py-20 px-4 sm:px-6 lg:px-8 border-t border-white/10"
        >
            <div className="max-w-6xl mx-auto space-y-10">
                {/* Section Header */}
                <div className="max-w-2xl space-y-3">
                    <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full border border-blue-400/30 bg-blue-500/15 text-blue-300 text-xs font-semibold tracking-wide">
                        <Globe2 className="w-3.5 h-3.5 text-blue-400" />
                        <span>Company Recognition &amp; Industry Presence</span>
                    </div>
                    <h2
                        id="industry-presence-heading"
                        className="text-3xl sm:text-4xl font-bold text-white tracking-tight"
                    >
                        Webory Skills on{" "}
                        <span className="bg-gradient-to-r from-blue-400 to-cyan-300 bg-clip-text text-transparent">
                            Tracxn
                        </span>
                    </h2>
                    <p className="text-gray-300 text-base leading-relaxed">
                        Listed in the EdTech Ecosystem as a provider of software engineering
                        training programs and technical career mentorship.
                    </p>
                </div>

                {/* Top Grid: Tracxn Profile Card + Competitive Ranking Highlight */}
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                    {/* Tracxn Company Profile Card */}
                    <div className="relative overflow-hidden lg:col-span-7 rounded-2xl border border-white/15 bg-gradient-to-br from-white/[0.04] to-white/[0.01] p-6 sm:p-8 flex flex-col justify-between gap-6 transition-all duration-300 hover:border-blue-400/40">
                        <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-blue-400/50 to-transparent" />

                        <div className="space-y-4">
                            <div className="flex items-start justify-between gap-4">
                                <div>
                                    <p className="text-xs font-semibold uppercase tracking-wider text-blue-400">
                                        Listed in the EdTech Ecosystem
                                    </p>
                                    <h3 className="text-xl sm:text-2xl font-bold text-white mt-1">
                                        Webory Skills on Tracxn
                                    </h3>
                                </div>
                                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-md border border-blue-400/20 bg-blue-500/10 text-xs font-medium text-blue-200 shrink-0">
                                    <Calendar className="w-3.5 h-3.5 text-blue-400" />
                                    30 December 2026
                                </span>
                            </div>

                            <p className="text-sm sm:text-base text-gray-300 leading-relaxed">
                                Webory Skills is listed on Tracxn as a provider of software
                                engineering training programs and technical career mentorship,
                                focused on practical, industry-aligned skill development.
                            </p>
                        </div>

                        <div className="pt-4 border-t border-white/10 flex flex-wrap items-center justify-between gap-4">
                            <div className="text-xs text-gray-400">
                                Source: <span className="text-white font-medium">Tracxn</span>{" "}
                                • Report Date:{" "}
                                <span className="text-white font-medium">30 December 2026</span>
                            </div>

                            <a
                                href={TRACXN_PROFILE_URL}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-lg bg-gradient-to-r from-blue-500 to-indigo-500 text-white text-sm font-semibold shadow-md shadow-blue-500/20 hover:from-blue-400 hover:to-indigo-400 transition-all"
                            >
                                <span>View Company Profile</span>
                                <ArrowUpRight className="w-4 h-4" />
                            </a>
                        </div>
                    </div>

                    {/* Tracxn Competitive Ranking Highlight */}
                    <div className="relative overflow-hidden lg:col-span-5 rounded-2xl border border-blue-500/35 bg-gradient-to-br from-blue-500/[0.10] via-[#070b14]/90 to-indigo-500/[0.06] p-6 sm:p-8 flex flex-col justify-between gap-6 shadow-[0_0_40px_-15px_rgba(59,130,246,0.3)] transition-all duration-300 hover:border-blue-400/50">
                        <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-cyan-400/70 to-transparent" />

                        <div className="space-y-4">
                            <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-blue-300">
                                <BarChart3 className="w-4 h-4 text-blue-400" />
                                <span>Tracxn Competitive Ranking</span>
                            </div>

                            <h3 className="text-xl sm:text-2xl font-bold text-white">
                                Ranked 76th Among 560 Competitors
                            </h3>

                            <div className="grid grid-cols-2 gap-3 pt-1">
                                <div className="rounded-xl border border-blue-400/30 bg-white/[0.04] p-4">
                                    <div className="text-xs text-blue-200/80">Competitive Rank</div>
                                    <div className="text-3xl font-extrabold bg-gradient-to-r from-blue-400 via-cyan-300 to-indigo-300 bg-clip-text text-transparent mt-1">
                                        76th
                                    </div>
                                </div>
                                <div className="rounded-xl border border-white/15 bg-white/[0.04] p-4">
                                    <div className="text-xs text-gray-400">Total Competitors</div>
                                    <div className="text-3xl font-extrabold text-white mt-1">560</div>
                                </div>
                            </div>
                        </div>

                        <p className="text-xs text-gray-400 leading-relaxed pt-3 border-t border-white/10">
                            Competitive positioning reported by Tracxn as of 30 December 2026.
                            This reflects Tracxn&apos;s competitive peer-set ranking and is not
                            an overall India EdTech ranking, award, or quality certification.
                        </p>
                    </div>
                </div>

                {/* Company Information Grid */}
                <div className="rounded-2xl border border-white/10 bg-white/[0.02] p-6 sm:p-8">
                    <h3 className="text-lg font-semibold text-white mb-6">
                        Company Information
                    </h3>
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                        {companyDetails.map((item) => {
                            const Icon = item.icon;
                            return (
                                <div
                                    key={item.label}
                                    className="rounded-xl border border-white/10 bg-white/[0.03] p-4 space-y-2 transition-all duration-200 hover:border-blue-400/30 hover:bg-white/[0.05]"
                                >
                                    <div className="flex items-center gap-2.5 text-xs font-medium text-gray-400">
                                        <span className="p-1.5 rounded-lg bg-blue-500/10 border border-blue-500/20 text-blue-400">
                                            <Icon className="w-3.5 h-3.5 shrink-0" />
                                        </span>
                                        <span>{item.label}</span>
                                    </div>
                                    <div className="text-sm font-semibold text-white leading-snug pl-0.5">
                                        {item.value}
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                </div>
            </div>
        </section>
    );
}
