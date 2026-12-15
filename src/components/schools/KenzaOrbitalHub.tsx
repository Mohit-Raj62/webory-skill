"use client";

import { useState } from "react";
import Link from "next/link";
import {
  Terminal,
  Globe,
  Bot,
  GitBranch,
  BarChart3,
  BookOpen,
  Rocket,
  Puzzle,
  Award,
  Sparkles,
  ArrowRight,
  CheckCircle2,
} from "lucide-react";

interface SkillNode {
  id: string;
  label: string;
  grade: string;
  desc: string;
  ring: "inner" | "outer";
  angleDeg: number;
  icon: React.ComponentType<{ className?: string }>;
  accent: string;
}

const SKILL_NODES: SkillNode[] = [
  {
    id: "prompting",
    label: "SMART PROMPTING",
    grade: "Class 5–12",
    desc: "Ask clear questions & learn concepts step-by-step with AI.",
    ring: "inner",
    angleDeg: -90,
    icon: Sparkles,
    accent: "#F59E0B",
  },
  {
    id: "python",
    label: "PYTHON LAB",
    grade: "Class 6–12",
    desc: "Write clean scripts, loops, functions & math solvers.",
    ring: "inner",
    angleDeg: -18,
    icon: Terminal,
    accent: "#10B981",
  },
  {
    id: "data",
    label: "DATA & CHARTS",
    grade: "Class 8–12",
    desc: "Visualize marks, weather & science datasets cleanly.",
    ring: "inner",
    angleDeg: 54,
    icon: BarChart3,
    accent: "#0EA5E9",
  },
  {
    id: "web",
    label: "HTML & WEB",
    grade: "Class 5–10",
    desc: "Build live school pages, timetables & club portals.",
    ring: "inner",
    angleDeg: 126,
    icon: Globe,
    accent: "#F97316",
  },
  {
    id: "logic",
    label: "FLOWCHARTS",
    grade: "Class 5–9",
    desc: "Visual step-by-step thinking before writing syntax.",
    ring: "inner",
    angleDeg: 198,
    icon: GitBranch,
    accent: "#8B5CF6",
  },
  {
    id: "practicals",
    label: "BOARD PRACTICALS",
    grade: "Class 9–12",
    desc: "CBSE, ICSE & State Board computer lab programs ready to run.",
    ring: "outer",
    angleDeg: -54,
    icon: BookOpen,
    accent: "#14B8A6",
  },
  {
    id: "projects",
    label: "MINI PROJECTS",
    grade: "Class 5–12",
    desc: "Calculators, quiz graders & science exhibition apps.",
    ring: "outer",
    angleDeg: 18,
    icon: Rocket,
    accent: "#EF4444",
  },
  {
    id: "quizzes",
    label: "QUIZZES & XP",
    grade: "Class 5–12",
    desc: "5-minute daily challenges with streak & badge rewards.",
    ring: "outer",
    angleDeg: 90,
    icon: Puzzle,
    accent: "#F59E0B",
  },
  {
    id: "certificates",
    label: "QR CREDENTIALS",
    grade: "All Tracks",
    desc: "Shareable, verified student achievement certificates.",
    ring: "outer",
    angleDeg: 162,
    icon: Award,
    accent: "#10B981",
  },
  {
    id: "safe-ai",
    label: "HINT-FIRST AI",
    grade: "100% Kid-Safe",
    desc: "Explains the logic first instead of giving copy-paste code.",
    ring: "outer",
    angleDeg: 234,
    icon: Bot,
    accent: "#2563EB",
  },
];

const CENTER = 240;
const INNER_R = 112;
const OUTER_R = 190;

function polarPoint(ring: "inner" | "outer", angleDeg: number) {
  const rad = (angleDeg * Math.PI) / 180;
  const r = ring === "inner" ? INNER_R : OUTER_R;
  return {
    x: CENTER + r * Math.cos(rad),
    y: CENTER + r * Math.sin(rad),
  };
}

export function KenzaOrbitalHub() {
  const [activeId, setActiveId] = useState<string>("python");
  const activeNode = SKILL_NODES.find((n) => n.id === activeId) || SKILL_NODES[1];

  return (
    <section className="container mx-auto px-4 sm:px-6 py-10 lg:py-16">
      <div className="rounded-3xl border border-[#DCE5E0] dark:border-[#1E3B31] bg-gradient-to-br from-[#F8FBFA] via-[#FFFFFF] to-[#F3F6F4] dark:from-[#0A1712] dark:via-[#0D1E18] dark:to-[#081410] p-6 sm:p-10 lg:p-12 shadow-sm overflow-hidden">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
          {/* Left Content */}
          <div className="lg:col-span-5 space-y-5">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#D1FAE5] dark:bg-[#064E3B] text-[11px] font-extrabold uppercase tracking-wider text-[#065F46] dark:text-[#6EE7B7]">
              <Sparkles className="w-3.5 h-3.5" /> Connected Skill Ecosystem
            </span>

            <h2 className="text-2xl sm:text-4xl font-black tracking-tight text-[#253B35] dark:text-white leading-tight">
              One Central Hub.{" "}
              <span className="text-[#145C43] dark:text-[#6EE7B7]">
                10 Future-Ready Skills.
              </span>
            </h2>

            <p className="text-sm sm:text-base text-[#4E635D] dark:text-[#B5CCC3] leading-relaxed">
              Every student starts at the center with logic and builds Python, Web, Safe AI, and verified school projects inside one connected cloud workspace.
            </p>

            {/* Active Node Detail Pill */}
            <div className="rounded-2xl bg-[#FFFFFF] dark:bg-[#081410] border border-[#DCE5E0] dark:border-[#1E3B31] p-4 shadow-sm space-y-1.5 transition-all">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-black uppercase tracking-wider text-[#145C43] dark:text-[#6EE7B7]">
                  {activeNode.label}
                </span>
                <span className="px-2.5 py-0.5 rounded-full bg-[#FEF3C7] dark:bg-[#78350F]/40 text-[10px] font-extrabold text-[#92400E] dark:text-[#FCD34D]">
                  {activeNode.grade}
                </span>
              </div>
              <p className="text-xs sm:text-sm text-[#4E635D] dark:text-[#B5CCC3]">
                {activeNode.desc}
              </p>
            </div>

            <ul className="space-y-2 text-xs sm:text-sm font-semibold text-[#253B35] dark:text-[#E2ECE7]">
              {[
                "Hover or tap any skill icon in the orbit to explore",
                "Zero extra software — runs smoothly in school browsers",
              ].map((pt) => (
                <li key={pt} className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-[#10B981] shrink-0" />
                  <span>{pt}</span>
                </li>
              ))}
            </ul>

            <div className="pt-1 flex flex-wrap gap-3">
              <Link
                href="/nextgen-school-technology/student-hub"
                className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-[#145C43] hover:bg-[#0F4633] text-white text-sm font-bold shadow-sm transition-colors"
              >
                Open Student Hub <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                href="/nextgen-school-technology/program"
                className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-[#FFFFFF] dark:bg-[#081410] border border-[#DCE5E0] dark:border-[#1E3B31] text-[#253B35] dark:text-white hover:border-[#145C43] text-sm font-bold transition-colors"
              >
                Full Curriculum
              </Link>
            </div>
          </div>

          {/* Right Orbital Skill Network (Rotating Dual Orbits + Center KENZA Logo) */}
          <div className="lg:col-span-7 flex items-center justify-center">
            <style>{`
              @keyframes kenzaOrbitCw {
                from { transform: rotate(0deg); }
                to { transform: rotate(360deg); }
              }
              @keyframes kenzaOrbitCcw {
                from { transform: rotate(0deg); }
                to { transform: rotate(-360deg); }
              }
              .kenza-orbit-inner {
                animation: kenzaOrbitCw 38s linear infinite;
              }
              .kenza-orbit-inner-counter {
                animation: kenzaOrbitCcw 38s linear infinite;
              }
              .kenza-orbit-outer {
                animation: kenzaOrbitCcw 54s linear infinite;
              }
              .kenza-orbit-outer-counter {
                animation: kenzaOrbitCw 54s linear infinite;
              }
              .kenza-orbit-stage:hover .kenza-orbit-anim {
                animation-play-state: paused;
              }
              @media (prefers-reduced-motion: reduce) {
                .kenza-orbit-anim {
                  animation: none !important;
                }
              }
            `}</style>

            <div className="kenza-orbit-stage relative w-full max-w-[480px] aspect-square select-none">
              {/* Stationary Concentric Guide Rings */}
              <svg
                viewBox="0 0 480 480"
                className="pointer-events-none absolute inset-0 w-full h-full overflow-visible"
                aria-hidden="true"
              >
                <circle
                  cx={CENTER}
                  cy={CENTER}
                  r={INNER_R}
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1"
                  strokeDasharray="4 6"
                  className="text-[#CBD5E1] dark:text-[#1E3B31]"
                />
                <circle
                  cx={CENTER}
                  cy={CENTER}
                  r={OUTER_R}
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1"
                  strokeDasharray="4 6"
                  className="text-[#CBD5E1] dark:text-[#1E3B31]"
                />
              </svg>

              {/* Inner Ring Layer (Clockwise Rotation + Counter-Rotating Upright Nodes) */}
              <div className="kenza-orbit-anim kenza-orbit-inner pointer-events-none absolute inset-0 origin-center">
                <svg
                  viewBox="0 0 480 480"
                  className="absolute inset-0 w-full h-full overflow-visible"
                  aria-hidden="true"
                >
                  {SKILL_NODES.filter((n) => n.ring === "inner").map((node, i) => {
                    const pt = polarPoint(node.ring, node.angleDeg);
                    const isActive = node.id === activeId;
                    return (
                      <g key={node.id}>
                        <path
                          d={`M ${CENTER} ${CENTER} L ${pt.x.toFixed(1)} ${pt.y.toFixed(1)}`}
                          fill="none"
                          stroke={isActive ? node.accent : "currentColor"}
                          strokeWidth={isActive ? "1.8" : "1"}
                          strokeOpacity={isActive ? "0.75" : "0.35"}
                          strokeDasharray="3 4"
                          className="text-[#94A3B8] dark:text-[#23473A] transition-colors duration-300"
                        />
                        <circle r={isActive ? "3.6" : "2.4"} fill={node.accent} opacity="0.9">
                          <animateMotion
                            dur={`${2.8 + (i % 3) * 0.45}s`}
                            begin={`${(i * 0.35).toFixed(2)}s`}
                            repeatCount="indefinite"
                            path={`M ${CENTER} ${CENTER} L ${pt.x.toFixed(1)} ${pt.y.toFixed(1)}`}
                          />
                        </circle>
                      </g>
                    );
                  })}
                </svg>

                {SKILL_NODES.filter((n) => n.ring === "inner").map((node) => {
                  const pt = polarPoint(node.ring, node.angleDeg);
                  const Icon = node.icon;
                  const isActive = node.id === activeId;
                  const leftPct = `${(pt.x / 480) * 100}%`;
                  const topPct = `${(pt.y / 480) * 100}%`;

                  return (
                    <div
                      key={node.id}
                      style={{ left: leftPct, top: topPct }}
                      className={`pointer-events-auto absolute -translate-x-1/2 -translate-y-1/2 ${
                        isActive ? "z-20" : "z-10"
                      }`}
                    >
                      <button
                        type="button"
                        onMouseEnter={() => setActiveId(node.id)}
                        onFocus={() => setActiveId(node.id)}
                        onClick={() => setActiveId(node.id)}
                        className={`kenza-orbit-anim kenza-orbit-inner-counter group flex flex-col items-center gap-1 focus:outline-none transition-transform duration-200 ${
                          isActive ? "scale-110" : "hover:scale-105"
                        }`}
                      >
                        <span
                          className={`w-9 h-9 sm:w-11 sm:h-11 rounded-full flex items-center justify-center border shadow-sm transition-all ${
                            isActive
                              ? "bg-[#FFFFFF] dark:bg-[#0F241D] border-[#10B981] shadow-md"
                              : "bg-[#FFFFFF]/95 dark:bg-[#0D1E18]/95 border-[#DCE5E0] dark:border-[#1E3B31] group-hover:border-[#10B981]/60"
                          }`}
                        >
                          <span style={{ color: node.accent }}>
                            <Icon className="w-4 h-4 sm:w-[18px] sm:h-[18px]" />
                          </span>
                        </span>
                        <span
                          className={`px-1.5 py-0.5 rounded-md text-[7px] sm:text-[8.5px] font-extrabold uppercase tracking-wider whitespace-nowrap leading-none transition-colors ${
                            isActive
                              ? "bg-[#145C43] text-white dark:bg-[#10B981] dark:text-[#081410] shadow-xs"
                              : "bg-[#FFFFFF]/90 dark:bg-[#081410]/90 text-[#4E635D] dark:text-[#A9C2B8]"
                          }`}
                        >
                          {node.label}
                        </span>
                      </button>
                    </div>
                  );
                })}
              </div>

              {/* Outer Ring Layer (Counter-Clockwise Rotation + Counter-Rotating Upright Nodes) */}
              <div className="kenza-orbit-anim kenza-orbit-outer pointer-events-none absolute inset-0 origin-center">
                <svg
                  viewBox="0 0 480 480"
                  className="absolute inset-0 w-full h-full overflow-visible"
                  aria-hidden="true"
                >
                  {SKILL_NODES.filter((n) => n.ring === "outer").map((node, i) => {
                    const pt = polarPoint(node.ring, node.angleDeg);
                    const isActive = node.id === activeId;
                    return (
                      <g key={node.id}>
                        <path
                          d={`M ${CENTER} ${CENTER} L ${pt.x.toFixed(1)} ${pt.y.toFixed(1)}`}
                          fill="none"
                          stroke={isActive ? node.accent : "currentColor"}
                          strokeWidth={isActive ? "1.8" : "1"}
                          strokeOpacity={isActive ? "0.75" : "0.3"}
                          strokeDasharray="3 4"
                          className="text-[#94A3B8] dark:text-[#23473A] transition-colors duration-300"
                        />
                        <circle r={isActive ? "3.6" : "2.4"} fill={node.accent} opacity="0.9">
                          <animateMotion
                            dur={`${3.1 + (i % 3) * 0.45}s`}
                            begin={`${(i * 0.4).toFixed(2)}s`}
                            repeatCount="indefinite"
                            path={`M ${CENTER} ${CENTER} L ${pt.x.toFixed(1)} ${pt.y.toFixed(1)}`}
                          />
                        </circle>
                      </g>
                    );
                  })}
                </svg>

                {SKILL_NODES.filter((n) => n.ring === "outer").map((node) => {
                  const pt = polarPoint(node.ring, node.angleDeg);
                  const Icon = node.icon;
                  const isActive = node.id === activeId;
                  const leftPct = `${(pt.x / 480) * 100}%`;
                  const topPct = `${(pt.y / 480) * 100}%`;

                  return (
                    <div
                      key={node.id}
                      style={{ left: leftPct, top: topPct }}
                      className={`pointer-events-auto absolute -translate-x-1/2 -translate-y-1/2 ${
                        isActive ? "z-20" : "z-10"
                      }`}
                    >
                      <button
                        type="button"
                        onMouseEnter={() => setActiveId(node.id)}
                        onFocus={() => setActiveId(node.id)}
                        onClick={() => setActiveId(node.id)}
                        className={`kenza-orbit-anim kenza-orbit-outer-counter group flex flex-col items-center gap-1 focus:outline-none transition-transform duration-200 ${
                          isActive ? "scale-110" : "hover:scale-105"
                        }`}
                      >
                        <span
                          className={`w-9 h-9 sm:w-11 sm:h-11 rounded-full flex items-center justify-center border shadow-sm transition-all ${
                            isActive
                              ? "bg-[#FFFFFF] dark:bg-[#0F241D] border-[#10B981] shadow-md"
                              : "bg-[#FFFFFF]/95 dark:bg-[#0D1E18]/95 border-[#DCE5E0] dark:border-[#1E3B31] group-hover:border-[#10B981]/60"
                          }`}
                        >
                          <span style={{ color: node.accent }}>
                            <Icon className="w-4 h-4 sm:w-[18px] sm:h-[18px]" />
                          </span>
                        </span>
                        <span
                          className={`px-1.5 py-0.5 rounded-md text-[7px] sm:text-[8.5px] font-extrabold uppercase tracking-wider whitespace-nowrap leading-none transition-colors ${
                            isActive
                              ? "bg-[#145C43] text-white dark:bg-[#10B981] dark:text-[#081410] shadow-xs"
                              : "bg-[#FFFFFF]/90 dark:bg-[#081410]/90 text-[#4E635D] dark:text-[#A9C2B8]"
                          }`}
                        >
                          {node.label}
                        </span>
                      </button>
                    </div>
                  );
                })}
              </div>

              {/* Stationary Center Brand Hub with KENZA Icon */}
              <div className="pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 z-30 flex flex-col items-center">
                <div className="relative w-16 h-16 sm:w-20 sm:h-20 rounded-full bg-[#FFFFFF] dark:bg-[#0D1E18] border-2 border-[#10B981]/40 shadow-[0_12px_36px_-8px_rgba(20,92,67,0.35)] flex items-center justify-center p-3">
                  <div className="pointer-events-none absolute -inset-2 rounded-full border border-[#10B981]/20 animate-pulse" />
                  <img
                    src="/images/ngp/ngp-icon.png"
                    alt="KENZA School of Future Skills Center Emblem"
                    className="w-full h-full object-contain"
                  />
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
