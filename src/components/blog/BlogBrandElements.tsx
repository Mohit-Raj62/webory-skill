"use client";

import { BookOpen, Star } from "lucide-react";

export function WeborySkillsBrandMark() {
    return (
        <span className="inline-flex items-center font-bold tracking-tight pt-1">
            <span className="text-white">WEBORY&nbsp;</span>
            <span className="relative inline-flex leading-none">
                <span className="absolute -top-1.5 left-[28%] -translate-x-1/2 flex gap-0.5 pointer-events-none">
                    <span className="w-1 h-1 rounded-full bg-[#FF9933]" />
                    <span className="w-1 h-1 rounded-full bg-white" />
                    <span className="w-1 h-1 rounded-full bg-[#138808]" />
                </span>
                <span className="bg-clip-text text-transparent bg-gradient-to-r from-green-400 to-emerald-500 font-extrabold">
                    SKILLS
                </span>
            </span>
        </span>
    );
}

interface BlogCoverProps {
    coverImage: string | null;
    title: string;
    category: string;
    size?: "sm" | "md" | "lg";
    featuredLabel?: string;
}

export function BlogCover({
    coverImage,
    title,
    category,
    size = "md",
    featuredLabel,
}: BlogCoverProps) {
    if (coverImage) {
        return (
            <div className="w-full h-full relative overflow-hidden">
                <img
                    src={coverImage}
                    alt={title}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                />
                {featuredLabel && (
                    <div className="absolute top-3 right-3 px-2.5 py-1 bg-emerald-500 text-zinc-950 rounded-full text-[11px] font-bold flex items-center gap-1 shadow-md">
                        <Star size={11} className="fill-zinc-950" /> {featuredLabel}
                    </div>
                )}
            </div>
        );
    }

    return (
        <div className="w-full h-full relative overflow-hidden bg-[#07110d] flex flex-col justify-between gap-3 p-4 sm:p-5 select-none">
            {/* Subtle signature emerald grid */}
            <div className="absolute inset-0 bg-[linear-gradient(to_right,#10b98114_1px,transparent_1px),linear-gradient(to_bottom,#10b98114_1px,transparent_1px)] bg-[size:20px_20px] pointer-events-none" />
            <div className="absolute -right-8 -bottom-8 w-40 h-40 rounded-full bg-emerald-500/15 blur-2xl pointer-events-none" />

            {/* Top Row: Category + Optional Featured Badge (Zero overlap!) */}
            <div className="relative z-10 flex items-center justify-between gap-2 flex-wrap">
                <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-emerald-500/15 border border-emerald-500/30 text-emerald-300 text-[10px] sm:text-[11px] font-semibold uppercase tracking-wider shrink-0">
                    <BookOpen size={11} />
                    {category}
                </span>

                {featuredLabel && (
                    <span className="inline-flex items-center gap-1 px-2.5 py-1 bg-emerald-500 text-zinc-950 rounded-full text-[10px] sm:text-[11px] font-bold shrink-0">
                        <Star size={10} className="fill-zinc-950" />
                        {featuredLabel}
                    </span>
                )}
            </div>

            {/* Bottom Content: Title + Brand Signature */}
            <div className="relative z-10 mt-auto space-y-2">
                <p
                    className={`font-bold text-white/95 leading-snug line-clamp-2 ${
                        size === "lg"
                            ? "text-base sm:text-xl"
                            : size === "sm"
                            ? "text-xs sm:text-sm"
                            : "text-sm sm:text-base"
                    }`}
                >
                    {title}
                </p>
                <div className="flex items-center justify-between gap-2 pt-1 border-t border-emerald-500/15 text-[10px] text-emerald-400/85 font-mono">
                    <span className="flex items-center gap-1.5 truncate">
                        <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 shrink-0" />
                        <span className="truncate">Engineering Journal</span>
                    </span>
                    <span className="font-sans text-[10px] sm:text-[11px] shrink-0">
                        <WeborySkillsBrandMark />
                    </span>
                </div>
            </div>
        </div>
    );
}
