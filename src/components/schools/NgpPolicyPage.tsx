"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { NgpLogo } from "@/components/schools/NgpLogo";
import { NgpFooter } from "@/components/schools/NgpFooter";
import {
  Sun,
  Moon,
  Menu,
  X,
  ArrowRight,
  ShieldCheck,
  FileText,
  HelpCircle,
  ChevronDown,
  Lock,
  School,
  CheckCircle2,
} from "lucide-react";

export type NgpPolicyMode = "faq" | "privacy" | "terms";

interface PolicySection {
  title: string;
  badge: string;
  body: string;
  bullets: string[];
}

const FAQ_ITEMS = [
  {
    q: "What is KENZA SCHOOL OF FUTURE SKILLS?",
    a: "KENZA SCHOOL OF FUTURE SKILLS is a dedicated K-12 school initiative by Webory Skills built for Class 5 to Class 12 students, combining practical coding, Python, web creation, AI literacy, and hands-on projects.",
  },
  {
    q: "How does a school launch this inside existing computer periods?",
    a: "Schools can launch within 7 days using zero-install cloud labs. It fits smoothly into 1 to 2 weekly computer or skill periods with ready lesson plans and teacher guides.",
  },
  {
    q: "Does it support CBSE, ICSE, and State Board schools?",
    a: "Yes. Modules align directly with NEP 2020 experiential learning mandates as well as CBSE Skill/AI (402/417), ICSE Computer Applications, and State Board ICT practicals.",
  },
  {
    q: "Do students need high-end laptops or software installation?",
    a: "No. Everything runs inside browser-based cloud sandboxes on standard school lab desktops, Chromebooks, or home devices without installing heavy IDEs.",
  },
  {
    q: "How is student online safety guaranteed?",
    a: "The environment is 100% ad-free with zero external tracking, zero social feed distractions, and a hint-first AI Study Buddy built specifically for school learners.",
  },
  {
    q: "Are student certificates verifiable by parents and schools?",
    a: "Yes. Every project milestone and program completion unlocks a QR-verifiable certificate hosted on Webory Skills.",
  },
];

const PRIVACY_SECTIONS: PolicySection[] = [
  {
    title: "1. Student-First & Ad-Free Learning",
    badge: "Child Safety",
    body: "KENZA SCHOOL OF FUTURE SKILLS is strictly ad-free and free from behavioral ad targeting. Student learning workspaces never show third-party ads or sponsored popups.",
    bullets: [
      "Zero third-party advertising trackers or marketing data brokers",
      "Isolated coding sandboxes safe for Class 5–12 minors",
      "Supervised school batch codes and parent-approved onboarding",
    ],
  },
  {
    title: "2. Minimal Data Collection",
    badge: "Data Minimization",
    body: "We collect only essential academic details needed to deliver labs, save student code projects, and issue verified certificates.",
    bullets: [
      "Basic profile: Student name, class/grade, school name, and learning progress",
      "School callback enquiries: Coordinator/Parent name, phone, and city",
      "Code submissions & project milestones stored solely for portfolio & evaluation",
    ],
  },
  {
    title: "3. Safe AI Study Buddy Guardrails",
    badge: "Safe AI",
    body: "Our school AI assistant uses strict educational guardrails designed to build conceptual reasoning instead of copy-paste answers.",
    bullets: [
      "Hint-first debugging instead of spoon-feeding assignment answers",
      "Age-appropriate educational responses filtered for school standards",
      "No personal biometric or sensitive family data required to practice",
    ],
  },
  {
    title: "4. School & Parental Control",
    badge: "Governance",
    body: "Schools and parents can request updates, batch corrections, or removal of student account records anytime through our dedicated school support desk.",
    bullets: [
      "School Desk Email: info@weboryskills.in",
      "Student & Parent Privacy Support: support@weboryskills.in",
      "Prompt review and resolution within standard working hours",
    ],
  },
];

const TERMS_SECTIONS: PolicySection[] = [
  {
    title: "1. School Program Scope & Eligibility",
    badge: "Class 5–12",
    body: "KENZA SCHOOL OF FUTURE SKILLS provides structured digital literacy, coding, Python, web, and AI modules tailored for partner schools and individual Class 5–12 learners.",
    bullets: [
      "Grade tracks structured across Foundation (5–7), Builders (8–10), and Innovators (11–12)",
      "Partner schools receive cohort onboarding, teacher support, and curriculum guides",
      "Individual student access remains active according to the selected school or batch plan",
    ],
  },
  {
    title: "2. Academic Integrity & Safe Sandbox Use",
    badge: "Fair Use",
    body: "Students and educators agree to use cloud coding sandboxes, visual logic tools, and project showcases strictly for constructive learning.",
    bullets: [
      "No automated scraping, unauthorized stress testing, or malicious code execution",
      "Respectful collaboration during school exhibitions, hackathons, and assessments",
      "Projects built by students remain part of their verified academic portfolio",
    ],
  },
  {
    title: "3. School Partnership & Demo Scheduling",
    badge: "Onboarding",
    body: "Campus partnerships begin with a complimentary live demonstration and curriculum walkthrough tailored to the school timetable and lab setup.",
    bullets: [
      "7-day guided batch rollout once school partnership terms are confirmed",
      "Dedicated coordinator support for teacher orientation and student account setup",
      "Modifications or batch strength updates coordinated directly via School Desk",
    ],
  },
  {
    title: "4. Verified Credentials & Certification",
    badge: "Credentials",
    body: "Certificates are issued upon completing required hands-on modules, concept checks, and capstone project evaluations.",
    bullets: [
      "Every credential carries a unique ID and QR code for instant authenticity verification",
      "Certificates reflect actual completed tracks and school project milestones",
    ],
  },
];

export function NgpPolicyPage({ mode }: { mode: NgpPolicyMode }) {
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
    { href: "/nextgen-school-technology", label: "Home" },
    { href: "/nextgen-school-technology/about", label: "About" },
    { href: "/nextgen-school-technology/program", label: "Program" },
    { href: "/nextgen-school-technology/benefits", label: "Benefits" },
    { href: "/nextgen-school-technology/student-hub", label: "Student Hub" },
    { href: "/nextgen-school-technology/for-school", label: "For School" },
  ];

  const meta = {
    faq: {
      icon: HelpCircle,
      pill: "School & Parent Helpdesk",
      title: "Frequently Asked Questions",
      subtitle:
        "Clear answers for Principals, Teachers, Parents, and Class 5–12 Students about Kenza School of Future Skills.",
    },
    privacy: {
      icon: Lock,
      pill: "Child-Safe Digital Policy",
      title: "Student Privacy & Safety Policy",
      subtitle:
        "How Kenza School of Future Skills protects Class 5–12 student data with an ad-free, school-supervised workspace.",
    },
    terms: {
      icon: FileText,
      pill: "Program Governance",
      title: "School Partnership & Program Terms",
      subtitle:
        "Clear guidelines for campus rollout, cloud coding lab usage, academic integrity, and verified student credentials.",
    },
  }[mode];

  const HeaderIcon = meta.icon;
  const sections = mode === "privacy" ? PRIVACY_SECTIONS : TERMS_SECTIONS;

  return (
    <div className={isDark ? "dark" : ""}>
      <div className="min-h-screen flex flex-col bg-[#FFFFFF] dark:bg-[#081410] text-[#253B35] dark:text-[#EEF3F0] transition-colors duration-300 relative overflow-x-hidden">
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
                    className="px-3 py-2 rounded-xl text-xs font-bold bg-[#F3F6F4] dark:bg-[#0F211B] text-[#253B35] dark:text-[#E2ECE7]"
                  >
                    {item.label}
                  </Link>
                ))}
              </div>
            </div>
          )}
        </header>

        <main className="flex-1">
          <section className="bg-[#F3F6F4] dark:bg-[#0A1712] border-b border-[#DCE5E0] dark:border-[#1B332A]">
            <div className="container mx-auto px-4 sm:px-6 py-12 lg:py-16 space-y-4 max-w-4xl">
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#FEF3C7] dark:bg-[#78350F]/40 border border-[#F59E0B]/30 text-xs font-extrabold text-[#92400E] dark:text-[#FCD34D]">
                <HeaderIcon className="w-4 h-4" />
                {meta.pill}
              </div>

              <p className="text-xs font-extrabold uppercase tracking-[0.14em] text-[#059669] dark:text-[#6EE7B7]">
                KENZA SCHOOL OF FUTURE SKILLS — INVENTED BY WEBORY SKILLS
              </p>

              <h1 className="text-3xl sm:text-5xl font-black tracking-tight text-[#253B35] dark:text-white leading-tight">
                {meta.title}
              </h1>

              <p className="text-sm sm:text-base text-[#4E635D] dark:text-[#B5CCC3] leading-relaxed">
                {meta.subtitle}
              </p>

              <div className="flex flex-wrap gap-2 pt-2">
                {[
                  { href: "/nextgen-school-technology/faq", label: "School FAQs", key: "faq" },
                  { href: "/nextgen-school-technology/privacy", label: "Student Privacy", key: "privacy" },
                  { href: "/nextgen-school-technology/terms", label: "School Terms", key: "terms" },
                ].map((tab) => (
                  <Link
                    key={tab.key}
                    href={tab.href}
                    className={`px-4 py-2 rounded-xl text-xs font-extrabold border transition-colors ${
                      mode === tab.key
                        ? "bg-[#145C43] border-[#145C43] text-white"
                        : "bg-[#FFFFFF] dark:bg-[#0D1E18] border-[#DCE5E0] dark:border-[#1E3B31] text-[#253B35] dark:text-[#E2ECE7] hover:border-[#145C43]"
                    }`}
                  >
                    {tab.label}
                  </Link>
                ))}
              </div>
            </div>
          </section>

          <section className="container mx-auto px-4 sm:px-6 py-12 lg:py-16 max-w-4xl space-y-6">
            {mode === "faq" ? (
              <div className="space-y-3">
                {FAQ_ITEMS.map((item, idx) => {
                  const isOpen = openFaq === idx;
                  return (
                    <div
                      key={item.q}
                      className="rounded-2xl border border-[#DCE5E0] dark:border-[#1E3B31] bg-[#FFFFFF] dark:bg-[#0D1E18] overflow-hidden shadow-sm"
                    >
                      <button
                        type="button"
                        onClick={() => setOpenFaq(isOpen ? null : idx)}
                        className="w-full flex items-center justify-between gap-3 p-5 text-left font-extrabold text-sm sm:text-base text-[#253B35] dark:text-white"
                      >
                        <span>{item.q}</span>
                        <ChevronDown
                          className={`w-4 h-4 text-[#145C43] dark:text-[#8CD4B8] shrink-0 transition-transform ${
                            isOpen ? "rotate-180" : ""
                          }`}
                        />
                      </button>
                      {isOpen && (
                        <div className="px-5 pb-5 text-xs sm:text-sm text-[#4E635D] dark:text-[#B5CCC3] border-t border-[#E3ECE7] dark:border-[#1E3B31] pt-3.5 leading-relaxed">
                          {item.a}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-5">
                {sections.map((section) => (
                  <div
                    key={section.title}
                    className="rounded-3xl border border-[#DCE5E0] dark:border-[#1E3B31] bg-[#FFFFFF] dark:bg-[#0D1E18] p-6 sm:p-7 space-y-3.5 shadow-sm"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <h2 className="text-lg sm:text-xl font-extrabold text-[#253B35] dark:text-white">
                        {section.title}
                      </h2>
                      <span className="text-[11px] font-extrabold px-2.5 py-1 rounded-full bg-[#D1FAE5] text-[#065F46] dark:bg-[#064E3B] dark:text-[#6EE7B7]">
                        {section.badge}
                      </span>
                    </div>
                    <p className="text-xs sm:text-sm text-[#4E635D] dark:text-[#B5CCC3] leading-relaxed">
                      {section.body}
                    </p>
                    <ul className="space-y-2 pt-1">
                      {section.bullets.map((bullet) => (
                        <li
                          key={bullet}
                          className="flex items-start gap-2.5 text-xs sm:text-sm font-semibold text-[#253B35] dark:text-[#E2ECE7]"
                        >
                          <CheckCircle2 className="w-4 h-4 text-[#10B981] shrink-0 mt-0.5" />
                          <span>{bullet}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            )}

            <div className="rounded-3xl bg-[#F3F6F4] dark:bg-[#0D1E18] border border-[#DCE5E0] dark:border-[#1E3B31] p-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
              <div className="flex items-start gap-3">
                <div className="w-10 h-10 rounded-xl bg-[#145C43] text-white flex items-center justify-center shrink-0">
                  <School className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-sm sm:text-base font-extrabold text-[#253B35] dark:text-white">
                    Need help with School Onboarding or Student Accounts?
                  </h3>
                  <p className="text-xs text-[#4E635D] dark:text-[#A9C2B8]">
                    Write to info@weboryskills.in or support@weboryskills.in
                  </p>
                </div>
              </div>
              <Link
                href="/nextgen-school-technology/for-school"
                className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-[#145C43] hover:bg-[#0F4633] text-white text-xs sm:text-sm font-bold shrink-0 transition-colors"
              >
                <ShieldCheck className="w-4 h-4" /> For Schools
              </Link>
            </div>
          </section>
        </main>

        <NgpFooter />
      </div>
    </div>
  );
}
