"use client";

import { useRef } from "react";
import Link from "next/link";
import { motion, useScroll, useSpring, useTransform, type MotionValue } from "framer-motion";
import {
  CheckCircle2,
  Compass,
  Terminal,
  Bot,
  Rocket,
  Trophy,
  Award,
  ArrowRight,
  ShieldCheck,
} from "lucide-react";

interface JourneyStep {
  num: string;
  stepTag: string;
  title: string;
  desc: string;
  ctaLabel?: string;
  ctaHref?: string;
  panelTitle: string;
  panelIcon: React.ComponentType<{ className?: string }>;
  items: string[];
  badgeLeft: string;
  badgeRight: string;
  cardBg: string;
  accentDot: string;
  accentText: string;
  numTint: string;
  iconColor: string;
}

const JOURNEY_STEPS: JourneyStep[] = [
  {
    num: "01",
    stepTag: "STEP 01",
    title: "School & Batch Setup",
    desc: "Fast 7-day onboarding for partner schools and individual Class 5–12 learners with unified Webory portal access.",
    panelTitle: "ONBOARDING & SETUP",
    panelIcon: Compass,
    items: [
      "Zero software install — browser ready",
      "Class 5–7, 8–10 & 11–12 grade mapping",
      "Unified student login & progress sync",
    ],
    badgeLeft: "7-DAY LAUNCH",
    badgeRight: "VERIFIED SYSTEM",
    cardBg: "bg-[#ECFDF5] dark:bg-[#0B2219] border-[#A7F3D0] dark:border-[#1E4738]",
    accentDot: "bg-[#10B981]",
    accentText: "text-[#065F46] dark:text-[#6EE7B7]",
    numTint: "text-[#A7F3D0] dark:text-[#163A2C]",
    iconColor: "text-[#34D399]",
  },
  {
    num: "02",
    stepTag: "STEP 02",
    title: "Interactive Coding Labs",
    desc: "Students write real Python, HTML/CSS, and logic scripts right inside the browser during computer periods or at home.",
    panelTitle: "CLOUD CODE SANDBOX",
    panelIcon: Terminal,
    items: [
      "Instant Python & JavaScript runner",
      "Live HTML & CSS school web studio",
      "CBSE / ICSE practical ready templates",
    ],
    badgeLeft: "LIVE CLOUD IDE",
    badgeRight: "CLASS 5–12",
    cardBg: "bg-[#EFF6FF] dark:bg-[#0C1D33] border-[#BFDBFE] dark:border-[#1E3A5F]",
    accentDot: "bg-[#3B82F6]",
    accentText: "text-[#1E40AF] dark:text-[#93C5FD]",
    numTint: "text-[#BFDBFE] dark:text-[#172F4F]",
    iconColor: "text-[#60A5FA]",
  },
  {
    num: "03",
    stepTag: "STEP 03",
    title: "Hint-First AI Study Buddy",
    desc: "Safe AI mentorship that gives step-by-step hints and real-life examples instead of spoon-feeding assignment answers.",
    panelTitle: "KID-SAFE AI GUIDANCE",
    panelIcon: Bot,
    items: [
      "Explains bugs & logic cleanly",
      "100% ad-free distraction-free chat",
      "Supports CBSE & NEP 2020 AI modules",
    ],
    badgeLeft: "SAFE AI GUARDRAILS",
    badgeRight: "HINT-FIRST",
    cardBg: "bg-[#FFFBEB] dark:bg-[#21190A] border-[#FDE68A] dark:border-[#4D3B16]",
    accentDot: "bg-[#F59E0B]",
    accentText: "text-[#92400E] dark:text-[#FCD34D]",
    numTint: "text-[#FDE68A] dark:text-[#3B2D10]",
    iconColor: "text-[#FBBF24]",
  },
  {
    num: "04",
    stepTag: "STEP 04",
    title: "Real Student Projects",
    desc: "Learners build science quiz graders, digital notice boards, calculators, and campus exhibition models step by step.",
    panelTitle: "PROJECT MILESTONES",
    panelIcon: Rocket,
    items: [
      "Hands-on Class 5–12 starter builds",
      "Annual school tech showcase ready",
      "Printable revision cheat sheets",
    ],
    badgeLeft: "PORTFOLIO READY",
    badgeRight: "EXHIBITION TRACK",
    cardBg: "bg-[#F5F3FF] dark:bg-[#19122B] border-[#DDD6FE] dark:border-[#35285C]",
    accentDot: "bg-[#8B5CF6]",
    accentText: "text-[#5B21B6] dark:text-[#C4B5FD]",
    numTint: "text-[#DDD6FE] dark:text-[#2B204A]",
    iconColor: "text-[#A78BFA]",
  },
  {
    num: "05",
    stepTag: "STEP 05",
    title: "Quizzes, Streaks & XP",
    desc: "Short 5-minute logic quizzes and practical challenges reward XP and unlock progressive student achievement badges.",
    panelTitle: "DAILY PRACTICE ENGINE",
    panelIcon: Trophy,
    items: [
      "+10 XP per live lab run, +25 XP quizzes",
      "Unlock Explorer to Kenza Hero badges",
      "Instant answer explanations & hints",
    ],
    badgeLeft: "GAMIFIED PRACTICE",
    badgeRight: "NEP 2020 READY",
    cardBg: "bg-[#ECFEFF] dark:bg-[#0A2126] border-[#A5F3FC] dark:border-[#164E5C]",
    accentDot: "bg-[#06B6D4]",
    accentText: "text-[#155E75] dark:text-[#67E8F9]",
    numTint: "text-[#A5F3FC] dark:text-[#123D47]",
    iconColor: "text-[#22D3EE]",
  },
  {
    num: "06",
    stepTag: "STEP 06",
    title: "QR-Verified Credentials",
    desc: "Complete modules and projects to earn QR-verifiable certificates backed by Webory Skills for schools and parents.",
    ctaLabel: "START YOUR JOURNEY",
    ctaHref: "/nextgen-school-technology/student-hub",
    panelTitle: "VERIFIED STUDENT PASS",
    panelIcon: Award,
    items: [
      "Shareable QR-verified credentials",
      "Foundation, Builder & Innovator tiers",
      "Parent & Principal verifiable records",
    ],
    badgeLeft: "WEBORY SKILLS",
    badgeRight: "VERIFIED PASS",
    cardBg: "bg-[#FFF1F2] dark:bg-[#24111A] border-[#FECDD3] dark:border-[#522336]",
    accentDot: "bg-[#F43F5E]",
    accentText: "text-[#9F1239] dark:text-[#FDA4AF]",
    numTint: "text-[#FECDD3] dark:text-[#401B2B]",
    iconColor: "text-[#FB7185]",
  },
];

function JourneyCard({
  step,
  idx,
  total,
  progress,
}: {
  step: JourneyStep;
  idx: number;
  total: number;
  progress: MotionValue<number>;
}) {
  const PanelIcon = step.panelIcon;
  const stickyTopPx = 86 + idx * 16;
  const targetScale = 1 - (total - 1 - idx) * 0.032;
  const rangeStart = idx / total;
  const scale = useTransform(progress, [rangeStart, 1], [1, targetScale]);
  const y = useTransform(progress, [rangeStart, 1], [0, -(total - 1 - idx) * 4]);

  return (
    <div
      style={{ top: `${stickyTopPx}px` }}
      className={`sticky ${idx < total - 1 ? "mb-12 sm:mb-16 lg:mb-20" : "mb-0"}`}
    >
      <motion.div
        style={{ scale, y }}
        className={`origin-top will-change-transform rounded-3xl border shadow-[0_18px_46px_-16px_rgba(15,23,42,0.12)] dark:shadow-[0_20px_50px_-14px_rgba(0,0,0,0.65)] p-7 sm:p-10 lg:p-14 min-h-[300px] sm:min-h-[350px] flex items-center ${step.cardBg}`}
      >
        <div className="w-full grid grid-cols-1 lg:grid-cols-12 gap-7 lg:gap-10 items-center">
          {/* Left: Step Copy */}
          <div className="lg:col-span-6 space-y-4 relative">
            <div className="flex items-center justify-between gap-2">
              <span
                className={`inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/75 dark:bg-black/25 text-xs font-black uppercase tracking-widest ${step.accentText}`}
              >
                <span className={`w-2 h-2 rounded-full ${step.accentDot}`} />
                {step.stepTag}
              </span>
              <span className={`lg:hidden text-3xl font-black select-none ${step.numTint}`}>
                {step.num}
              </span>
            </div>

            <h3 className="text-2xl sm:text-3xl lg:text-[34px] font-black tracking-tight text-[#1E293B] dark:text-white leading-tight">
              {step.title}
            </h3>

            <p className="text-sm sm:text-base text-[#475569] dark:text-[#CBD5E1] leading-relaxed max-w-lg">
              {step.desc}
            </p>

            {step.ctaHref && step.ctaLabel && (
              <div className="pt-2">
                <Link
                  href={step.ctaHref}
                  className={`inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#145C43] hover:bg-[#0F4633] text-white text-xs sm:text-sm font-extrabold uppercase tracking-wider shadow-sm transition-colors`}
                >
                  {step.ctaLabel} <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
            )}
          </div>

          {/* Right: Watermark Number + Sleek Contrast Panel */}
          <div className="lg:col-span-6 flex items-stretch gap-5">
            <div
              aria-hidden="true"
              className={`hidden xl:flex items-start pt-1 text-7xl font-black tracking-tighter select-none leading-none ${step.numTint}`}
            >
              {step.num}
            </div>

            <div className="flex-1 rounded-2xl bg-[#0F172A] dark:bg-[#07110D] border border-[#1E293B] dark:border-[#1E3B31] text-white p-6 sm:p-7 shadow-lg flex flex-col justify-between gap-5">
              <div className="space-y-3.5">
                <div className="flex items-center gap-2 text-[11px] font-extrabold uppercase tracking-[0.14em] text-[#94A3B8]">
                  <PanelIcon className={`w-4 h-4 ${step.iconColor}`} />
                  <span>{step.panelTitle}</span>
                </div>

                <ul className="space-y-2.5">
                  {step.items.map((item) => (
                    <li
                      key={item}
                      className="flex items-start gap-2.5 text-xs sm:text-sm font-semibold text-[#E2E8F0]"
                    >
                      <CheckCircle2 className={`w-4 h-4 ${step.iconColor} shrink-0 mt-0.5`} />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="pt-3.5 border-t border-white/10 flex items-center justify-between text-[10px] font-extrabold uppercase tracking-wider text-[#94A3B8]">
                <span>{step.badgeLeft}</span>
                <span className={`inline-flex items-center gap-1 ${step.iconColor}`}>
                  <ShieldCheck className="w-3.5 h-3.5" /> {step.badgeRight}
                </span>
              </div>
            </div>
          </div>
        </div>
      </motion.div>
    </div>
  );
}

export function KenzaJourneyStack() {
  const stackRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: stackRef,
    offset: ["start start", "end end"],
  });
  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 110,
    damping: 26,
    mass: 0.45,
    restDelta: 0.001,
  });

  return (
    <section className="bg-[#FFFFFF] dark:bg-[#081410] border-y border-[#DCE5E0] dark:border-[#1B332A] py-16 lg:py-24">
      <div className="container mx-auto px-4 sm:px-6 max-w-6xl">
        {/* Top Centered Header */}
        <div className="text-center max-w-2xl mx-auto mb-14 lg:mb-20 space-y-3">
          <div className="text-xs font-extrabold uppercase tracking-[0.18em] text-[#4E635D] dark:text-[#A9C2B8]">
            YOUR KENZA JOURNEY
          </div>
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-black tracking-tight leading-tight text-[#253B35] dark:text-white">
            FROM{" "}
            <span className="bg-gradient-to-r from-[#145C43] via-[#10B981] to-[#F59E0B] bg-clip-text text-transparent">
              CLASS 5 TO FUTURE INNOVATOR
            </span>
          </h2>
          <p className="text-sm sm:text-base text-[#4E635D] dark:text-[#B5CCC3] max-w-xl mx-auto">
            A structured learning journey designed for Indian school classrooms, practical coding, and NEP 2020 skill readiness.
          </p>
        </div>

        {/* Sticky Stacking Step Cards Track */}
        <div ref={stackRef} className="relative pb-6">
          {JOURNEY_STEPS.map((step, idx) => (
            <JourneyCard
              key={step.num}
              step={step}
              idx={idx}
              total={JOURNEY_STEPS.length}
              progress={smoothProgress}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
