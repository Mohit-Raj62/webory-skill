"use client";

import React from "react";
import { Navbar } from "@/components/ui/navbar";
import { Footer } from "@/components/ui/footer";
import { ShieldCheck, GraduationCap, Briefcase, Terminal } from "lucide-react";

interface AuthLayoutProps {
    mode: "login" | "signup";
    children: React.ReactNode;
}

const HIGHLIGHTS = [
    {
        icon: Terminal,
        title: "Hands-On DevLab & Projects",
        description: "Practice full-stack workflows, coding labs, and production deployments.",
    },
    {
        icon: Briefcase,
        title: "Verified Tech Internships",
        description: "Get offer letters, company NOC support, and real industry mentorship.",
    },
    {
        icon: GraduationCap,
        title: "QR-Verified Credentials",
        description: "Earn Govt. MSME recognized certificates trusted by campus placement cells.",
    },
];

export function AuthLayout({ mode, children }: AuthLayoutProps) {
    const isLogin = mode === "login";

    return (
        <main className="min-h-screen bg-[#06080c] flex flex-col selection:bg-blue-500/30 font-sans overflow-x-hidden">
            <Navbar />

            {/* Subtle architectural grid background */}
            <div className="fixed inset-0 z-0 pointer-events-none">
                <div className="absolute inset-0 bg-[linear-gradient(to_right,#ffffff06_1px,transparent_1px),linear-gradient(to_bottom,#ffffff06_1px,transparent_1px)] bg-[size:32px_32px] [mask-image:radial-gradient(ellipse_75%_60%_at_50%_15%,#000_65%,transparent_100%)]" />
                <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[90vw] max-w-[780px] h-[260px] sm:h-[320px] bg-blue-600/[0.06] rounded-full blur-[120px]" />
            </div>

            <div className="flex-grow flex items-center justify-center pt-20 sm:pt-24 lg:pt-28 pb-10 sm:pb-14 px-3.5 sm:px-6 relative z-10">
                <div className="w-full max-w-5xl grid grid-cols-1 lg:grid-cols-12 gap-6 sm:gap-8 lg:gap-12 items-center">
                    {/* Compact Mobile & Tablet Trust Strip */}
                    <div className="lg:hidden w-full max-w-md md:max-w-lg mx-auto text-center space-y-2.5 pt-1">
                        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/[0.04] border border-white/10 text-zinc-300 text-[11px] sm:text-xs font-medium">
                            <ShieldCheck size={13} className="text-emerald-400 shrink-0" />
                            <span>Govt. Recognized MSME EdTech • UDYAM-BR-26</span>
                        </div>
                        <p className="text-xs sm:text-sm text-zinc-400 px-2">
                            {isLogin
                                ? "Access your courses, internship letters & verified certificates."
                                : "Build production projects & launch your engineering career."}
                        </p>
                    </div>

                    {/* Left Brand & Trust Column (Desktop) */}
                    <div className="hidden lg:flex lg:col-span-5 flex-col justify-between space-y-8 pr-4">
                        <div className="space-y-5">
                            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/[0.04] border border-white/10 text-zinc-300 text-xs font-medium w-fit">
                                <ShieldCheck size={14} className="text-emerald-400 shrink-0" />
                                <span>Govt. Recognized MSME EdTech</span>
                            </div>

                            <h2 className="text-3xl xl:text-4xl font-bold text-white tracking-tight leading-[1.18]">
                                {isLogin ? (
                                    <>
                                        Pick up right where <br />
                                        <span className="text-blue-400">you left off.</span>
                                    </>
                                ) : (
                                    <>
                                        Build real systems. <br />
                                        <span className="text-blue-400">Launch your tech career.</span>
                                    </>
                                )}
                            </h2>

                            <p className="text-sm text-zinc-400 leading-relaxed max-w-md">
                                {isLogin
                                    ? "Access your active courses, internship dashboard, offer letters, and verified certificates in one workspace."
                                    : "Join engineering students across India building production-grade projects with structured mentorship and verified credentials."}
                            </p>
                        </div>

                        <div className="space-y-4 border-t border-white/[0.08] pt-6">
                            {HIGHLIGHTS.map((item) => {
                                const Icon = item.icon;
                                return (
                                    <div key={item.title} className="flex items-start gap-3.5">
                                        <div className="w-9 h-9 rounded-lg bg-white/[0.04] border border-white/10 flex items-center justify-center text-blue-400 shrink-0 mt-0.5">
                                            <Icon size={17} />
                                        </div>
                                        <div>
                                            <h3 className="text-sm font-semibold text-zinc-100">{item.title}</h3>
                                            <p className="text-xs text-zinc-400 leading-relaxed mt-0.5">{item.description}</p>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>

                        <div className="pt-2 flex items-center gap-3 text-xs text-zinc-500">
                            <span className="inline-block w-2 h-2 rounded-full bg-emerald-500" />
                            <span>MSME Reg: UDYAM-BR-26-0208472 • Patna, India</span>
                        </div>
                    </div>

                    {/* Right Auth Form Column */}
                    <div className="lg:col-span-7 w-full max-w-md md:max-w-lg mx-auto lg:max-w-none">
                        <div className="bg-[#0b0e14]/95 backdrop-blur-xl border border-white/[0.09] p-4 min-[400px]:p-6 sm:p-8 rounded-2xl shadow-[0_20px_60px_-15px_rgba(0,0,0,0.7)]">
                            {children}
                        </div>
                    </div>
                </div>
            </div>

            <Footer />
        </main>
    );
}
