"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { NgpLogo } from "@/components/schools/NgpLogo";
import { NgpFooter } from "@/components/schools/NgpFooter";
import { useAuth } from "@/components/auth/session-provider";
import {
  Sun,
  Moon,
  Menu,
  X,
  User,
  ArrowRight,
  ArrowUpRight,
  CheckCircle2,
  XCircle,
  GraduationCap,
  Users,
  School,
  ShieldCheck,
  Code2,
  Cpu,
  Laptop,
  Award,
  Layers,
  Compass,
  BookOpen,
  Lightbulb,
  Lock,
  Sparkles,
  ChevronDown,
} from "lucide-react";

const PROGRAM_PILLARS = [
  {
    icon: BookOpen,
    label: "Class 5 – 12",
    title: "Structured Tracks",
    desc: "Tailored paths from upper primary to Class 12.",
    bar: "border-t-4 border-t-[#10B981]",
    iconClass: "bg-[#ECFDF5] text-[#059669]",
  },
  {
    icon: Laptop,
    label: "Zero Setup",
    title: "Cloud Coding",
    desc: "Runs smoothly on standard lab PCs and tablets.",
    bar: "border-t-4 border-t-[#F59E0B]",
    iconClass: "bg-[#FEF3C7] text-[#D97706]",
  },
  {
    icon: Lightbulb,
    label: "NEP 2020",
    title: "Practical First",
    desc: "Connects CBSE & ICSE concepts to real builds.",
    bar: "border-t-4 border-t-[#0EA5E9]",
    iconClass: "bg-[#E0F2FE] text-[#0284C7]",
  },
  {
    icon: ShieldCheck,
    label: "Ad-Free",
    title: "Safe Environment",
    desc: "Zero distractions—purely built for students.",
    bar: "border-t-4 border-t-[#145C43]",
    iconClass: "bg-[#E6F4EE] text-[#145C43]",
  },
];

const WHAT_NGP_DOES = [
  {
    title: "Practical Coding & AI (Class 5–12)",
    desc: "Python, HTML/CSS, JS & AI taught through real mini projects.",
  },
  {
    title: "Board & NEP 2020 Alignment",
    desc: "Reinforces CBSE, ICSE & State Board CS and AI topics.",
  },
  {
    title: "Browser-Based Cloud Labs",
    desc: "Write and run real code without heavy installations.",
  },
  {
    title: "Hint-First AI Study Guidance",
    desc: "Step-by-step hints that build independent thinking.",
  },
  {
    title: "Workshops, Quizzes & Hackathons",
    desc: "Regular logic checks and school project exhibitions.",
  },
  {
    title: "QR-Verified Certificates",
    desc: "Verifiable Webory Skills credentials and project portfolios.",
  },
];

const WHAT_NGP_DOES_NOT_DO = [
  {
    title: "No Rote Memorization",
    desc: "Students learn by building, never by memorizing definitions.",
  },
  {
    title: "No Blind AI Copy-Pasting",
    desc: "AI guides with hints instead of giving direct answers.",
  },
  {
    title: "No Expensive Hardware Needed",
    desc: "Works on everyday school computers without paid licenses.",
  },
  {
    title: "No Ads or Social Distractions",
    desc: "100% focused academic workspace—zero third-party noise.",
  },
  {
    title: "Never Replaces Teachers",
    desc: "Empowers school faculty with lesson plans and lab analytics.",
  },
  {
    title: "No Confusing Jargon",
    desc: "Clear, friendly explanations written for school learners.",
  },
];

const HOW_IT_WORKS_STEPS = [
  {
    step: "01",
    title: "Join via School or Individually",
    desc: "Pick your grade band (Class 5–12) or school batch.",
  },
  {
    step: "02",
    title: "Visual Concept Demo",
    desc: "Short explanations paired with live execution visuals.",
  },
  {
    step: "03",
    title: "Hands-On Lab Build",
    desc: "Create websites, Python tools, and mini apps in browser.",
  },
  {
    step: "04",
    title: "Quiz & Verified Credential",
    desc: "Earn XP badges, progress reports, and QR certificates.",
  },
];

const STAKEHOLDER_ROLES = [
  {
    icon: GraduationCap,
    who: "For Students",
    summary: "Curiosity to Creation",
    bar: "border-t-4 border-t-[#10B981]",
    points: [
      "Build personal webpages, Python tools & mini AI apps",
      "Trace code step-by-step with visual animations",
      "Earn badges, solve quizzes & join hackathons",
    ],
  },
  {
    icon: Users,
    who: "For Parents",
    summary: "Safe & Measurable Growth",
    bar: "border-t-4 border-t-[#F59E0B]",
    points: [
      "Productive screen time focused on real tech skills",
      "Track tangible projects and verified certificates",
      "Early stream & career clarity before Class 11/12",
    ],
  },
  {
    icon: School,
    who: "For Schools",
    summary: "NEP 2020 Ready Lab",
    bar: "border-t-4 border-t-[#0EA5E9]",
    points: [
      "Launch on existing lab PCs with zero hardware upgrade",
      "Ready lesson plans, teacher guides & batch reports",
      "Campus workshops & annual tech exhibitions",
    ],
  },
];

const SAFETY_STANDARDS = [
  {
    icon: Lock,
    title: "Zero Ads & Distraction-Free",
    desc: "No banner ads, pop-ups, or unmoderated feeds.",
    color: "bg-[#10B981]",
  },
  {
    icon: Sparkles,
    title: "Hint-First AI Pedagogy",
    desc: "Encourages logical reasoning instead of shortcuts.",
    color: "bg-[#F59E0B]",
  },
  {
    icon: Users,
    title: "Teacher & Parent Visibility",
    desc: "Clear project deliverables and quiz evaluations.",
    color: "bg-[#0EA5E9]",
  },
];

const ABOUT_FAQS = [
  {
    q: "Why did Webory Skills launch Kenza School of Future Skills?",
    a: "To give Class 5–12 students hands-on coding and AI confidence years before college.",
  },
  {
    q: "Does it replace school computer classes?",
    a: "No—it empowers CBSE, ICSE, and State Board teachers with ready labs and projects.",
  },
  {
    q: "How are student certificates verified?",
    a: "Every credential includes a unique QR code verifiable on Webory Skills.",
  },
];

const ECOSYSTEM_LINKS = [
  { icon: Laptop, title: "DevLab IDE", desc: "Cloud Python, HTML & JS editor", href: "/playground" },
  { icon: Layers, title: "LogicRoom", desc: "Step-by-step code visuals", href: "/viz" },
  { icon: Cpu, title: "AI Study Buddy", desc: "Hint-first doubt mentor", href: "/ai-weboryskills" },
  { icon: Compass, title: "Assessments", desc: "Quizzes & skill checks", href: "/exams" },
  { icon: Code2, title: "Hackathons", desc: "Student innovation events", href: "/hackathons" },
  { icon: Award, title: "Verify Certificate", desc: "QR credential check", href: "/verify-certificate" },
];

export function AboutNgpPage() {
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
    { href: "/nextgen-school-technology#home", label: "Home" },
    { href: "/nextgen-school-technology/about", label: "About", active: true },
    { href: "/nextgen-school-technology/program", label: "Program" },
    { href: "/nextgen-school-technology/benefits", label: "Benefits" },
    { href: "/nextgen-school-technology/student-hub", label: "Student Hub" },
    { href: "/nextgen-school-technology/for-school", label: "For School" },
  ];

  return (
    <div className={isDark ? "dark" : ""}>
      <div className="min-h-screen flex flex-col bg-[#FFFFFF] dark:bg-[#081410] text-[#253B35] dark:text-[#EEF3F0] transition-colors duration-300 relative overflow-x-hidden">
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

              <Link
                href="/nextgen-school-technology#join-ngp"
                className="hidden sm:inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#145C43] hover:bg-[#0F4633] text-white text-xs sm:text-sm font-bold shadow-sm transition-colors whitespace-nowrap"
              >
                Enquire Now
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>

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
                <Link
                  href="/nextgen-school-technology#join-ngp"
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex-1 text-center px-3 py-2.5 rounded-xl bg-[#145C43] text-white text-xs font-bold"
                >
                  Enquire Now
                </Link>
              </div>
            </div>
          )}
        </header>

        <main className="flex-1">
          {/* 1. ABOUT HERO BANNER */}
          <section className="relative bg-[#F3F6F4] dark:bg-[#0A1712] border-b border-[#DCE5E0] dark:border-[#1B332A]">
            <div className="container mx-auto px-4 sm:px-6 py-12 lg:py-16">
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
                <div className="lg:col-span-7 space-y-5">
                  <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#FEF3C7] dark:bg-[#78350F]/40 border border-[#F59E0B]/30 text-xs font-extrabold text-[#92400E] dark:text-[#FCD34D]">
                    <ShieldCheck className="w-4 h-4" />
                    About Kenza School of Future Skills
                  </div>

                  <p className="text-xs sm:text-sm font-extrabold uppercase tracking-[0.14em] text-[#059669] dark:text-[#6EE7B7]">
                    A SCHOOL TECHNOLOGY INITIATIVE BY WEBORY SKILLS
                  </p>

                  <h1 className="text-3xl sm:text-5xl font-black tracking-tight text-[#253B35] dark:text-white leading-[1.12]">
                    Turning Classrooms Into{" "}
                    <span className="relative inline-block">
                      <span className="bg-gradient-to-r from-[#145C43] via-[#059669] to-[#0D9488] dark:from-[#6EE7B7] dark:via-[#34D399] dark:to-[#FCD34D] bg-clip-text text-transparent">
                        Innovation Studios
                      </span>
                      <svg
                        aria-hidden="true"
                        viewBox="0 0 280 14"
                        className="w-full h-3 mt-0.5 text-[#F59E0B]"
                        fill="none"
                      >
                        <path
                          d="M3 10C75 2 195 2 277 10"
                          stroke="currentColor"
                          strokeWidth="4.5"
                          strokeLinecap="round"
                        />
                      </svg>
                    </span>
                  </h1>

                  <p className="text-sm sm:text-base text-[#4E635D] dark:text-[#B5CCC3] leading-relaxed max-w-xl">
                    Built for <strong className="text-[#145C43] dark:text-[#6EE7B7]">Classes 5 to 12</strong>—connecting school computing with hands-on Coding, Python, Web Design, and safe AI.
                  </p>

                  <div className="flex flex-wrap gap-3 pt-1">
                    <Link
                      href="/nextgen-school-technology/program"
                      className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-[#145C43] hover:bg-[#0F4633] text-white text-sm font-bold transition-colors"
                    >
                      Explore Curriculum <ArrowRight className="w-4 h-4" />
                    </Link>
                    <Link
                      href="/nextgen-school-technology/benefits"
                      className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-[#FFFFFF] dark:bg-[#0D1E18] border border-[#DCE5E0] dark:border-[#1E3B31] text-[#253B35] dark:text-white hover:border-[#145C43] text-sm font-bold transition-colors"
                    >
                      View Benefits
                    </Link>
                  </div>
                </div>

                <div className="lg:col-span-5">
                  <div className="rounded-3xl p-2 bg-[#FFFFFF] dark:bg-[#0D1E18] border border-[#DCE5E0] dark:border-[#1E3B31] shadow-sm">
                    <img
                      src="/images/ngp/computer-lab.jpg"
                      alt="School students collaborating on coding projects in lab"
                      className="w-full h-[250px] sm:h-[310px] object-cover rounded-2xl"
                    />
                    <div className="p-3 flex items-center justify-between text-xs font-bold text-[#145C43] dark:text-[#6EE7B7]">
                      <span>Learn Smart. Think Big. Build the Future.</span>
                      <span className="px-2 py-0.5 rounded-full bg-[#FEF3C7] text-[#92400E]">Classes 5–12</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* 4 Key Pillar Cards */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mt-10">
                {PROGRAM_PILLARS.map((p) => {
                  const Icon = p.icon;
                  return (
                    <div
                      key={p.title}
                      className={`rounded-2xl bg-[#FFFFFF] dark:bg-[#0D1E18] border border-[#DCE5E0] dark:border-[#1E3B31] ${p.bar} p-5 space-y-2.5 shadow-sm`}
                    >
                      <div className="flex items-center justify-between">
                        <div className={`w-10 h-10 rounded-xl dark:bg-[#10261E] flex items-center justify-center ${p.iconClass}`}>
                          <Icon className="w-5 h-5" />
                        </div>
                        <span className="text-[10px] font-extrabold uppercase tracking-wider px-2.5 py-1 rounded-full bg-[#F3F6F4] dark:bg-[#10261E] text-[#253B35] dark:text-[#8CD4B8]">
                          {p.label}
                        </span>
                      </div>
                      <h2 className="text-sm sm:text-base font-extrabold text-[#253B35] dark:text-white">
                        {p.title}
                      </h2>
                      <p className="text-xs text-[#4E635D] dark:text-[#A9C2B8]">
                        {p.desc}
                      </p>
                    </div>
                  );
                })}
              </div>
            </div>
          </section>

          {/* 2. MISSION + SAFETY */}
          <section className="container mx-auto px-4 sm:px-6 py-12 lg:py-16">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
              <div className="lg:col-span-6 space-y-4">
                <span className="inline-block px-3 py-1 rounded-full bg-[#E0F2FE] dark:bg-[#0C4A6E]/50 text-xs font-extrabold uppercase tracking-wider text-[#0284C7] dark:text-[#7DD3FC]">
                  Why We Built It
                </span>
                <h2 className="text-2xl sm:text-4xl font-black text-[#253B35] dark:text-white tracking-tight leading-tight">
                  From Passive Theory to{" "}
                  <span className="underline decoration-[#F59E0B] decoration-4 underline-offset-4">
                    Real Creation
                  </span>
                </h2>
                <p className="text-sm sm:text-base text-[#4E635D] dark:text-[#B5CCC3] leading-relaxed">
                  Most students first code only in college. We bring a browser-based coding &amp; AI studio directly into Classes 5–12 so young learners build early confidence.
                </p>
                <div className="rounded-2xl overflow-hidden border border-[#DCE5E0] dark:border-[#1E3B31] p-1.5 bg-[#F3F6F4] dark:bg-[#0D1E18]">
                  <img
                    src="/images/ngp/tech-exhibition.jpg"
                    alt="Students showcasing tech project at school exhibition"
                    className="w-full h-48 sm:h-56 object-cover object-top rounded-xl"
                  />
                </div>
              </div>

              <div className="lg:col-span-6 space-y-3.5">
                {SAFETY_STANDARDS.map((std) => {
                  const Icon = std.icon;
                  return (
                    <div
                      key={std.title}
                      className="rounded-2xl bg-[#F3F6F4] dark:bg-[#0D1E18] border border-[#DCE5E0] dark:border-[#1E3B31] p-4 sm:p-5 flex items-center gap-4"
                    >
                      <div className={`w-11 h-11 rounded-xl ${std.color} text-white flex items-center justify-center shrink-0`}>
                        <Icon className="w-5 h-5" />
                      </div>
                      <div>
                        <h3 className="text-sm sm:text-base font-extrabold text-[#253B35] dark:text-white">
                          {std.title}
                        </h3>
                        <p className="text-xs sm:text-sm text-[#4E635D] dark:text-[#A9C2B8]">
                          {std.desc}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </section>

          {/* 3. WHAT IT DOES VS DOES NOT DO */}
          <section className="container mx-auto px-4 sm:px-6 pb-12 lg:pb-16">
            <div className="text-center max-w-xl mx-auto mb-10 space-y-2">
              <span className="inline-block px-3 py-1 rounded-full bg-[#D1FAE5] dark:bg-[#064E3B] text-xs font-extrabold uppercase tracking-wider text-[#065F46] dark:text-[#6EE7B7]">
                Full Transparency
              </span>
              <h2 className="text-2xl sm:text-4xl font-black text-[#253B35] dark:text-white tracking-tight">
                What We Do &amp;{" "}
                <span className="text-[#E11D48] dark:text-[#FDA4AF]">Don&apos;t Do</span>
              </h2>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-stretch">
              <div className="rounded-3xl border-2 border-[#10B981]/40 dark:border-[#1E3B31] bg-[#FFFFFF] dark:bg-[#0D1E18] p-6 sm:p-8 space-y-5 shadow-sm">
                <div className="flex items-center gap-3 pb-4 border-b border-[#E3ECE7] dark:border-[#1E3B31]">
                  <div className="w-10 h-10 rounded-xl bg-[#10B981] text-white flex items-center justify-center shrink-0">
                    <CheckCircle2 className="w-5 h-5" />
                  </div>
                  <h3 className="text-xl font-black text-[#253B35] dark:text-white">
                    What We Do
                  </h3>
                </div>

                <div className="space-y-4">
                  {WHAT_NGP_DOES.map((item) => (
                    <div key={item.title} className="flex items-start gap-3">
                      <CheckCircle2 className="w-5 h-5 text-[#10B981] shrink-0 mt-0.5" />
                      <div>
                        <div className="text-sm font-extrabold text-[#253B35] dark:text-white">
                          {item.title}
                        </div>
                        <p className="text-xs sm:text-sm text-[#4E635D] dark:text-[#A9C2B8]">
                          {item.desc}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="rounded-3xl border-2 border-rose-200 dark:border-rose-900/50 bg-[#FFF1F2]/40 dark:bg-[#0A1712] p-6 sm:p-8 space-y-5">
                <div className="flex items-center gap-3 pb-4 border-b border-rose-200/70 dark:border-[#1E3B31]">
                  <div className="w-10 h-10 rounded-xl bg-[#E11D48] text-white flex items-center justify-center shrink-0">
                    <XCircle className="w-5 h-5" />
                  </div>
                  <h3 className="text-xl font-black text-[#253B35] dark:text-white">
                    What We Avoid
                  </h3>
                </div>

                <div className="space-y-4">
                  {WHAT_NGP_DOES_NOT_DO.map((item) => (
                    <div key={item.title} className="flex items-start gap-3">
                      <XCircle className="w-5 h-5 text-[#E11D48] dark:text-rose-400 shrink-0 mt-0.5" />
                      <div>
                        <div className="text-sm font-extrabold text-[#253B35] dark:text-white">
                          {item.title}
                        </div>
                        <p className="text-xs sm:text-sm text-[#4E635D] dark:text-[#A9C2B8]">
                          {item.desc}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </section>

          {/* 4. 4-STEP EXECUTION */}
          <section className="container mx-auto px-4 sm:px-6 pb-12 lg:pb-16">
            <div className="rounded-3xl bg-gradient-to-r from-[#145C43] to-[#0D4A36] text-white p-6 sm:p-10 space-y-7 shadow-md border-b-4 border-b-[#F59E0B]">
              <h2 className="text-2xl sm:text-3xl font-black tracking-tight">
                How It Works in{" "}
                <span className="text-[#FDE68A]">4 Simple Steps</span>
              </h2>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {HOW_IT_WORKS_STEPS.map((item) => (
                  <div
                    key={item.step}
                    className="rounded-2xl bg-white/10 border border-white/15 p-5 space-y-2"
                  >
                    <span className="inline-block text-xs font-black px-2.5 py-0.5 rounded-lg bg-[#FEF3C7] text-[#92400E]">
                      Step {item.step}
                    </span>
                    <h3 className="text-base font-extrabold">{item.title}</h3>
                    <p className="text-xs text-white/85">{item.desc}</p>
                  </div>
                ))}
              </div>
            </div>
          </section>

          {/* 5. STAKEHOLDER VALUE */}
          <section className="bg-[#F3F6F4] dark:bg-[#0A1712] border-y border-[#DCE5E0] dark:border-[#1B332A] py-12 lg:py-16">
            <div className="container mx-auto px-4 sm:px-6 space-y-8">
              <h2 className="text-2xl sm:text-4xl font-black text-center text-[#253B35] dark:text-white tracking-tight">
                Built for Students, Parents &amp; Schools
              </h2>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {STAKEHOLDER_ROLES.map((role) => {
                  const Icon = role.icon;
                  return (
                    <div
                      key={role.who}
                      className={`rounded-3xl bg-[#FFFFFF] dark:bg-[#0D1E18] border border-[#DCE5E0] dark:border-[#1E3B31] ${role.bar} p-6 space-y-4 shadow-sm`}
                    >
                      <div className="w-11 h-11 rounded-2xl bg-[#145C43] text-white flex items-center justify-center">
                        <Icon className="w-5 h-5" />
                      </div>
                      <div>
                        <h3 className="text-lg font-extrabold text-[#253B35] dark:text-white">
                          {role.who}
                        </h3>
                        <p className="text-xs font-bold text-[#059669] dark:text-[#6EE7B7]">
                          {role.summary}
                        </p>
                      </div>
                      <ul className="space-y-2">
                        {role.points.map((pt) => (
                          <li
                            key={pt}
                            className="flex items-start gap-2 text-xs sm:text-sm text-[#4E635D] dark:text-[#B5CCC3]"
                          >
                            <CheckCircle2 className="w-4 h-4 text-[#10B981] shrink-0 mt-0.5" />
                            <span>{pt}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  );
                })}
              </div>
            </div>
          </section>

          {/* 6. ECOSYSTEM + FAQ */}
          <section className="container mx-auto px-4 sm:px-6 py-12 lg:py-16 space-y-12">
            <div className="space-y-8">
              <h2 className="text-2xl sm:text-3xl font-black text-center text-[#253B35] dark:text-white tracking-tight">
                Connected Webory Tools
              </h2>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {ECOSYSTEM_LINKS.map((tool) => {
                  const Icon = tool.icon;
                  return (
                    <Link
                      key={tool.title}
                      href={tool.href}
                      className="group rounded-2xl border border-[#DCE5E0] dark:border-[#1E3B31] bg-[#FFFFFF] dark:bg-[#0D1E18] p-4 sm:p-5 flex items-center gap-4 hover:border-[#10B981] transition-colors"
                    >
                      <div className="w-11 h-11 rounded-xl bg-[#ECFDF5] dark:bg-[#10261E] text-[#059669] dark:text-[#6EE7B7] flex items-center justify-center shrink-0">
                        <Icon className="w-5 h-5" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between gap-2">
                          <h3 className="text-sm sm:text-base font-extrabold text-[#253B35] dark:text-white">
                            {tool.title}
                          </h3>
                          <ArrowUpRight className="w-4 h-4 text-[#059669] shrink-0" />
                        </div>
                        <p className="text-xs text-[#4E635D] dark:text-[#A9C2B8]">
                          {tool.desc}
                        </p>
                      </div>
                    </Link>
                  );
                })}
              </div>
            </div>

            <div className="max-w-3xl mx-auto space-y-3">
              <h2 className="text-xl sm:text-2xl font-black text-[#253B35] dark:text-white text-center mb-4">
                Quick FAQs
              </h2>
              {ABOUT_FAQS.map((item, idx) => {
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
          </section>
        </main>

        <NgpFooter />
      </div>
    </div>
  );
}
