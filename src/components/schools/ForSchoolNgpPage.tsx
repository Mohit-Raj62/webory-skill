"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { NgpLogo } from "@/components/schools/NgpLogo";
import { NgpFooter } from "@/components/schools/NgpFooter";
import { SchoolPartnerForm } from "@/components/schools/SchoolPartnerForm";
import { useIsStandaloneApp } from "@/components/schools/useIsStandaloneApp";
import { useAuth } from "@/components/auth/session-provider";
import {
  Sun,
  Moon,
  Menu,
  X,
  User,
  ArrowRight,
  School,
  Laptop,
  Users,
  CheckCircle2,
  Award,
  BookOpen,
  Calendar,
  BarChart3,
  Trophy,
  ShieldCheck,
  Sparkles,
  ChevronDown,
} from "lucide-react";

const PARTNERSHIP_MODELS = [
  {
    icon: Calendar,
    badge: "Most Popular",
    accent: "border-t-4 border-t-[#10B981]",
    title: "In-Timetable Lab Program",
    audience: "Classes 5 – 12",
    desc: "Fits into weekly computer periods with ready modules and grading.",
    features: ["18-week grade-wise syllabus", "Runs on existing lab PCs", "Teacher & parent reports"],
  },
  {
    icon: Sparkles,
    badge: "Flexible",
    accent: "border-t-4 border-t-[#F59E0B]",
    title: "After-School Tech Club",
    audience: "Interest Batches",
    desc: "Optional coding & AI club without altering core school timetable.",
    features: ["Mentor-guided live builds", "Python, Web & AI projects", "Olympiad & fest prep"],
  },
  {
    icon: Trophy,
    badge: "Campus Events",
    accent: "border-t-4 border-t-[#0EA5E9]",
    title: "Bootcamps & Tech Fests",
    audience: "Annual Pack",
    desc: "Host campus workshops, hackathons, and annual project expos.",
    features: ["1-day or 3-day bootcamps", "Inter-house hackathons", "QR winner certificates"],
  },
];

const SCHOOL_DELIVERABLES = [
  { icon: Laptop, title: "Zero Extra Hardware", desc: "Runs in browser—no lab PC upgrades needed.", iconBg: "bg-[#ECFDF5] text-[#059669]" },
  { icon: BookOpen, title: "Board & NEP 2020 Fit", desc: "Aligns with CBSE, ICSE & State CS/AI.", iconBg: "bg-[#FEF3C7] text-[#D97706]" },
  { icon: Users, title: "Teacher Enablement", desc: "Ready lesson plans and faculty orientation.", iconBg: "bg-[#E0F2FE] text-[#0284C7]" },
  { icon: BarChart3, title: "Batch Analytics", desc: "Track quizzes, projects & completion rates.", iconBg: "bg-[#E6F4EE] text-[#145C43]" },
  { icon: Award, title: "QR Certificates", desc: "Verifiable credentials for every student.", iconBg: "bg-[#FEF3C7] text-[#D97706]" },
  { icon: ShieldCheck, title: "Ad-Free & Safe", desc: "Focused K-12 space with hint-first AI.", iconBg: "bg-[#ECFDF5] text-[#059669]" },
];

const ONBOARDING_STEPS = [
  { step: "01", title: "Enquiry", desc: "Share school & grade details below." },
  { step: "02", title: "Live Demo", desc: "Walkthrough for Principal & faculty." },
  { step: "03", title: "Teacher Prep", desc: "Short orientation & batch setup." },
  { step: "04", title: "Go Live", desc: "Students start building in week 1." },
  { step: "05", title: "Certify", desc: "Expo demos & QR credentials." },
];

const SCHOOL_ADMIN_FAQS = [
  {
    q: "What computer lab specs are needed?",
    a: "Any PC or laptop with Chrome/Edge and basic internet works smoothly.",
  },
  {
    q: "How fast can a school launch?",
    a: "Within 5 to 7 working days after finalizing grade bands.",
  },
  {
    q: "Can we start with a pilot batch first?",
    a: "Yes—schools can start with one grade band before scaling campus-wide.",
  },
  {
    q: "Do teachers receive ongoing support?",
    a: "Yes—ready lesson notes, assessments, and coordinator desk support.",
  },
];

export function ForSchoolNgpPage() {
  const { user } = useAuth();
  const [isDark, setIsDark] = useState(false);
  const [mounted, setMounted] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const isStandalone = useIsStandaloneApp();

  const [strength, setStrength] = useState<"100-250" | "250-600" | "600+">("250-600");
  const [grades, setGrades] = useState<"5-8" | "5-10" | "5-12">("5-10");
  const [mode, setMode] = useState<"school-lab" | "hybrid">("school-lab");

  useEffect(() => {
    setMounted(true);
    try {
      const saved = localStorage.getItem("ngp-theme");
      if (saved === "dark") setIsDark(true);
      if (saved === "light") setIsDark(false);
    } catch {
      // Ignore storage errors
    }
  }, []);

  const toggleTheme = () => {
    setIsDark((prev) => {
      const next = !prev;
      try {
        localStorage.setItem("ngp-theme", next ? "dark" : "light");
      } catch {
        // Ignore storage errors
      }
      return next;
    });
  };

  const navItems = [
    { href: "/kenza#home", label: "Home" },
    { href: "/kenza/about", label: "About" },
    { href: "/kenza/program", label: "Program" },
    { href: "/kenza/benefits", label: "Benefits" },
    { href: "/kenza/student-hub", label: "Student Hub" },
    { href: "/kenza/for-school", label: "For School", active: true },
  ];

  const plannerSummary = {
    batches:
      strength === "100-250"
        ? "3–5 Grade Batches"
        : strength === "250-600"
          ? "6–10 Grade Batches"
          : "12+ Multi-Section Batches",
    pace:
      mode === "school-lab"
        ? "2 Lab Periods / Week (Campus)"
        : "2 Lab Periods + Home Access",
    tracksCount:
      grades === "5-8"
        ? "Foundation + Applied Bridge"
        : grades === "5-10"
          ? "Foundation + Applied Builders"
          : "All 3 Tracks (Class 5–12)",
  };

  return (
    <div className={isDark ? "dark" : ""}>
      <div className="min-h-screen flex flex-col bg-[#FFFFFF] dark:bg-[#081410] text-[#253B35] dark:text-[#EEF3F0] transition-colors duration-300 relative overflow-x-clip">
        {/* Standalone Header */}
        <header className="sticky top-0 z-40 bg-[#FFFFFF]/95 dark:bg-[#081410]/95 backdrop-blur-md border-b border-[#E3ECE7] dark:border-[#1B332A]">
          <div className="container mx-auto px-4 sm:px-6 h-16 md:h-[74px] flex items-center justify-between gap-3">
            <Link href="/kenza" className="min-w-0">
              <NgpLogo />
            </Link>

            <nav className="hidden lg:flex items-center gap-5 xl:gap-6 text-sm font-semibold text-[#4E635D] dark:text-[#B9CFC6]">
              {navItems.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`transition-colors whitespace-nowrap ${
                    item.active
                      ? "text-[#145C43] dark:text-[#8CD4B8] font-extrabold"
                      : "hover:text-[#145C43] dark:hover:text-white"
                  }`}
                >
                  {item.label}
                </Link>
              ))}
            </nav>

            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={toggleTheme}
                aria-label="Toggle Light and Dark Mode"
                className="inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-2 rounded-xl border border-[#DCE5E0] dark:border-[#1E3B31] bg-[#F3F6F4] dark:bg-[#0F211B] text-xs font-bold text-[#253B35] dark:text-[#E2ECE7] hover:border-[#145C43] transition-colors"
              >
                {mounted && isDark ? (
                  <>
                    <Sun className="w-3.5 h-3.5 text-amber-400" />
                    <span className="hidden sm:inline">Light</span>
                  </>
                ) : (
                  <>
                    <Moon className="w-3.5 h-3.5 text-[#145C43]" />
                    <span className="hidden sm:inline">Dark</span>
                  </>
                )}
              </button>

              {user && (
                <Link
                  href="/dashboard"
                  className="hidden sm:inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-[#DCE5E0] dark:border-[#1E3B31] bg-[#FFFFFF] dark:bg-[#0D1E18] text-xs font-bold text-[#253B35] dark:text-white hover:border-[#145C43] transition-colors"
                >
                  <User className="w-3.5 h-3.5 text-[#145C43] dark:text-[#8CD4B8]" />
                  <span>{user.firstName || "Dashboard"}</span>
                </Link>
              )}

              <a
                href="#school-enquiry"
                className="hidden sm:inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#145C43] hover:bg-[#0F4633] text-white text-xs sm:text-sm font-bold shadow-sm transition-colors whitespace-nowrap"
              >
                Enquire Now
                <ArrowRight className="w-3.5 h-3.5" />
              </a>

              {!isStandalone && (
                <button
                  type="button"
                  onClick={() => setMobileMenuOpen((prev) => !prev)}
                  aria-label="Toggle Menu"
                  className="lg:hidden inline-flex items-center justify-center w-9 h-9 rounded-xl border border-[#DCE5E0] dark:border-[#1E3B31] bg-[#F3F6F4] dark:bg-[#0F211B] text-[#253B35] dark:text-white"
                >
                  {mobileMenuOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
                </button>
              )}
            </div>
          </div>

          {mobileMenuOpen && !isStandalone && (
            <div className="lg:hidden border-t border-[#E3ECE7] dark:border-[#1B332A] bg-[#FFFFFF] dark:bg-[#081410] px-4 py-4 space-y-3">
              <div className="grid grid-cols-2 gap-2">
                {navItems.map((item) => (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setMobileMenuOpen(false)}
                    className={`px-3 py-2.5 rounded-xl text-xs font-bold ${
                      item.active
                        ? "bg-[#145C43] text-white"
                        : "bg-[#F3F6F4] dark:bg-[#0F211B] text-[#253B35] dark:text-[#E2ECE7]"
                    }`}
                  >
                    {item.label}
                  </Link>
                ))}
              </div>
              <div className="flex flex-wrap gap-2 pt-2 border-t border-[#E3ECE7] dark:border-[#1B332A]">
                {user && (
                  <Link
                    href="/dashboard"
                    className="flex-1 text-center px-3 py-2.5 rounded-xl border border-[#DCE5E0] dark:border-[#1E3B31] text-xs font-bold text-[#253B35] dark:text-white"
                  >
                    Go to Dashboard
                  </Link>
                )}
                <a
                  href="#school-enquiry"
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex-1 text-center px-3 py-2.5 rounded-xl bg-[#145C43] text-white text-xs font-bold"
                >
                  Enquire Now
                </a>
              </div>
            </div>
          )}
        </header>

        <main className="flex-1">
          {/* 1. HERO SECTION */}
          <section className="relative bg-[#F3F6F4] dark:bg-[#0A1712] border-b border-[#DCE5E0] dark:border-[#1B332A]">
            <div className="container mx-auto px-4 sm:px-6 py-12 lg:py-16">
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
                <div className="lg:col-span-7 space-y-5">
                  <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#FEF3C7] dark:bg-[#78350F]/40 border border-[#F59E0B]/30 text-xs font-extrabold text-[#92400E] dark:text-[#FCD34D]">
                    <School className="w-4 h-4" />
                    FOR PARTNER SCHOOLS &amp; PRINCIPALS
                  </div>

                  <p className="text-xs sm:text-sm font-extrabold uppercase tracking-[0.14em] text-[#059669] dark:text-[#6EE7B7]">
                    A SCHOOL TECHNOLOGY INITIATIVE BY WEBORY SKILLS
                  </p>

                  <h1 className="text-3xl sm:text-5xl font-black tracking-tight text-[#253B35] dark:text-white leading-tight">
                    Launch a{" "}
                    <span className="px-2 rounded-xl bg-[#D1FAE5] text-[#065F46] dark:bg-[#064E3B] dark:text-[#6EE7B7]">
                      Future-Ready
                    </span>{" "}
                    Coding &amp; AI Lab
                  </h1>

                  <p className="text-sm sm:text-base text-[#4E635D] dark:text-[#B5CCC3] max-w-xl">
                    Zero extra hardware. Built for existing school computer labs across Classes 5 to 12.
                  </p>

                  <div className="flex flex-wrap gap-3 pt-1">
                    <a
                      href="#school-enquiry"
                      className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-[#145C43] hover:bg-[#0F4633] text-white text-sm font-bold transition-colors"
                    >
                      Book Campus Demo <ArrowRight className="w-4 h-4" />
                    </a>
                    <a
                      href="#models"
                      className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-[#FFFFFF] dark:bg-[#0D1E18] border border-[#DCE5E0] dark:border-[#1E3B31] text-[#253B35] dark:text-white hover:border-[#145C43] text-sm font-bold transition-colors"
                    >
                      View Models
                    </a>
                  </div>
                </div>

                <div className="lg:col-span-5">
                  <div className="rounded-3xl p-2.5 bg-[#FFFFFF] dark:bg-[#0D1E18] border border-[#DCE5E0] dark:border-[#1E3B31] shadow-sm">
                    <img
                      src="/images/ngp/school-campus.jpg"
                      alt="Webory School Campus Partnership Illustration"
                      className="w-full h-[250px] sm:h-[300px] object-cover rounded-2xl"
                    />
                    <div className="p-3 flex items-center justify-between text-xs font-bold text-[#145C43] dark:text-[#6EE7B7]">
                      <span>Turnkey K-12 Tech Integration</span>
                      <span className="px-2 py-0.5 rounded-full bg-[#D1FAE5] text-[#065F46]">NEP 2020</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* 2. THREE SCHOOL PARTNERSHIP MODELS */}
          <section id="models" className="scroll-mt-20 container mx-auto px-4 sm:px-6 py-12 lg:py-16 space-y-10">
            <div className="text-center max-w-xl mx-auto space-y-2">
              <span className="inline-block px-3 py-1 rounded-full bg-[#E0F2FE] dark:bg-[#0C4A6E]/50 text-xs font-extrabold uppercase tracking-wider text-[#0284C7] dark:text-[#7DD3FC]">
                Flexible Formats
              </span>
              <h2 className="text-2xl sm:text-4xl font-black text-[#253B35] dark:text-white tracking-tight">
                3 Ways to Partner
              </h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {PARTNERSHIP_MODELS.map((model) => {
                const Icon = model.icon;
                return (
                  <div
                    key={model.title}
                    className={`rounded-3xl border border-[#DCE5E0] dark:border-[#1E3B31] ${model.accent} bg-[#FFFFFF] dark:bg-[#0D1E18] p-6 flex flex-col justify-between gap-5 shadow-sm`}
                  >
                    <div className="space-y-3.5">
                      <div className="flex items-center justify-between gap-2">
                        <div className="w-11 h-11 rounded-2xl bg-[#145C43] text-white flex items-center justify-center">
                          <Icon className="w-5 h-5" />
                        </div>
                        <span className="text-[11px] font-extrabold px-2.5 py-1 rounded-full bg-[#FEF3C7] text-[#92400E]">
                          {model.badge}
                        </span>
                      </div>
                      <div>
                        <span className="text-[11px] font-bold uppercase tracking-wider text-[#059669] dark:text-[#6EE7B7]">
                          {model.audience}
                        </span>
                        <h3 className="text-lg font-extrabold text-[#253B35] dark:text-white mt-0.5">
                          {model.title}
                        </h3>
                        <p className="text-xs sm:text-sm text-[#4E635D] dark:text-[#A9C2B8] mt-1.5">
                          {model.desc}
                        </p>
                      </div>
                      <ul className="space-y-2 pt-1">
                        {model.features.map((f) => (
                          <li
                            key={f}
                            className="flex items-center gap-2 text-xs sm:text-sm font-medium text-[#253B35] dark:text-[#E2ECE7]"
                          >
                            <CheckCircle2 className="w-4 h-4 text-[#10B981] shrink-0" />
                            <span>{f}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                    <a
                      href="#school-enquiry"
                      className="inline-flex items-center justify-center gap-1.5 w-full py-2.5 rounded-xl bg-[#F3F6F4] dark:bg-[#10261E] hover:bg-[#145C43] hover:text-white text-[#145C43] dark:text-[#8CD4B8] text-xs font-extrabold transition-colors"
                    >
                      Request This Model <ArrowRight className="w-3.5 h-3.5" />
                    </a>
                  </div>
                );
              })}
            </div>
          </section>

          {/* 3. INTERACTIVE CAMPUS ROLLOUT PLANNER */}
          <section className="bg-[#F3F6F4] dark:bg-[#0A1712] border-y border-[#DCE5E0] dark:border-[#1B332A] py-12 lg:py-16">
            <div className="container mx-auto px-4 sm:px-6">
              <div className="rounded-3xl bg-[#FFFFFF] dark:bg-[#0D1E18] border border-[#DCE5E0] dark:border-[#1E3B31] p-6 sm:p-8 lg:p-10 shadow-sm">
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
                  <div className="lg:col-span-6 space-y-5">
                    <div>
                      <span className="text-xs font-extrabold uppercase tracking-wider text-[#D97706] dark:text-[#FCD34D]">
                        Interactive Planner
                      </span>
                      <h2 className="text-2xl sm:text-3xl font-black text-[#253B35] dark:text-white mt-1">
                        Estimate Your School Setup
                      </h2>
                    </div>

                    <div className="space-y-2">
                      <div className="text-xs font-bold text-[#4E635D] dark:text-[#A9C2B8]">
                        1. Student Strength
                      </div>
                      <div className="grid grid-cols-3 gap-1.5 sm:gap-2">
                        {(["100-250", "250-600", "600+"] as const).map((s) => (
                          <button
                            key={s}
                            type="button"
                            onClick={() => setStrength(s)}
                            className={`py-2 px-1.5 sm:px-3 rounded-xl text-[11px] sm:text-xs font-bold border whitespace-nowrap transition-colors ${
                              strength === s
                                ? "bg-[#145C43] text-white border-[#145C43]"
                                : "bg-[#F3F6F4] dark:bg-[#0A1712] text-[#253B35] dark:text-[#E2ECE7] border-[#DCE5E0] dark:border-[#1E3B31]"
                            }`}
                          >
                            {s}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div className="space-y-2">
                      <div className="text-xs font-bold text-[#4E635D] dark:text-[#A9C2B8]">
                        2. Target Classes
                      </div>
                      <div className="grid grid-cols-3 gap-1.5 sm:gap-2">
                        {(["5-8", "5-10", "5-12"] as const).map((g) => (
                          <button
                            key={g}
                            type="button"
                            onClick={() => setGrades(g)}
                            className={`py-2 px-1.5 sm:px-3 rounded-xl text-[11px] sm:text-xs font-bold border whitespace-nowrap transition-colors ${
                              grades === g
                                ? "bg-[#145C43] text-white border-[#145C43]"
                                : "bg-[#F3F6F4] dark:bg-[#0A1712] text-[#253B35] dark:text-[#E2ECE7] border-[#DCE5E0] dark:border-[#1E3B31]"
                            }`}
                          >
                            Class {g}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div className="space-y-2">
                      <div className="text-xs font-bold text-[#4E635D] dark:text-[#A9C2B8]">
                        3. Learning Mode
                      </div>
                      <div className="grid grid-cols-2 gap-2">
                        <button
                          type="button"
                          onClick={() => setMode("school-lab")}
                          className={`py-2.5 px-3 rounded-xl text-xs font-bold border transition-colors ${
                            mode === "school-lab"
                              ? "bg-[#145C43] text-white border-[#145C43]"
                              : "bg-[#F3F6F4] dark:bg-[#0A1712] text-[#253B35] dark:text-[#E2ECE7] border-[#DCE5E0] dark:border-[#1E3B31]"
                          }`}
                        >
                          School Lab Only
                        </button>
                        <button
                          type="button"
                          onClick={() => setMode("hybrid")}
                          className={`py-2.5 px-3 rounded-xl text-xs font-bold border transition-colors ${
                            mode === "hybrid"
                              ? "bg-[#145C43] text-white border-[#145C43]"
                              : "bg-[#F3F6F4] dark:bg-[#0A1712] text-[#253B35] dark:text-[#E2ECE7] border-[#DCE5E0] dark:border-[#1E3B31]"
                          }`}
                        >
                          School + Home
                        </button>
                      </div>
                    </div>
                  </div>

                  <div className="lg:col-span-6 rounded-3xl bg-gradient-to-br from-[#145C43] to-[#0D4A36] text-white p-6 sm:p-8 space-y-5 border-b-4 border-b-[#F59E0B]">
                    <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#FEF3C7] text-[#92400E] text-[11px] font-extrabold">
                      Recommended Plan
                    </div>
                    <div className="space-y-3">
                      <div className="p-3.5 rounded-2xl bg-white/10 border border-white/15">
                        <div className="text-[11px] uppercase tracking-wider text-[#A7F3D0] font-bold">
                          Batches
                        </div>
                        <div className="text-base font-extrabold mt-0.5">
                          {plannerSummary.batches}
                        </div>
                      </div>
                      <div className="p-3.5 rounded-2xl bg-white/10 border border-white/15">
                        <div className="text-[11px] uppercase tracking-wider text-[#A7F3D0] font-bold">
                          Curriculum Scope
                        </div>
                        <div className="text-base font-extrabold mt-0.5">
                          {plannerSummary.tracksCount}
                        </div>
                      </div>
                      <div className="p-3.5 rounded-2xl bg-white/10 border border-white/15">
                        <div className="text-[11px] uppercase tracking-wider text-[#A7F3D0] font-bold">
                          Weekly Rhythm
                        </div>
                        <div className="text-base font-extrabold mt-0.5">
                          {plannerSummary.pace} • Zero Extra Hardware
                        </div>
                      </div>
                    </div>
                    <a
                      href="#school-enquiry"
                      className="inline-flex items-center justify-center gap-2 w-full py-3 rounded-xl bg-[#FEF3C7] text-[#92400E] hover:bg-[#FDE68A] text-sm font-extrabold transition-colors"
                    >
                      Get Custom School Proposal <ArrowRight className="w-4 h-4" />
                    </a>
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* 4. DELIVERABLES + TEACHER SHOWCASE + 5-STEP LAUNCH */}
          <section className="container mx-auto px-4 sm:px-6 py-12 lg:py-16 space-y-14">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
              <div className="lg:col-span-5 space-y-4">
                <span className="inline-block px-3 py-1 rounded-full bg-[#D1FAE5] dark:bg-[#064E3B] text-xs font-extrabold uppercase tracking-wider text-[#065F46] dark:text-[#6EE7B7]">
                  Faculty &amp; Lab Support
                </span>
                <h2 className="text-2xl sm:text-3xl font-black text-[#253B35] dark:text-white tracking-tight">
                  What Every Partner School Gets
                </h2>
                <div className="rounded-3xl p-2 bg-[#F3F6F4] dark:bg-[#0D1E18] border border-[#DCE5E0] dark:border-[#1E3B31]">
                  <img
                    src="/images/ngp/teacher-mentor.jpg"
                    alt="Teacher guiding school students on laptop"
                    className="w-full h-56 object-cover object-top rounded-2xl"
                  />
                </div>
                <div className="rounded-2xl p-4 bg-[#FFFFFF] dark:bg-[#0D1E18] border border-[#DCE5E0] dark:border-[#1E3B31] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 shadow-sm">
                  <div className="space-y-0.5">
                    <div className="text-[10px] font-extrabold uppercase tracking-wider text-[#059669] dark:text-[#6EE7B7]">
                      Co-Branded School Kit
                    </div>
                    <div className="text-xs font-bold text-[#253B35] dark:text-white">
                      Certificates, Lab Posters &amp; Parent Circulars
                    </div>
                  </div>
                  <NgpLogo layout="mono" className="[&_img]:h-12 shrink-0" />
                </div>
              </div>

              <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-4">
                {SCHOOL_DELIVERABLES.map((item) => {
                  const Icon = item.icon;
                  return (
                    <div
                      key={item.title}
                      className="rounded-2xl border border-[#DCE5E0] dark:border-[#1E3B31] bg-[#FFFFFF] dark:bg-[#0D1E18] p-4 sm:p-5 flex items-start gap-3.5 shadow-sm"
                    >
                      <div className={`w-10 h-10 rounded-xl dark:bg-[#10261E] flex items-center justify-center shrink-0 ${item.iconBg}`}>
                        <Icon className="w-5 h-5" />
                      </div>
                      <div>
                        <h3 className="text-sm sm:text-base font-extrabold text-[#253B35] dark:text-white">
                          {item.title}
                        </h3>
                        <p className="text-xs text-[#4E635D] dark:text-[#A9C2B8] mt-0.5">
                          {item.desc}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="space-y-6">
              <h2 className="text-2xl sm:text-3xl font-black text-center text-[#253B35] dark:text-white">
                <span className="underline decoration-[#F59E0B] decoration-4 underline-offset-4">
                  7-Day
                </span>{" "}
                School Launch
              </h2>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
                {ONBOARDING_STEPS.map((s) => (
                  <div
                    key={s.step}
                    className="rounded-2xl border border-[#DCE5E0] dark:border-[#1E3B31] bg-[#F3F6F4] dark:bg-[#0D1E18] p-4 sm:p-5 space-y-2"
                  >
                    <span className="inline-block text-xs font-black px-2.5 py-0.5 rounded-lg bg-[#145C43] text-white">
                      Step {s.step}
                    </span>
                    <h3 className="text-sm font-extrabold text-[#253B35] dark:text-white">
                      {s.title}
                    </h3>
                    <p className="text-xs text-[#4E635D] dark:text-[#A9C2B8]">
                      {s.desc}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </section>

          {/* 5. FORM & FAQ */}
          <section id="school-enquiry" className="scroll-mt-20 container mx-auto px-4 sm:px-6 pb-20">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
              <div className="lg:col-span-7 space-y-4">
                <div className="space-y-1">
                  <span className="text-xs font-extrabold uppercase tracking-wider text-[#059669] dark:text-[#6EE7B7]">
                    Campus Demo
                  </span>
                  <h2 className="text-2xl sm:text-3xl font-black text-[#253B35] dark:text-white tracking-tight">
                    Partner With Webory Skills
                  </h2>
                </div>

                <SchoolPartnerForm />
              </div>

              <div className="lg:col-span-5 space-y-4">
                <div className="space-y-1">
                  <span className="text-xs font-extrabold uppercase tracking-wider text-[#D97706] dark:text-[#FCD34D]">
                    FAQs
                  </span>
                  <h2 className="text-2xl font-black text-[#253B35] dark:text-white">
                    Principal Questions
                  </h2>
                </div>

                <div className="space-y-3">
                  {SCHOOL_ADMIN_FAQS.map((item, idx) => {
                    const isOpen = openFaq === idx;
                    return (
                      <div
                        key={item.q}
                        className="rounded-2xl border border-[#DCE5E0] dark:border-[#1E3B31] bg-[#FFFFFF] dark:bg-[#0D1E18] overflow-hidden"
                      >
                        <button
                          type="button"
                          onClick={() => setOpenFaq(isOpen ? null : idx)}
                          className="w-full flex items-center justify-between gap-3 p-4 text-left font-bold text-sm text-[#253B35] dark:text-white"
                        >
                          <span>{item.q}</span>
                          <ChevronDown
                            className={`w-4 h-4 text-[#145C43] shrink-0 transition-transform ${
                              isOpen ? "rotate-180" : ""
                            }`}
                          />
                        </button>
                        {isOpen && (
                          <div className="px-4 pb-4 text-xs sm:text-sm text-[#4E635D] dark:text-[#B5CCC3] border-t border-[#E3ECE7] dark:border-[#1E3B31] pt-3">
                            {item.a}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          </section>
        </main>

        <NgpFooter />
      </div>
    </div>
  );
}
