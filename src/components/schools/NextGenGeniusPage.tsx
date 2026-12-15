"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import dynamic from "next/dynamic";
import { useAuth } from "@/components/auth/session-provider";
import { NgpLogo } from "@/components/schools/NgpLogo";
import { NgpFooter } from "@/components/schools/NgpFooter";
import { JuniorCodeLab } from "@/components/schools/JuniorCodeLab";
import { GradeExplorer } from "@/components/schools/GradeExplorer";
import { SchoolPartnerForm } from "@/components/schools/SchoolPartnerForm";
import { KenzaOrbitalHub } from "@/components/schools/KenzaOrbitalHub";
import { KenzaJourneyStack } from "@/components/schools/KenzaJourneyStack";
import ScrollExpand from "./ScrollExpand";
import BorderGlow from "./BorderGlow";
import FlowingMenu from "./FlowingMenu";

const DitherVeil = dynamic(() => import("./DitherVeil"), {
  ssr: false,
  loading: () => <div className="w-full h-full bg-[#F4F8F6] dark:bg-[#0D1E18]" />,
});

const Lanyard = dynamic(() => import("./Lanyard"), {
  ssr: false,
  loading: () => <div className="w-full h-full bg-[#F4F8F6] dark:bg-[#0D1E18]" />,
});
import {
  Sun,
  Moon,
  Menu,
  X,
  GraduationCap,
  Users,
  Laptop,
  Layers,
  ShieldCheck,
  Code2,
  Sparkles,
  Award,
  Rocket,
  CheckCircle2,
  ArrowRight,
  ArrowUpRight,
  ChevronDown,
  Terminal,
  Cpu,
  User,
} from "lucide-react";

const CURRICULUM_PILLARS = [
  {
    icon: Code2,
    title: "Logic & Coding",
    desc: "Visual flowcharts, puzzles, and step-by-step problem solving.",
    href: "/viz",
    cta: "LogicRoom",
    accentBar: "border-t-4 border-t-[#10B981]",
    iconBg: "bg-[#ECFDF5] text-[#059669] dark:bg-[#064E3B]/60 dark:text-[#6EE7B7]",
  },
  {
    icon: Terminal,
    title: "Python Lab",
    desc: "Clean Python scripts with real classroom mini-projects.",
    href: "/playground",
    cta: "DevLab IDE",
    accentBar: "border-t-4 border-t-[#F59E0B]",
    iconBg: "bg-[#FEF3C7] text-[#D97706] dark:bg-[#78350F]/40 dark:text-[#FCD34D]",
  },
  {
    icon: Cpu,
    title: "AI Literacy",
    desc: "Safe AI concepts and smart prompting for daily study.",
    href: "/ai-weboryskills",
    cta: "AI Buddy",
    accentBar: "border-t-4 border-t-[#0EA5E9]",
    iconBg: "bg-[#E0F2FE] text-[#0284C7] dark:bg-[#0C4A6E]/50 dark:text-[#7DD3FC]",
  },
  {
    icon: Layers,
    title: "Live Projects",
    desc: "Websites, calculators, and school exhibition builds.",
    href: "/hackathons",
    cta: "Hackathons",
    accentBar: "border-t-4 border-t-[#145C43]",
    iconBg: "bg-[#E6F4EE] text-[#145C43] dark:bg-[#10261E] dark:text-[#8CD4B8]",
  },
];

const SCHOOL_FAQS = [
  {
    q: "Do students need expensive laptops?",
    a: "No. Our cloud lab runs in any standard browser on school PCs, laptops, or tablets.",
  },
  {
    q: "Is it aligned with CBSE, ICSE, and NEP 2020?",
    a: "Yes. Modules reinforce Class 5–12 Computer, IT, and AI practicals.",
  },
  {
    q: "Is the AI Study Buddy safe for kids?",
    a: "Yes—100% ad-free with hint-first guidance instead of direct copy-paste.",
  },
  {
    q: "How do schools join?",
    a: "Submit the form on the left to schedule a campus demo and 7-day batch setup.",
  },
];

export function NextGenGeniusPage() {
  const { user } = useAuth();
  const [isDark, setIsDark] = useState(false);
  const [mounted, setMounted] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [openFaq, setOpenFaq] = useState<number | null>(0);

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
    { href: "#home", label: "Home" },
    { href: "/nextgen-school-technology/about", label: "About" },
    { href: "/nextgen-school-technology/program", label: "Program" },
    { href: "/nextgen-school-technology/benefits", label: "Benefits" },
    { href: "/nextgen-school-technology/student-hub", label: "Student Hub" },
    { href: "/nextgen-school-technology/for-school", label: "For School" },
  ];

  return (
    <div className={isDark ? "dark" : ""}>
      <div className="min-h-screen flex flex-col bg-[#FFFFFF] dark:bg-[#081410] text-[#253B35] dark:text-[#EEF3F0] transition-colors duration-300 relative overflow-x-clip">
        {/* Standalone Header */}
        <header className="sticky top-0 z-40 bg-[#FFFFFF]/95 dark:bg-[#081410]/95 backdrop-blur-md border-b border-[#E3ECE7] dark:border-[#1B332A]">
          <div className="container mx-auto px-4 sm:px-6 h-16 md:h-[74px] flex items-center justify-between gap-3">
            <Link href="/nextgen-school-technology" className="min-w-0">
              <NgpLogo />
            </Link>

            <nav className="hidden lg:flex items-center gap-5 xl:gap-6 text-sm font-semibold text-[#4E635D] dark:text-[#B9CFC6]">
              {navItems.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  className="hover:text-[#145C43] dark:hover:text-white transition-colors whitespace-nowrap"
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
                href="#join-ngp"
                className="hidden sm:inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#145C43] hover:bg-[#0F4633] text-white text-xs sm:text-sm font-bold shadow-sm transition-colors whitespace-nowrap"
              >
                Enquire Now
                <ArrowRight className="w-3.5 h-3.5" />
              </a>

              <button
                type="button"
                onClick={() => setMobileMenuOpen((prev) => !prev)}
                aria-label="Toggle Menu"
                className="lg:hidden inline-flex items-center justify-center w-9 h-9 rounded-xl border border-[#DCE5E0] dark:border-[#1E3B31] bg-[#F3F6F4] dark:bg-[#0F211B] text-[#253B35] dark:text-white"
              >
                {mobileMenuOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
              </button>
            </div>
          </div>

          {mobileMenuOpen && (
            <div className="lg:hidden border-t border-[#E3ECE7] dark:border-[#1B332A] bg-[#FFFFFF] dark:bg-[#081410] px-4 py-4 space-y-3">
              <div className="grid grid-cols-2 gap-2">
                {navItems.map((item) => (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setMobileMenuOpen(false)}
                    className="px-3 py-2.5 rounded-xl bg-[#F3F6F4] dark:bg-[#0F211B] text-xs font-bold text-[#253B35] dark:text-[#E2ECE7] hover:text-[#145C43]"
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
                  href="#join-ngp"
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
          <section id="home" className="scroll-mt-20 relative bg-[#FFFFFF] dark:bg-[#081410] overflow-hidden">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -top-24 -right-24 w-[420px] sm:w-[540px] h-[420px] sm:h-[540px] rounded-full bg-[#ECFDF5] dark:bg-[#0F211B] opacity-80"
            />

            <div className="container relative z-10 mx-auto px-4 sm:px-6 pt-8 pb-16 sm:pt-12 lg:pt-14 lg:pb-24">
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
                {/* Left Content — Short & High-Contrast */}
                <div className="lg:col-span-6 space-y-5">
                  <div className="inline-flex flex-wrap items-center gap-2 px-3 py-1.5 rounded-full bg-[#FEF3C7] dark:bg-[#78350F]/40 border border-[#FDE68A] dark:border-[#92400E]">
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#145C43] text-white text-[10px] font-extrabold">
                      <GraduationCap className="w-3 h-3" /> CLASS 5 – 12
                    </span>
                    <span className="text-[11px] font-extrabold text-[#92400E] dark:text-[#FCD34D] tracking-wide">
                      KENZA SCHOOL OF FUTURE SKILLS
                    </span>
                  </div>

                  <p className="text-[11px] sm:text-xs font-extrabold uppercase tracking-[0.14em] text-[#059669] dark:text-[#6EE7B7]">
                    A SCHOOL TECHNOLOGY INITIATIVE BY WEBORY SKILLS
                  </p>

                  <h1 className="text-3xl sm:text-5xl lg:text-[54px] font-black tracking-tight text-[#253B35] dark:text-white leading-[1.08]">
                    Learn Smart.{" "}
                    <span className="px-2 rounded-xl bg-[#D1FAE5] text-[#065F46] dark:bg-[#064E3B] dark:text-[#6EE7B7]">
                      Think Big.
                    </span>{" "}
                    <span className="relative inline-block text-[#145C43] dark:text-[#FCD34D]">
                      Build the Future.
                      <svg
                        aria-hidden="true"
                        viewBox="0 0 260 14"
                        className="w-full h-3 mt-0.5 text-[#F59E0B]"
                        fill="none"
                      >
                        <path
                          d="M3 10C72 3 185 3 257 10"
                          stroke="currentColor"
                          strokeWidth="4.5"
                          strokeLinecap="round"
                        />
                      </svg>
                    </span>
                  </h1>

                  <p className="text-sm sm:text-base text-[#4E635D] dark:text-[#B5CCC3] leading-relaxed max-w-lg">
                    Hands-on <strong className="text-[#145C43] dark:text-[#6EE7B7]">Coding, Python &amp; AI</strong> built specially for school classrooms—zero heavy setup, real student projects.
                  </p>

                  <div className="flex flex-col sm:flex-row flex-wrap items-stretch sm:items-center gap-3 pt-1">
                    <a
                      href="#try-lab"
                      className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl bg-[#145C43] hover:bg-[#0F4633] text-white font-bold text-sm sm:text-base shadow-md shadow-[#145C43]/20 transition-colors"
                    >
                      Try Live Coding Lab
                      <ArrowRight className="w-4 h-4" />
                    </a>
                    <Link
                      href="/nextgen-school-technology/for-school"
                      className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl bg-[#FEF3C7] dark:bg-[#78350F]/40 border border-[#F59E0B]/40 text-[#92400E] dark:text-[#FCD34D] hover:bg-[#FDE68A] font-bold text-sm sm:text-base transition-colors"
                    >
                      Partner Your School
                    </Link>
                  </div>
                </div>

                {/* Right Student Photo */}
                <div className="lg:col-span-6">
                  <div className="relative mx-auto max-w-lg lg:max-w-none pb-6 sm:pb-0">
                    <div className="rounded-3xl overflow-hidden border-4 border-[#FFFFFF] dark:border-[#1B332A] shadow-xl bg-[#F3F6F4] dark:bg-[#0D1E18]">
                      <img
                        src="/images/ngp/hero-students.jpg"
                        alt="School students in neat uniforms with Webory logo"
                        className="w-full h-[260px] sm:h-[360px] lg:h-[400px] object-cover object-top"
                      />
                    </div>

                    <div className="sm:absolute sm:-bottom-5 sm:left-6 sm:right-auto mt-3 sm:mt-0 bg-[#FFFFFF] dark:bg-[#0D1E18] border-l-4 border-l-[#F59E0B] border border-[#DCE5E0] dark:border-[#1E3B31] rounded-2xl px-4 py-3 shadow-lg flex items-center gap-3">
                      <div className="w-10 h-10 rounded-xl bg-[#145C43] text-white flex items-center justify-center shrink-0">
                        <Code2 className="w-5 h-5" />
                      </div>
                      <div className="leading-snug min-w-0">
                        <div className="text-xs font-black tracking-wider text-[#253B35] dark:text-white">
                          LEARN • CREATE • INNOVATE
                        </div>
                        <div className="text-[11px] font-semibold text-[#059669] dark:text-[#6EE7B7]">
                          Coding • Python • AI • Real Student Projects
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* 2. FLOATING 4-PILLAR QUICK HIGHLIGHTS BAR */}
          <section className="relative z-20 container mx-auto px-4 sm:px-6 -mt-6 mb-12 sm:mb-14">
            <div className="rounded-2xl bg-[#F3F6F4] dark:bg-[#0D1E18] border border-[#DCE5E0] dark:border-[#1E3B31] border-t-4 border-t-[#10B981] shadow-sm p-4 sm:p-6">
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
                {[
                  { icon: Users, title: "Class 5 – 12", sub: "Age-Wise Tracks", color: "text-[#059669] bg-[#ECFDF5]" },
                  { icon: Laptop, title: "Cloud IDE", sub: "No Software Setup", color: "text-[#D97706] bg-[#FEF3C7]" },
                  { icon: Layers, title: "Real Builds", sub: "Live Student Projects", color: "text-[#0284C7] bg-[#E0F2FE]" },
                  { icon: ShieldCheck, title: "100% Safe", sub: "Ad-Free Learning", color: "text-[#145C43] bg-[#E6F4EE]" },
                ].map((item) => {
                  const Icon = item.icon;
                  return (
                    <div key={item.title} className="flex items-center gap-3.5">
                      <div className={`w-11 h-11 rounded-xl flex items-center justify-center shrink-0 dark:bg-[#10261E] ${item.color}`}>
                        <Icon className="w-5 h-5" />
                      </div>
                      <div className="min-w-0">
                        <div className="text-sm sm:text-base font-extrabold text-[#253B35] dark:text-white leading-tight">
                          {item.title}
                        </div>
                        <div className="text-xs text-[#4E635D] dark:text-[#A9C2B8]">
                          {item.sub}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </section>

          {/* 3. OVERVIEW SPLIT SECTION */}
          <section id="overview" className="scroll-mt-20 container mx-auto px-4 sm:px-6 py-10 lg:py-16">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
              <div className="lg:col-span-6">
                <div className="relative rounded-3xl p-2 bg-[#F3F6F4] dark:bg-[#0D1E18] border border-[#DCE5E0] dark:border-[#1E3B31]">
                  <img
                    src="/images/ngp/computer-lab.jpg"
                    alt="School students collaborating happily in a bright computer lab"
                    className="w-full h-[230px] sm:h-[320px] lg:h-[340px] object-cover rounded-2xl"
                  />
                  <div className="mt-2 px-3 py-2 flex flex-wrap items-center justify-between gap-2 text-xs font-bold">
                    <span className="text-[#4E635D] dark:text-[#A9C2B8]">Interactive School Computer Labs</span>
                    <span className="px-2.5 py-0.5 rounded-full bg-[#D1FAE5] text-[#065F46] dark:bg-[#064E3B] dark:text-[#6EE7B7]">
                      NEP 2020 Ready
                    </span>
                  </div>
                </div>
              </div>

              <div className="lg:col-span-6 space-y-5">
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#FEF3C7] dark:bg-[#78350F]/40 text-xs font-extrabold text-[#92400E] dark:text-[#FCD34D]">
                  Inside Our Initiative
                </span>

                <h2 className="text-2xl sm:text-4xl font-black tracking-tight text-[#253B35] dark:text-white leading-tight">
                  Empowering School Minds{" "}
                  <span className="underline decoration-[#F59E0B] decoration-4 underline-offset-4">
                    Beyond Textbooks
                  </span>
                </h2>

                <p className="text-sm sm:text-base text-[#4E635D] dark:text-[#B5CCC3] leading-relaxed">
                  Turn traditional computer periods into a creative lab where students build real digital projects.
                </p>

                <ul className="space-y-3 pt-1">
                  {[
                    "Builds logic, math application, and early tech confidence",
                    "Supports CBSE, ICSE & State Board CS/AI practicals",
                    "Fits smoothly into regular school timetables",
                  ].map((point) => (
                    <li
                      key={point}
                      className="flex items-center gap-3 text-sm sm:text-base font-semibold text-[#253B35] dark:text-[#E2ECE7]"
                    >
                      <CheckCircle2 className="w-5 h-5 text-[#10B981] shrink-0" />
                      <span>{point}</span>
                    </li>
                  ))}
                </ul>

                <div className="pt-1">
                  <Link
                    href="/nextgen-school-technology/about"
                    className="inline-flex items-center gap-2 text-sm font-extrabold text-[#145C43] dark:text-[#6EE7B7] hover:underline"
                  >
                    Read Full About (What We Do &amp; Don&apos;t Do)
                    <ArrowRight className="w-4 h-4" />
                  </Link>
                </div>
              </div>
            </div>
          </section>

          {/* 4. FOUR COLOR-CODED CORE MODULES */}
          <section id="curriculum" className="scroll-mt-20 container mx-auto px-4 sm:px-6 py-12 lg:py-16">
            <div className="text-center max-w-xl mx-auto mb-10 space-y-2">
              <span className="inline-block px-3 py-1 rounded-full bg-[#E0F2FE] dark:bg-[#0C4A6E]/50 text-[11px] font-extrabold uppercase tracking-wider text-[#0284C7] dark:text-[#7DD3FC]">
                Core Skill Pillars
              </span>
              <h2 className="text-2xl sm:text-4xl font-black text-[#253B35] dark:text-white tracking-tight">
                Four Foundations for{" "}
                <span className="text-[#145C43] dark:text-[#6EE7B7]">Young Creators</span>
              </h2>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
              {CURRICULUM_PILLARS.map((item) => {
                const Icon = item.icon;
                return (
                  <BorderGlow
                    key={item.title}
                    edgeSensitivity={30}
                    glowColor={isDark ? "155 75 55" : "158 65 42"}
                    backgroundColor={isDark ? "#0D1E18" : "#FFFFFF"}
                    borderRadius={18}
                    glowRadius={32}
                    glowIntensity={0.9}
                    coneSpread={26}
                    animated={false}
                    colors={["#10B981", "#F59E0B", "#0EA5E9"]}
                    fillOpacity={0.35}
                    className="h-full hover:-translate-y-0.5 transition-transform"
                  >
                    <Link
                      href={item.href}
                      className={`group h-full p-6 text-center flex flex-col justify-between gap-4 ${item.accentBar}`}
                    >
                      <div className="space-y-3">
                        <div className={`w-12 h-12 rounded-2xl ${item.iconBg} flex items-center justify-center mx-auto`}>
                          <Icon className="w-6 h-6" />
                        </div>
                        <h3 className="text-base sm:text-lg font-extrabold text-[#253B35] dark:text-white">
                          {item.title}
                        </h3>
                        <p className="text-xs sm:text-sm text-[#4E635D] dark:text-[#A9C2B8]">
                          {item.desc}
                        </p>
                      </div>
                      <span className="inline-flex items-center justify-center gap-1 text-xs font-extrabold text-[#145C43] dark:text-[#6EE7B7]">
                        {item.cta} <ArrowUpRight className="w-3.5 h-3.5" />
                      </span>
                    </Link>
                  </BorderGlow>
                );
              })}
            </div>
          </section>

          {/* ORBITAL SKILL ECOSYSTEM HUB */}
          <KenzaOrbitalHub />

          {/* VISUAL GALLERY STRIP */}
          <section className="container mx-auto px-4 sm:px-6 pb-12 lg:pb-16">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              {[
                {
                  img: "/images/ngp/teacher-mentor.jpg",
                  tag: "Teacher Guided",
                  title: "Interactive Classroom Mentorship",
                  tagClass: "bg-[#D1FAE5] text-[#065F46]",
                },
                {
                  img: "/images/ngp/tech-exhibition.jpg",
                  tag: "Tech Showcase",
                  title: "School Project Exhibitions",
                  tagClass: "bg-[#FEF3C7] text-[#92400E]",
                },
                {
                  img: "/images/ngp/student-home-coding.jpg",
                  tag: "Anytime Practice",
                  title: "Safe Home Coding Studio",
                  tagClass: "bg-[#E0F2FE] text-[#0284C7]",
                },
              ].map((card) => (
                <div
                  key={card.title}
                  className="group rounded-3xl overflow-hidden bg-[#FFFFFF] dark:bg-[#0D1E18] border border-[#DCE5E0] dark:border-[#1E3B31] shadow-sm"
                >
                  <div className="overflow-hidden">
                    <img
                      src={card.img}
                      alt={card.title}
                      className="w-full h-52 object-cover object-top group-hover:scale-105 transition-transform duration-300"
                    />
                  </div>
                  <div className="p-4 flex items-center justify-between gap-2">
                    <h3 className="text-sm font-extrabold text-[#253B35] dark:text-white">
                      {card.title}
                    </h3>
                    <span className={`shrink-0 text-[10px] font-extrabold px-2.5 py-1 rounded-full ${card.tagClass}`}>
                      {card.tag}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* INTERACTIVE SCROLL EXPAND SHOWCASE */}
          <section className="container mx-auto px-4 sm:px-6 pb-12 lg:pb-16">
            <div className="rounded-3xl overflow-hidden border border-[#DCE5E0] dark:border-[#1E3B31] bg-[#0B2219] shadow-md h-[420px] sm:h-[520px] relative">
              <ScrollExpand
                src="/images/ngp/tech-exhibition.jpg"
                alt="School students showcasing Kenza School of Future Skills coding and AI builds"
                title="Built for Schools"
                scrollHint="Scroll inside the frame"
                startWidth={42}
                startHeight={58}
                startRadius={24}
                endRadius={0}
                mediaZoom={1.35}
                scrollDistance={1.2}
                holdDistance={0.35}
                smoothing={0.1}
                overlayScrim={0.45}
                enabled
              >
                <div className="max-w-xl space-y-2.5">
                  <span className="inline-block px-3 py-1 rounded-full bg-[#FEF3C7] text-[#92400E] text-[11px] font-extrabold uppercase tracking-wider">
                    Class 5 – 12 Innovation
                  </span>
                  <h2 className="text-2xl sm:text-4xl font-black text-white drop-shadow">
                    Every Classroom, An Innovation Studio
                  </h2>
                  <p className="text-xs sm:text-base text-white/90 leading-relaxed">
                    Hands-on Python, web design, and safe AI projects inside your school timetable.
                  </p>
                </div>
              </ScrollExpand>
            </div>
          </section>

          {/* 5. FOREST GREEN TRUST BANNER */}
          <section id="benefits" className="scroll-mt-20 container mx-auto px-4 sm:px-6 py-4">
            <div className="rounded-3xl bg-gradient-to-r from-[#145C43] via-[#106B4C] to-[#0D4A36] text-white px-5 py-7 sm:px-10 sm:py-10 shadow-md border-b-4 border-b-[#F59E0B]">
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
                <div className="lg:col-span-5 flex items-start gap-4">
                  <div className="w-12 h-12 rounded-2xl bg-[#FEF3C7]/20 flex items-center justify-center shrink-0">
                    <Award className="w-6 h-6 text-[#FDE68A]" />
                  </div>
                  <div className="space-y-1.5">
                    <h2 className="text-xl sm:text-2xl font-black tracking-tight leading-snug">
                      Loved by Students.{" "}
                      <span className="text-[#FDE68A]">Trusted by Schools.</span>
                    </h2>
                    <p className="text-xs sm:text-sm text-white/85">
                      Guided mentorship, cloud labs, and verifiable student outcomes.
                    </p>
                  </div>
                </div>

                <div className="lg:col-span-7 grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4">
                  {[
                    { icon: Users, label: "Mentors", href: "/mentorship" },
                    { icon: Laptop, label: "Cloud Labs", href: "/playground" },
                    { icon: Award, label: "Certificates", href: "/verify-certificate" },
                    { icon: Rocket, label: "Hackathons", href: "/hackathons" },
                  ].map((pillar) => {
                    const Icon = pillar.icon;
                    return (
                      <Link
                        key={pillar.label}
                        href={pillar.href}
                        className="rounded-2xl bg-white/10 hover:bg-white/20 border border-white/15 p-4 text-center flex flex-col items-center gap-2 transition-colors"
                      >
                        <Icon className="w-6 h-6 text-[#FDE68A]" />
                        <span className="text-xs font-bold">{pillar.label}</span>
                      </Link>
                    );
                  })}
                </div>
              </div>
            </div>
          </section>

          {/* STICKY STACKING LEARNING JOURNEY */}
          <KenzaJourneyStack />

          {/* 6. GRADE-WISE PATHWAY + LIVE COURSES */}
          <section id="tracks" className="container mx-auto px-4 sm:px-6 py-12 lg:py-16">
            <div className="text-center max-w-xl mx-auto mb-10 space-y-2">
              <span className="inline-block px-3 py-1 rounded-full bg-[#D1FAE5] dark:bg-[#064E3B] text-[11px] font-extrabold uppercase tracking-wider text-[#065F46] dark:text-[#6EE7B7]">
                Class 5 – 12 Pathway
              </span>
              <h2 className="text-2xl sm:text-4xl font-black text-[#253B35] dark:text-white tracking-tight">
                Pick Your Grade Track
              </h2>
            </div>

            <div className="mb-10 rounded-3xl overflow-hidden border border-[#DCE5E0] dark:border-[#1E3B31] shadow-sm h-[340px] sm:h-[420px] relative">
              <FlowingMenu
                items={[
                  {
                    link: "/nextgen-school-technology/program?grade=5-7",
                    text: "Foundation (5–7)",
                    marquee: "Logic • HTML/CSS • First Python",
                    meta: "Class 5–7",
                    image: "/images/ngp/student-home-coding.jpg",
                  },
                  {
                    link: "/nextgen-school-technology/program?grade=8-10",
                    text: "Builders (8–10)",
                    marquee: "Python 3 • JavaScript • AI Literacy",
                    meta: "Class 8–10",
                    image: "/images/ngp/computer-lab.jpg",
                  },
                  {
                    link: "/nextgen-school-technology/program?grade=11-12",
                    text: "Innovators (11–12)",
                    marquee: "Data • SQL • APIs • Applied AI",
                    meta: "Class 11–12",
                    image: "/images/ngp/tech-exhibition.jpg",
                  },
                  {
                    link: "/nextgen-school-technology/for-school",
                    text: "Partner Schools",
                    marquee: "7-Day Campus Setup • Teacher Support",
                    meta: "For Schools",
                    image: "/images/ngp/school-campus.jpg",
                  },
                ]}
                speed={60}
                stretch={0.6}
                magnet={0.25}
                followCursor={0.4}
                textColor={isDark ? "#EEF3F0" : "#145C43"}
                bgColor={isDark ? "#0D1E18" : "#FFFFFF"}
                marqueeBgColor={isDark ? "#6EE7B7" : "#145C43"}
                marqueeTextColor={isDark ? "#081410" : "#FFFFFF"}
                borderColor={isDark ? "rgba(140, 212, 184, 0.18)" : "rgba(20, 92, 67, 0.14)"}
                direction="left"
                duration={0.5}
                bandInset={0}
                bandRadius={0}
                carryContent={false}
                dividers
                dimInactive={false}
                align="center"
                showIndex
                showArrow
                imageShape="pill"
                intro
                ariaLabel="Kenza School of Future Skills Grade Programs"
              />
            </div>

            <GradeExplorer />
          </section>

          {/* 7. LIVE FUNCTIONAL SANDBOX */}
          <section id="try-lab" className="container mx-auto px-4 sm:px-6 py-10 lg:py-14">
            <div className="text-center max-w-xl mx-auto mb-10 space-y-2">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#FEF3C7] dark:bg-[#78350F]/40 text-[11px] font-extrabold uppercase tracking-wider text-[#92400E] dark:text-[#FCD34D]">
                <Sparkles className="w-3.5 h-3.5" /> Interactive Cloud Lab
              </span>
              <h2 className="text-2xl sm:text-4xl font-black text-[#253B35] dark:text-white tracking-tight">
                Run Your First Code{" "}
                <span className="underline decoration-[#10B981] decoration-4 underline-offset-4">
                  Right Here
                </span>
              </h2>
            </div>

            <JuniorCodeLab />

            {/* Student Practice Hub Quick Launch Grid */}
            <div className="mt-8 rounded-3xl bg-[#F3F6F4] dark:bg-[#0D1E18] border border-[#DCE5E0] dark:border-[#1E3B31] p-5 sm:p-7 space-y-5">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <span className="text-[11px] font-extrabold uppercase tracking-wider text-[#059669] dark:text-[#6EE7B7]">
                    All-in-One Student Toolkit
                  </span>
                  <h3 className="text-lg sm:text-2xl font-black text-[#253B35] dark:text-white">
                    Practicals, Projects, Quizzes &amp; Notes
                  </h3>
                </div>
                <Link
                  href="/nextgen-school-technology/student-hub"
                  className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-[#145C43] hover:bg-[#0F4633] text-white text-xs sm:text-sm font-bold shrink-0 transition-colors w-fit"
                >
                  Open Student Hub <ArrowRight className="w-4 h-4" />
                </Link>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
                {[
                  { tab: "practicals", title: "Board Practicals", sub: "CBSE & ICSE Labs", badge: "Run Live" },
                  { tab: "projects", title: "Starter Projects", sub: "Editable Apps", badge: "6 Kits" },
                  { tab: "quizzes", title: "5-Min Quizzes", sub: "Earn XP & Streak", badge: "+25 XP" },
                  { tab: "ai", title: "AI Study Buddy", sub: "Hint-First Tutor", badge: "Safe AI" },
                  { tab: "cheatsheets", title: "Cheat Sheets", sub: "2-Min Revision", badge: "Printable" },
                  { tab: "showcase", title: "Student Builds", sub: "Peer Creations", badge: "Inspire" },
                ].map((tool) => (
                  <Link
                    key={tool.tab}
                    href={`/nextgen-school-technology/student-hub?tab=${tool.tab}`}
                    className="group rounded-2xl bg-[#FFFFFF] dark:bg-[#081410] border border-[#DCE5E0] dark:border-[#1E3B31] hover:border-[#145C43] p-4 space-y-1.5 transition-all hover:-translate-y-0.5"
                  >
                    <span className="inline-block px-2 py-0.5 rounded-full bg-[#D1FAE5] dark:bg-[#064E3B] text-[#065F46] dark:text-[#6EE7B7] text-[9px] font-extrabold">
                      {tool.badge}
                    </span>
                    <div className="text-xs sm:text-sm font-extrabold text-[#253B35] dark:text-white group-hover:text-[#145C43] dark:group-hover:text-[#6EE7B7]">
                      {tool.title}
                    </div>
                    <div className="text-[11px] text-[#4E635D] dark:text-[#A9C2B8]">
                      {tool.sub}
                    </div>
                  </Link>
                ))}
              </div>
            </div>
          </section>

          {/* 7B. INTERACTIVE 3D STUDENT TECH PASS */}
          <section className="container mx-auto px-4 sm:px-6 py-10 lg:py-14">
            <div className="rounded-3xl bg-[#F3F6F4] dark:bg-[#0D1E18] border border-[#DCE5E0] dark:border-[#1E3B31] overflow-hidden">
              <div className="grid grid-cols-1 lg:grid-cols-12 items-center">
                <div className="lg:col-span-6 p-6 sm:p-10 space-y-5">
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#FEF3C7] dark:bg-[#78350F]/40 text-xs font-extrabold text-[#92400E] dark:text-[#FCD34D]">
                    <Award className="w-3.5 h-3.5" /> Official Student Tech Pass
                  </span>
                  <h2 className="text-2xl sm:text-4xl font-black text-[#253B35] dark:text-white tracking-tight leading-tight">
                    Every Young Innovator Gets a{" "}
                    <span className="text-[#145C43] dark:text-[#6EE7B7]">
                      Verified Identity
                    </span>
                  </h2>
                  <p className="text-sm sm:text-base text-[#4E635D] dark:text-[#B5CCC3] max-w-lg leading-relaxed">
                    Track coding labs, showcase school exhibition builds, and earn QR-verified credentials across Classes 5 to 12.
                  </p>
                  <ul className="space-y-2.5 text-xs sm:text-sm font-semibold text-[#253B35] dark:text-[#E2ECE7]">
                    {[
                      "Unified student pass for cloud labs & tech exhibitions",
                      "QR-verified achievement portfolio backed by Webory Skills",
                      "Interactive 3D preview — drag to swing or click to flip!",
                    ].map((point) => (
                      <li key={point} className="flex items-center gap-2.5">
                        <CheckCircle2 className="w-4 h-4 text-[#10B981] shrink-0" />
                        <span>{point}</span>
                      </li>
                    ))}
                  </ul>
                  <div className="pt-1 flex flex-wrap gap-3">
                    <Link
                      href="/nextgen-school-technology/signup"
                      className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-[#145C43] hover:bg-[#0F4633] text-white text-sm font-bold transition-colors"
                    >
                      Get Student Pass <ArrowRight className="w-4 h-4" />
                    </Link>
                    <Link
                      href="/nextgen-school-technology/benefits"
                      className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-[#FFFFFF] dark:bg-[#081410] border border-[#DCE5E0] dark:border-[#1E3B31] text-[#253B35] dark:text-white hover:border-[#145C43] text-sm font-bold transition-colors"
                    >
                      View Credentials
                    </Link>
                  </div>
                </div>

                <div className="lg:col-span-6 p-4 sm:p-6">
                  <div className="relative w-full h-[480px] sm:h-[600px] rounded-3xl overflow-hidden bg-gradient-to-b from-[#FFFFFF] via-[#ECFDF5] to-[#DCECE4] dark:from-[#0B2219] dark:via-[#0D2A1F] dark:to-[#081410] border border-[#DCE5E0] dark:border-[#1E3B31] shadow-inner">
                    <Lanyard
                      frontImage="/images/ngp/ngp-card-front.png"
                      backImage="/images/ngp/ngp-card-back.png"
                      strapImage="/images/ngp/ngp-lanyard-band.png"
                      imageFit="cover"
                      cardColor="#ffffff"
                      orientation="portrait"
                      finish="glossy"
                      cornerRadius={0.3}
                      size={0.6}
                      anchor="center"
                      strapLength={0.5}
                      strapColor="#145C43"
                      strapWidth={0.65}
                      metal="silver"
                      gravity={1}
                      damping={0.5}
                      elasticity={0.5}
                      breeze={0.5}
                      interactive
                      intro
                    />
                    <div className="pointer-events-none absolute bottom-3 left-1/2 -translate-x-1/2 inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-[#081410]/75 backdrop-blur-sm text-white text-[11px] font-bold whitespace-nowrap">
                      <Sparkles className="w-3.5 h-3.5 text-[#FCD34D]" />
                      Drag to Swing • Click Card to Flip
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* 8. SCHOOL CAMPUS PARTNER SPOTLIGHT */}
          <section id="schools-campus" className="scroll-mt-20 container mx-auto px-4 sm:px-6 py-10 lg:py-14">
            <div className="rounded-3xl bg-[#F3F6F4] dark:bg-[#0D1E18] border border-[#DCE5E0] dark:border-[#1E3B31] border-l-4 border-l-[#145C43] overflow-hidden">
              <div className="grid grid-cols-1 lg:grid-cols-12 items-center">
                <div className="lg:col-span-5 p-5 pb-0 lg:p-6">
                  <div className="relative w-full h-[320px] sm:h-[420px] lg:h-[460px] rounded-2xl overflow-hidden border border-[#DCE5E0] dark:border-[#1E3B31] shadow-sm bg-[#145C43]">
                    <DitherVeil
                      src="/images/ngp/school-campus.jpg"
                      pattern="floyd"
                      pixelSize={2}
                      inkColor={isDark ? "#081410" : "#145C43"}
                      paperColor={isDark ? "#6EE7B7" : "#F4F1EA"}
                      revealRadius={200}
                      softness={0.6}
                      linger={1}
                      fit="cover"
                      rimColor="#F59E0B"
                      palette="duotone"
                      levels={2}
                      contrast={1.15}
                      brightness={0}
                      rim={0.12}
                      reverse={false}
                      wander={false}
                      clickBurst
                    />
                    <div className="pointer-events-none absolute bottom-3 left-3 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#081410]/75 backdrop-blur-sm text-white text-[11px] font-bold">
                      <Sparkles className="w-3.5 h-3.5 text-[#FCD34D]" />
                      Hover or Click to Reveal
                    </div>
                  </div>
                </div>
                <div className="lg:col-span-7 p-6 sm:p-10 space-y-4">
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#D1FAE5] dark:bg-[#064E3B] text-xs font-extrabold text-[#065F46] dark:text-[#6EE7B7]">
                    <GraduationCap className="w-3.5 h-3.5" /> Campus Collaboration
                  </span>
                  <h2 className="text-2xl sm:text-3xl font-black text-[#253B35] dark:text-white tracking-tight">
                    Launch Tech Labs Across Your School
                  </h2>
                  <p className="text-sm sm:text-base text-[#4E635D] dark:text-[#B5CCC3] max-w-lg">
                    Structured coding, AI workshops, teacher support, and annual exhibitions inside your timetable.
                  </p>
                  <div className="pt-1 flex flex-wrap gap-3">
                    <a
                      href="#join-ngp"
                      className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-[#145C43] hover:bg-[#0F4633] text-white text-sm font-bold transition-colors"
                    >
                      Book Campus Demo
                      <ArrowRight className="w-4 h-4" />
                    </a>
                    <Link
                      href="/nextgen-school-technology/for-school"
                      className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-[#FFFFFF] dark:bg-[#0D1E18] border border-[#DCE5E0] dark:border-[#1E3B31] text-[#253B35] dark:text-white hover:border-[#145C43] text-sm font-bold transition-colors"
                    >
                      Explore School Partnership
                    </Link>
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* 9. ENQUIRY FORM & FAQ */}
          <section id="join-ngp" className="container mx-auto px-4 sm:px-6 pt-8 pb-20">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
              <div className="lg:col-span-7 space-y-4">
                <div className="space-y-1">
                  <span className="text-xs font-extrabold uppercase tracking-wider text-[#059669] dark:text-[#6EE7B7]">
                    Quick Enquiry
                  </span>
                  <h2 className="text-2xl sm:text-3xl font-black text-[#253B35] dark:text-white tracking-tight">
                    Start Your School or Student Journey
                  </h2>
                </div>

                <SchoolPartnerForm />
              </div>

              <div className="lg:col-span-5 space-y-4">
                <div className="space-y-1">
                  <span className="text-xs font-extrabold uppercase tracking-wider text-[#D97706] dark:text-[#FCD34D]">
                    Quick Answers
                  </span>
                  <h2 className="text-2xl font-black text-[#253B35] dark:text-white">
                    Common Questions
                  </h2>
                </div>

                <div className="space-y-3">
                  {SCHOOL_FAQS.map((item, idx) => {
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
                            className={`w-4 h-4 text-[#145C43] dark:text-[#8CD4B8] shrink-0 transition-transform ${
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
