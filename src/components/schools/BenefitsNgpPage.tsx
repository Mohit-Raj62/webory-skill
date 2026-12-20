"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { NgpLogo } from "@/components/schools/NgpLogo";
import { NgpFooter } from "@/components/schools/NgpFooter";
import { useIsStandaloneApp } from "@/components/schools/useIsStandaloneApp";
import { useAuth } from "@/components/auth/session-provider";
import {
  Sun,
  Moon,
  Menu,
  X,
  User,
  ArrowRight,
  ArrowUpRight,
  GraduationCap,
  Users,
  School,
  Code2,
  Laptop,
  Award,
  ShieldCheck,
  Sparkles,
  Trophy,
  Compass,
  Brain,
  CheckCircle2,
  Star,
} from "lucide-react";

type AudienceKey = "students" | "parents" | "schools";

interface BenefitCard {
  icon: typeof Code2;
  title: string;
  desc: string;
  highlight: string;
  accent: string;
}

const AUDIENCE_BENEFITS: Record<
  AudienceKey,
  {
    label: string;
    heading: string;
    cards: BenefitCard[];
  }
> = {
  students: {
    label: "For Students (Class 5–12)",
    heading: "Learn by Building, Not Memorizing",
    cards: [
      { icon: Code2, title: "Coding Confidence", desc: "Write Python, HTML & JS from week one.", highlight: "Hands-On", accent: "border-t-4 border-t-[#10B981]" },
      { icon: Laptop, title: "Zero Software Setup", desc: "Code directly in any browser anytime.", highlight: "Cloud IDE", accent: "border-t-4 border-t-[#F59E0B]" },
      { icon: Brain, title: "Hint-First AI Mentor", desc: "Step-by-step explanations that build logic.", highlight: "Guided AI", accent: "border-t-4 border-t-[#0EA5E9]" },
      { icon: Sparkles, title: "Visual Code Execution", desc: "Trace loops and variables inside LogicRoom.", highlight: "Visuals", accent: "border-t-4 border-t-[#145C43]" },
      { icon: Trophy, title: "Badges & Hackathons", desc: "Earn XP and compete in school challenges.", highlight: "Rewards", accent: "border-t-4 border-t-[#F59E0B]" },
      { icon: Award, title: "Verified Portfolio", desc: "Graduate with real projects & QR certificates.", highlight: "Credentials", accent: "border-t-4 border-t-[#10B981]" },
    ],
  },
  parents: {
    label: "For Parents",
    heading: "Safe, Purposeful & Measurable Growth",
    cards: [
      { icon: ShieldCheck, title: "100% Ad-Free Space", desc: "Zero ads, pop-ups, or social distractions.", highlight: "Child-Safe", accent: "border-t-4 border-t-[#10B981]" },
      { icon: GraduationCap, title: "Stronger Board Practicals", desc: "Supports CBSE, ICSE & State Board CS/AI.", highlight: "Academic Fit", accent: "border-t-4 border-t-[#0EA5E9]" },
      { icon: Compass, title: "Early Career Clarity", desc: "Explore software, AI & engineering before Class 11.", highlight: "Future Ready", accent: "border-t-4 border-t-[#F59E0B]" },
      { icon: Laptop, title: "No Expensive Laptops", desc: "Works smoothly on existing home computers.", highlight: "Zero Cost", accent: "border-t-4 border-t-[#145C43]" },
      { icon: Award, title: "Visible Milestones", desc: "Track quizzes and live student builds clearly.", highlight: "Transparent", accent: "border-t-4 border-t-[#10B981]" },
      { icon: Users, title: "Balanced Weekly Pace", desc: "2–3 hrs/week without overloading schoolwork.", highlight: "Balanced", accent: "border-t-4 border-t-[#F59E0B]" },
    ],
  },
  schools: {
    label: "For Schools & Principals",
    heading: "Upgrade Campus Labs With Zero Overhead",
    cards: [
      { icon: School, title: "NEP 2020 Ready", desc: "Experiential coding & AI across Classes 5–12.", highlight: "Aligned", accent: "border-t-4 border-t-[#10B981]" },
      { icon: Laptop, title: "Uses Existing PCs", desc: "Runs in browser with zero hardware upgrades.", highlight: "No Upgrade", accent: "border-t-4 border-t-[#F59E0B]" },
      { icon: Users, title: "Teacher Enablement", desc: "Ready lesson guides and batch progress tracking.", highlight: "Faculty Support", accent: "border-t-4 border-t-[#0EA5E9]" },
      { icon: Trophy, title: "Campus Exhibitions", desc: "Host tech fairs & inter-school hackathons.", highlight: "Showcase", accent: "border-t-4 border-t-[#145C43]" },
      { icon: Award, title: "Verified Certificates", desc: "QR credentials recognizing practical builds.", highlight: "Trusted", accent: "border-t-4 border-t-[#F59E0B]" },
      { icon: ShieldCheck, title: "7-Day Onboarding", desc: "Fast batch setup and orientation support.", highlight: "Managed", accent: "border-t-4 border-t-[#10B981]" },
    ],
  },
};

const TRANSFORMATION_ROWS = [
  { area: "Learning Style", before: "Memorizing textbook definitions", after: "Writing code & building mini apps" },
  { area: "Lab Setup", before: "Outdated desktop software errors", after: "Instant browser Python, HTML & JS" },
  { area: "AI & Doubts", before: "Blind internet copy-pasting", after: "Hint-first guided logical thinking" },
  { area: "Motivation", before: "Marks-only computer periods", after: "XP badges, quizzes & hackathons" },
  { area: "Outcome", before: "Zero demonstrable tech projects", after: "Student portfolio + QR certificates" },
];

const RECOGNITION_BADGES = [
  { emoji: "⚡", name: "First Code Spark", criteria: "Run first Python program", xp: "+100 XP" },
  { emoji: "🌐", name: "Web Architect", criteria: "Build responsive student page", xp: "+200 XP" },
  { emoji: "🧠", name: "AI Smart Thinker", criteria: "Pass AI literacy check", xp: "+250 XP" },
  { emoji: "🏆", name: "Campus Innovator", criteria: "Present capstone build", xp: "+400 XP" },
];

export function BenefitsNgpPage() {
  const { user } = useAuth();
  const [isDark, setIsDark] = useState(false);
  const [mounted, setMounted] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [audience, setAudience] = useState<AudienceKey>("students");
  const isStandalone = useIsStandaloneApp();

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
    { href: "/kenza/benefits", label: "Benefits", active: true },
    { href: "/kenza/student-hub", label: "Student Hub" },
    { href: "/kenza/for-school", label: "For School" },
  ];

  const activeAudience = AUDIENCE_BENEFITS[audience];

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

              <Link
                href="/kenza#join-ngp"
                className="hidden sm:inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#145C43] hover:bg-[#0F4633] text-white text-xs sm:text-sm font-bold shadow-sm transition-colors whitespace-nowrap"
              >
                Enquire Now
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>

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
                <Link
                  href="/kenza#join-ngp"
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
          {/* 1. BENEFITS HERO */}
          <section className="relative bg-[#F3F6F4] dark:bg-[#0A1712] border-b border-[#DCE5E0] dark:border-[#1B332A]">
            <div className="container mx-auto px-4 sm:px-6 py-12 lg:py-16">
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
                <div className="lg:col-span-7 space-y-4">
                  <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#FEF3C7] dark:bg-[#78350F]/40 border border-[#F59E0B]/30 text-xs font-extrabold text-[#92400E] dark:text-[#FCD34D]">
                    <Star className="w-3.5 h-3.5 text-[#F59E0B] fill-[#F59E0B]" />
                    PROGRAM IMPACT &amp; BENEFITS
                  </div>

                  <p className="text-xs sm:text-sm font-extrabold uppercase tracking-[0.14em] text-[#059669] dark:text-[#6EE7B7]">
                    A SCHOOL TECHNOLOGY INITIATIVE BY WEBORY SKILLS
                  </p>

                  <h1 className="text-3xl sm:text-5xl font-black tracking-tight text-[#253B35] dark:text-white leading-tight">
                    Real Outcomes for{" "}
                    <span className="px-2 rounded-xl bg-[#D1FAE5] text-[#065F46] dark:bg-[#064E3B] dark:text-[#6EE7B7]">
                      Students, Parents &amp; Schools
                    </span>
                  </h1>

                  <p className="text-sm sm:text-base text-[#4E635D] dark:text-[#B5CCC3] max-w-xl">
                    Practical coding confidence, stronger academics, and safe digital creation from Class 5 to 12.
                  </p>
                </div>

                <div className="lg:col-span-5">
                  <div className="rounded-3xl p-2 bg-[#FFFFFF] dark:bg-[#0D1E18] border border-[#DCE5E0] dark:border-[#1E3B31] shadow-sm">
                    <img
                      src="/images/ngp/tech-exhibition.jpg"
                      alt="Students presenting school tech exhibition project"
                      className="w-full h-[240px] sm:h-[290px] object-cover object-top rounded-2xl"
                    />
                    <div className="p-3 flex items-center justify-between text-xs font-bold text-[#145C43] dark:text-[#6EE7B7]">
                      <span>Real Projects &amp; Tech Exhibitions</span>
                      <span className="px-2 py-0.5 rounded-full bg-[#FEF3C7] text-[#92400E]">Class 5–12</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* 2. INTERACTIVE AUDIENCE BENEFIT SWITCHER */}
          <section className="container mx-auto px-4 sm:px-6 py-12 lg:py-16 space-y-8">
            <div className="flex flex-wrap items-center justify-center gap-3">
              {(Object.keys(AUDIENCE_BENEFITS) as AudienceKey[]).map((key) => {
                const active = audience === key;
                return (
                  <button
                    key={key}
                    type="button"
                    onClick={() => setAudience(key)}
                    className={`px-5 py-3 rounded-2xl border text-xs sm:text-sm font-extrabold transition-all ${
                      active
                        ? "bg-[#145C43] text-white border-[#145C43] shadow-sm"
                        : "bg-[#FFFFFF] dark:bg-[#0D1E18] text-[#253B35] dark:text-[#E2ECE7] border-[#DCE5E0] dark:border-[#1E3B31] hover:border-[#145C43]"
                    }`}
                  >
                    {AUDIENCE_BENEFITS[key].label}
                  </button>
                );
              })}
            </div>

            <h2 className="text-2xl sm:text-3xl font-black text-center text-[#253B35] dark:text-white tracking-tight">
              {activeAudience.heading}
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {activeAudience.cards.map((card) => {
                const Icon = card.icon;
                return (
                  <div
                    key={card.title}
                    className={`rounded-3xl border border-[#DCE5E0] dark:border-[#1E3B31] ${card.accent} bg-[#FFFFFF] dark:bg-[#0D1E18] p-6 space-y-3 shadow-sm`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div className="w-11 h-11 rounded-2xl bg-[#ECFDF5] dark:bg-[#10261E] text-[#059669] dark:text-[#6EE7B7] flex items-center justify-center">
                        <Icon className="w-5 h-5" />
                      </div>
                      <span className="text-[10px] font-extrabold uppercase tracking-wider px-2.5 py-1 rounded-full bg-[#FEF3C7] dark:bg-[#78350F]/40 text-[#92400E] dark:text-[#FCD34D]">
                        {card.highlight}
                      </span>
                    </div>
                    <h3 className="text-base sm:text-lg font-extrabold text-[#253B35] dark:text-white">
                      {card.title}
                    </h3>
                    <p className="text-xs sm:text-sm text-[#4E635D] dark:text-[#A9C2B8]">
                      {card.desc}
                    </p>
                  </div>
                );
              })}
            </div>
          </section>

          {/* 3. BEFORE VS AFTER TABLE */}
          <section className="bg-[#F3F6F4] dark:bg-[#0A1712] border-y border-[#DCE5E0] dark:border-[#1B332A] py-12 lg:py-16">
            <div className="container mx-auto px-4 sm:px-6 space-y-8">
              <h2 className="text-2xl sm:text-4xl font-black text-center text-[#253B35] dark:text-white tracking-tight">
                Traditional Classes vs.{" "}
                <span className="underline decoration-[#10B981] decoration-4 underline-offset-4">
                  Kenza
                </span>
              </h2>

              <div className="overflow-x-auto rounded-3xl border border-[#DCE5E0] dark:border-[#1E3B31] bg-[#FFFFFF] dark:bg-[#0D1E18] shadow-sm">
                <table className="w-full text-left border-collapse min-w-[600px]">
                  <thead>
                    <tr className="border-b border-[#E3ECE7] dark:border-[#1E3B31] bg-[#F3F6F4] dark:bg-[#081410] text-xs font-extrabold uppercase tracking-wider">
                      <th className="p-4 text-[#4E635D] dark:text-[#A9C2B8]">Focus</th>
                      <th className="p-4 text-[#64748B]">Conventional</th>
                      <th className="p-4 text-[#059669] dark:text-[#6EE7B7]">With Kenza</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E3ECE7] dark:divide-[#1E3B31] text-xs sm:text-sm">
                    {TRANSFORMATION_ROWS.map((row) => (
                      <tr key={row.area}>
                        <td className="p-4 font-extrabold text-[#253B35] dark:text-white">
                          {row.area}
                        </td>
                        <td className="p-4 text-[#64748B] dark:text-[#94A3B8]">
                          {row.before}
                        </td>
                        <td className="p-4 font-bold text-[#145C43] dark:text-[#A7F3D0]">
                          <span className="inline-flex items-center gap-2">
                            <CheckCircle2 className="w-4 h-4 text-[#10B981] shrink-0" />
                            <span>{row.after}</span>
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </section>

          {/* 4. BADGES & CREDENTIALS */}
          <section className="container mx-auto px-4 sm:px-6 py-12 lg:py-16 space-y-10">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
              <div className="lg:col-span-5 space-y-4">
                <span className="inline-block px-3 py-1 rounded-full bg-[#FEF3C7] dark:bg-[#78350F]/40 text-xs font-extrabold uppercase tracking-wider text-[#92400E] dark:text-[#FCD34D]">
                  Motivation &amp; Recognition
                </span>
                <h2 className="text-2xl sm:text-3xl font-black text-[#253B35] dark:text-white tracking-tight">
                  Badges, XP &amp; Verified Credentials
                </h2>
                <p className="text-sm text-[#4E635D] dark:text-[#A9C2B8]">
                  Earn milestone XP and QR-verified Webory Skills certificates.
                </p>
                <div className="rounded-2xl overflow-hidden border border-[#DCE5E0] dark:border-[#1E3B31] bg-[#FFFFFF] dark:bg-[#0D1E18] p-3 shadow-sm w-full sm:max-w-md flex flex-col sm:flex-row items-center gap-3">
                  <img
                    src="/sample-certificate.jpg"
                    alt="Sample Webory Skills QR-Verified Certificate"
                    className="w-full sm:w-52 h-36 object-cover rounded-xl shrink-0"
                  />
                  <div className="p-2 flex flex-col items-center text-center gap-1.5 w-full">
                    <NgpLogo layout="stacked" className="[&_img]:h-20" />
                    <span className="text-[10px] font-extrabold uppercase tracking-wider text-[#059669] dark:text-[#6EE7B7]">
                      Official Credential Mark
                    </span>
                  </div>
                </div>
                <div className="flex flex-wrap gap-3 pt-1">
                  <Link
                    href="/verify-certificate"
                    className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#145C43] hover:bg-[#0F4633] text-white text-xs sm:text-sm font-bold transition-colors"
                  >
                    Verify Certificate <ArrowUpRight className="w-4 h-4" />
                  </Link>
                  <Link
                    href="/career-roadmap"
                    className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl border border-[#DCE5E0] dark:border-[#1E3B31] text-[#253B35] dark:text-white hover:border-[#145C43] text-xs sm:text-sm font-bold transition-colors"
                  >
                    Career Roadmap
                  </Link>
                </div>
              </div>

              <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-4">
                {RECOGNITION_BADGES.map((b) => (
                  <div
                    key={b.name}
                    className="rounded-2xl border border-[#DCE5E0] dark:border-[#1E3B31] bg-[#F3F6F4] dark:bg-[#0D1E18] p-4 sm:p-5 flex items-center gap-3.5"
                  >
                    <div className="w-11 h-11 rounded-2xl bg-[#FFFFFF] dark:bg-[#10261E] border border-[#DCE5E0] dark:border-[#1E3B31] flex items-center justify-center text-xl shrink-0">
                      {b.emoji}
                    </div>
                    <div className="space-y-0.5">
                      <div className="font-extrabold text-sm text-[#253B35] dark:text-white">
                        {b.name}
                      </div>
                      <p className="text-xs text-[#4E635D] dark:text-[#A9C2B8]">
                        {b.criteria}
                      </p>
                      <span className="inline-block text-[10px] font-extrabold px-2 py-0.5 rounded-full bg-[#FEF3C7] text-[#92400E]">
                        {b.xp}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </section>
        </main>

        <NgpFooter />
      </div>
    </div>
  );
}
