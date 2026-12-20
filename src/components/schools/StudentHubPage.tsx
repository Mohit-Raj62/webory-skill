"use client";

import { useState, useEffect, useMemo } from "react";
import Link from "next/link";
import { useAuth } from "@/components/auth/session-provider";
import { NgpLogo } from "@/components/schools/NgpLogo";
import { NgpFooter } from "@/components/schools/NgpFooter";
import { useIsStandaloneApp } from "@/components/schools/useIsStandaloneApp";
import {
  BOARD_PRACTICALS,
  STARTER_PROJECTS,
  HUB_QUIZZES,
  CHEAT_SHEETS,
  STUDENT_SHOWCASE,
  type GradeFilter,
  type CodeKind,
} from "@/components/schools/studentHubData";
import {
  Sun,
  Moon,
  Menu,
  X,
  User,
  ArrowRight,
  Play,
  Copy,
  Check,
  Terminal,
  Rocket,
  Puzzle,
  Bot,
  FileText,
  Trophy,
  Sparkles,
  Flame,
  Award,
  Send,
  Loader2,
  Printer,
  CheckCircle2,
  XCircle,
  Code2,
} from "lucide-react";

type HubTab = "practicals" | "projects" | "quizzes" | "ai" | "cheatsheets" | "showcase";

const TABS: { id: HubTab; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
  { id: "practicals", label: "Board Practicals", icon: Terminal },
  { id: "projects", label: "Starter Projects", icon: Rocket },
  { id: "quizzes", label: "Quizzes & XP", icon: Puzzle },
  { id: "ai", label: "AI Study Buddy", icon: Bot },
  { id: "cheatsheets", label: "Cheat Sheets", icon: FileText },
  { id: "showcase", label: "Student Showcase", icon: Trophy },
];

export function StudentHubPage() {
  const { user } = useAuth();
  const [isDark, setIsDark] = useState(false);
  const [mounted, setMounted] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const isStandalone = useIsStandaloneApp();

  const [activeTab, setActiveTab] = useState<HubTab>("practicals");
  const [gradeFilter, setGradeFilter] = useState<GradeFilter>("All");

  // Persistent Student XP & Streak
  const [xp, setXp] = useState(100);
  const [streak, setStreak] = useState(1);

  // Embedded Live Workspace Runner
  const [runnerTitle, setRunnerTitle] = useState("Table of 9 — Python Lab");
  const [runnerLang, setRunnerLang] = useState<CodeKind>("python");
  const [runnerCode, setRunnerCode] = useState(BOARD_PRACTICALS[0].code);
  const [runnerOutput, setRunnerOutput] = useState("Click 'Run Live' to test or edit this code.");
  const [isRunning, setIsRunning] = useState(false);
  const [runError, setRunError] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  // Quizzes state
  const [answeredMap, setAnsweredMap] = useState<Record<string, number>>({});

  // School-Safe AI Study Buddy state
  const [aiInput, setAiInput] = useState("");
  const [aiLoading, setAiLoading] = useState(false);
  const [aiHistory, setAiHistory] = useState<{ role: "ai" | "user"; text: string }[]>([
    {
      role: "ai",
      text: "Hi! I am your Kenza Hint-First Study Buddy. Ask any Class 5–12 Python, HTML, Flowchart, or AI question — I will explain step by step so you understand why!",
    },
  ]);

  useEffect(() => {
    setMounted(true);
    try {
      const savedTheme = localStorage.getItem("ngp-theme");
      if (savedTheme === "dark") setIsDark(true);
      if (savedTheme === "light") setIsDark(false);

      const savedXp = Number(localStorage.getItem("ngp-hub-xp"));
      if (!Number.isNaN(savedXp) && savedXp > 0) setXp(savedXp);

      const savedStreak = Number(localStorage.getItem("ngp-hub-streak"));
      if (!Number.isNaN(savedStreak) && savedStreak > 0) setStreak(savedStreak);

      const tabParam = new URLSearchParams(window.location.search).get("tab");
      if (
        tabParam === "practicals" ||
        tabParam === "projects" ||
        tabParam === "quizzes" ||
        tabParam === "ai" ||
        tabParam === "cheatsheets" ||
        tabParam === "showcase"
      ) {
        setActiveTab(tabParam);
      }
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

  const awardXp = (points: number) => {
    setXp((prev) => {
      const next = prev + points;
      try {
        localStorage.setItem("ngp-hub-xp", String(next));
      } catch {
        // Ignore storage errors
      }
      return next;
    });
  };

  const loadIntoRunner = (title: string, language: CodeKind, code: string) => {
    setRunnerTitle(title);
    setRunnerLang(language);
    setRunnerCode(code);
    setRunError(false);
    setRunnerOutput(
      language === "html"
        ? "Live HTML preview updated! Edit any text or style below."
        : "Loaded into Cloud Runner! Click 'Run Live' to see real output."
    );
    document.getElementById("hub-live-runner")?.scrollIntoView({ behavior: "smooth", block: "nearest" });
  };

  const handleCopy = async (id: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(id);
      setTimeout(() => setCopiedId(null), 1500);
    } catch {
      // Ignore clipboard failures
    }
  };

  const runLiveCode = async () => {
    if (runnerLang === "html" || !runnerCode.trim()) return;
    setIsRunning(true);
    setRunError(false);
    setRunnerOutput("Running on Webory Cloud Code Engine...");
    try {
      const res = await fetch("/api/code/run", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ language: runnerLang, content: runnerCode }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Execution failed");
      const stdout = data?.run?.stdout || "";
      const stderr = data?.run?.stderr || "";
      const fallback = data?.run?.output || "";
      if (stderr && !stdout) {
        setRunError(true);
        setRunnerOutput(stderr);
      } else {
        setRunnerOutput((stdout || fallback || "(Finished with no printed output)").trim());
        awardXp(10);
      }
    } catch (err: unknown) {
      setRunError(true);
      setRunnerOutput(err instanceof Error ? err.message : "Could not run code right now.");
    } finally {
      setIsRunning(false);
    }
  };

  const handleQuizSelect = (qId: string, optionIdx: number, answerIdx: number) => {
    if (answeredMap[qId] !== undefined) return;
    setAnsweredMap((prev) => ({ ...prev, [qId]: optionIdx }));
    if (optionIdx === answerIdx) {
      awardXp(25);
      setStreak((prev) => {
        const next = prev + 1;
        try {
          localStorage.setItem("ngp-hub-streak", String(next));
        } catch {
          // Ignore storage errors
        }
        return next;
      });
    }
  };

  const sendAiPrompt = async (promptText: string) => {
    const clean = promptText.trim();
    if (!clean || aiLoading) return;

    const nextHistory = [...aiHistory, { role: "user" as const, text: clean }];
    setAiHistory(nextHistory);
    setAiInput("");
    setAiLoading(true);

    try {
      const res = await fetch("/api/ai/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          code: runnerCode,
          language: runnerLang,
          history: aiHistory,
          message: `You are Kenza Hint-First School Buddy for Indian Class 5-12 students. Explain simply, give a short hint or real-life example first rather than dumping a full solution: ${clean}`,
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.reply) throw new Error("AI busy");
      setAiHistory((prev) => [...prev, { role: "ai", text: data.reply }]);
    } catch {
      setAiHistory((prev) => [
        ...prev,
        {
          role: "ai",
          text: "Hint: Break the problem into 3 tiny steps — 1) What is the input? 2) What repeats or needs an if-check? 3) What should print at the end? Try editing the code in the runner and click Run Live!",
        },
      ]);
    } finally {
      setAiLoading(false);
    }
  };

  const filteredPracticals = useMemo(
    () => BOARD_PRACTICALS.filter((p) => gradeFilter === "All" || p.grade === gradeFilter),
    [gradeFilter]
  );

  const filteredProjects = useMemo(
    () => STARTER_PROJECTS.filter((p) => gradeFilter === "All" || p.grade === gradeFilter),
    [gradeFilter]
  );

  const filteredQuizzes = useMemo(
    () => HUB_QUIZZES.filter((q) => gradeFilter === "All" || q.grade === gradeFilter),
    [gradeFilter]
  );

  const unlockedBadges = [
    { name: "First Run", need: 100, emoji: "🚀" },
    { name: "Logic Explorer", need: 150, emoji: "🧩" },
    { name: "Code Builder", need: 225, emoji: "💻" },
    { name: "Kenza Hero", need: 300, emoji: "🏆" },
  ];

  const navItems = [
    { href: "/kenza", label: "Home" },
    { href: "/kenza/about", label: "About" },
    { href: "/kenza/program", label: "Program" },
    { href: "/kenza/benefits", label: "Benefits" },
    { href: "/kenza/student-hub", label: "Student Hub", active: true },
    { href: "/kenza/for-school", label: "For School" },
  ];

  const showLiveRunner =
    activeTab === "practicals" || activeTab === "projects" || activeTab === "showcase";

  return (
    <div className={isDark ? "dark" : ""}>
      <div className="min-h-screen flex flex-col bg-[#FFFFFF] dark:bg-[#081410] text-[#253B35] dark:text-[#EEF3F0] transition-colors duration-300 relative overflow-x-clip">
        {/* Standalone Header */}
        <header className="sticky top-0 z-40 bg-[#FFFFFF]/95 dark:bg-[#081410]/95 backdrop-blur-md border-b border-[#E3ECE7] dark:border-[#1B332A]">
          <div className="container mx-auto px-4 sm:px-6 h-16 md:h-[74px] flex items-center justify-between gap-3">
            <Link href="/kenza" className="min-w-0">
              <NgpLogo />
            </Link>

            <nav className="hidden lg:flex items-center gap-4 xl:gap-5 text-sm font-semibold text-[#4E635D] dark:text-[#B9CFC6]">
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

              {user ? (
                <Link
                  href="/dashboard"
                  className="hidden sm:inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-[#DCE5E0] dark:border-[#1E3B31] bg-[#FFFFFF] dark:bg-[#0D1E18] text-xs font-bold text-[#253B35] dark:text-white hover:border-[#145C43] transition-colors"
                >
                  <User className="w-3.5 h-3.5 text-[#145C43] dark:text-[#8CD4B8]" />
                  <span>{user.firstName || "Dashboard"}</span>
                </Link>
              ) : (
                <Link
                  href="/kenza/signup"
                  className="hidden sm:inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#145C43] hover:bg-[#0F4633] text-white text-xs sm:text-sm font-bold shadow-sm transition-colors whitespace-nowrap"
                >
                  Join Free <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              )}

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
                    className={`px-3 py-2 rounded-xl text-xs font-bold ${
                      item.active
                        ? "bg-[#145C43] text-white"
                        : "bg-[#F3F6F4] dark:bg-[#0F211B] text-[#253B35] dark:text-[#E2ECE7]"
                    }`}
                  >
                    {item.label}
                  </Link>
                ))}
              </div>
            </div>
          )}
        </header>

        <main className="flex-1">
          {/* HERO + LIVE XP & BADGES BAR */}
          <section className="bg-[#F3F6F4] dark:bg-[#0A1712] border-b border-[#DCE5E0] dark:border-[#1B332A]">
            <div className="container mx-auto px-4 sm:px-6 py-10 lg:py-12 space-y-6">
              <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
                <div className="space-y-3 max-w-2xl">
                  <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#FEF3C7] dark:bg-[#78350F]/40 border border-[#F59E0B]/30 text-xs font-extrabold text-[#92400E] dark:text-[#FCD34D]">
                    <Sparkles className="w-3.5 h-3.5 text-[#F59E0B]" />
                    CLASS 5 – 12 • LEARN • CREATE • INNOVATE
                  </div>
                  <h1 className="text-3xl sm:text-4xl lg:text-5xl font-black tracking-tight text-[#253B35] dark:text-white leading-tight">
                    Kenza{" "}
                    <span className="text-[#145C43] dark:text-[#6EE7B7]">
                      Student Practice Hub
                    </span>
                  </h1>
                  <p className="text-sm sm:text-base text-[#4E635D] dark:text-[#B5CCC3]">
                    Board practicals, starter mini-projects, 5-min quizzes, printable cheat sheets, and a hint-first AI Study Buddy — all in one safe place.
                  </p>
                </div>

                {/* Live Student XP & Badges Pill */}
                <div className="w-full lg:w-auto lg:min-w-[300px] rounded-3xl bg-[#FFFFFF] dark:bg-[#0D1E18] border border-[#DCE5E0] dark:border-[#1E3B31] p-4 sm:p-5 shadow-sm space-y-3 shrink-0">
                  <div className="flex items-center justify-between gap-4">
                    <div className="flex items-center gap-2">
                      <div className="w-10 h-10 rounded-xl bg-[#FEF3C7] text-[#D97706] flex items-center justify-center">
                        <Award className="w-5 h-5" />
                      </div>
                      <div>
                        <div className="text-[10px] font-bold uppercase tracking-wider text-[#4E635D] dark:text-[#A9C2B8]">
                          Your Practice XP
                        </div>
                        <div className="text-xl font-black text-[#253B35] dark:text-white">
                          {xp} XP
                        </div>
                      </div>
                    </div>
                    <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#ECFDF5] dark:bg-[#064E3B] text-[#065F46] dark:text-[#6EE7B7] text-xs font-extrabold">
                      <Flame className="w-3.5 h-3.5 text-[#F59E0B]" />
                      {streak} Streak
                    </div>
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {unlockedBadges.map((b) => {
                      const unlocked = xp >= b.need;
                      return (
                        <span
                          key={b.name}
                          className={`px-2 py-0.5 rounded-full text-[10px] font-extrabold border ${
                            unlocked
                              ? "bg-[#D1FAE5] border-[#10B981]/30 text-[#065F46] dark:bg-[#064E3B] dark:text-[#6EE7B7]"
                              : "bg-[#F3F6F4] border-[#DCE5E0] text-[#7D918B] dark:bg-[#081410] dark:border-[#1E3B31] opacity-60"
                          }`}
                        >
                          {b.emoji} {b.name}
                        </span>
                      );
                    })}
                  </div>
                </div>
              </div>

              {/* Tool Switcher + Class Band Filter */}
              <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-4 pt-2">
                <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1 md:flex-wrap md:overflow-visible md:pb-0">
                  {TABS.map((tab) => {
                    const Icon = tab.icon;
                    const active = activeTab === tab.id;
                    return (
                      <button
                        key={tab.id}
                        type="button"
                        onClick={() => setActiveTab(tab.id)}
                        className={`inline-flex items-center gap-2 px-3.5 sm:px-4 py-2.5 rounded-2xl text-xs sm:text-sm font-extrabold border whitespace-nowrap shrink-0 transition-all ${
                          active
                            ? "bg-[#145C43] border-[#145C43] text-white shadow-sm"
                            : "bg-[#FFFFFF] dark:bg-[#0D1E18] border-[#DCE5E0] dark:border-[#1E3B31] text-[#253B35] dark:text-[#E2ECE7] hover:border-[#145C43]"
                        }`}
                      >
                        <Icon className="w-4 h-4" />
                        <span>{tab.label}</span>
                      </button>
                    );
                  })}
                </div>

                {(activeTab === "practicals" || activeTab === "projects" || activeTab === "quizzes") && (
                  <div className="grid grid-cols-4 sm:flex items-center gap-1 bg-[#FFFFFF] dark:bg-[#0D1E18] border border-[#DCE5E0] dark:border-[#1E3B31] p-1 rounded-2xl w-full sm:w-fit">
                    {(["All", "5-7", "8-10", "11-12"] as GradeFilter[]).map((g) => (
                      <button
                        key={g}
                        type="button"
                        onClick={() => setGradeFilter(g)}
                        className={`px-2 sm:px-3 py-1.5 rounded-xl text-[11px] sm:text-xs font-extrabold whitespace-nowrap transition-colors ${
                          gradeFilter === g
                            ? "bg-[#145C43] text-white"
                            : "text-[#4E635D] dark:text-[#A9C2B8] hover:text-[#145C43]"
                        }`}
                      >
                        {g === "All" ? "All Classes" : `Class ${g}`}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </section>

          {/* WORKSPACE CONTENT */}
          <section className="container mx-auto px-4 sm:px-6 py-10 lg:py-12 space-y-10">
            {/* 1. BOARD PRACTICALS */}
            {activeTab === "practicals" && (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                {filteredPracticals.map((item) => (
                  <div
                    key={item.id}
                    className="rounded-3xl border border-[#DCE5E0] dark:border-[#1E3B31] bg-[#FFFFFF] dark:bg-[#0D1E18] p-5 flex flex-col justify-between gap-4 shadow-sm"
                  >
                    <div className="space-y-3">
                      <div className="flex items-center justify-between gap-2">
                        <span className="px-2.5 py-1 rounded-full bg-[#D1FAE5] text-[#065F46] dark:bg-[#064E3B] dark:text-[#6EE7B7] text-[10px] font-extrabold">
                          {item.board} • Class {item.grade}
                        </span>
                        <span className="text-[11px] font-extrabold uppercase text-[#D97706] dark:text-[#FCD34D]">
                          {item.language}
                        </span>
                      </div>
                      <h2 className="text-base font-extrabold text-[#253B35] dark:text-white leading-snug">
                        {item.title}
                      </h2>
                      <div className="text-xs font-semibold text-[#145C43] dark:text-[#8CD4B8]">
                        Topic: {item.topic}
                      </div>
                      <div className="rounded-xl bg-[#F3F6F4] dark:bg-[#081410] border border-[#DCE5E0] dark:border-[#1E3B31] p-3 text-xs text-[#4E635D] dark:text-[#B5CCC3]">
                        <strong className="text-[#253B35] dark:text-white">Viva Tip:</strong> {item.vivaTip}
                      </div>
                    </div>
                    <div className="flex items-center gap-2 pt-2 border-t border-[#E3ECE7] dark:border-[#1E3B31]">
                      <button
                        type="button"
                        onClick={() => loadIntoRunner(item.title, item.language, item.code)}
                        className="flex-1 inline-flex items-center justify-center gap-1.5 py-2.5 rounded-xl bg-[#145C43] hover:bg-[#0F4633] text-white text-xs font-extrabold transition-colors"
                      >
                        <Play className="w-3.5 h-3.5" /> Run in Lab
                      </button>
                      <button
                        type="button"
                        onClick={() => handleCopy(item.id, item.code)}
                        className="px-3 py-2.5 rounded-xl border border-[#DCE5E0] dark:border-[#1E3B31] text-xs font-bold text-[#253B35] dark:text-white hover:border-[#145C43] inline-flex items-center gap-1"
                      >
                        {copiedId === item.id ? <Check className="w-3.5 h-3.5 text-[#10B981]" /> : <Copy className="w-3.5 h-3.5" />}
                        {copiedId === item.id ? "Copied" : "Copy"}
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* 2. STARTER PROJECTS */}
            {activeTab === "projects" && (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                {filteredProjects.map((proj) => (
                  <div
                    key={proj.id}
                    className="rounded-3xl border border-[#DCE5E0] dark:border-[#1E3B31] border-t-4 border-t-[#145C43] bg-[#FFFFFF] dark:bg-[#0D1E18] p-5 flex flex-col justify-between gap-4 shadow-sm"
                  >
                    <div className="space-y-2.5">
                      <div className="flex items-center justify-between gap-2">
                        <span className="px-2.5 py-1 rounded-full bg-[#FEF3C7] text-[#92400E] text-[10px] font-extrabold">
                          {proj.badge}
                        </span>
                        <span className="text-[11px] font-bold text-[#4E635D] dark:text-[#A9C2B8]">
                          Class {proj.grade} • {proj.difficulty}
                        </span>
                      </div>
                      <h2 className="text-lg font-black text-[#253B35] dark:text-white">
                        {proj.title}
                      </h2>
                      <p className="text-xs sm:text-sm text-[#4E635D] dark:text-[#A9C2B8]">
                        {proj.desc}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => loadIntoRunner(proj.title, proj.language, proj.code)}
                      className="w-full inline-flex items-center justify-center gap-2 py-2.5 rounded-xl bg-[#145C43] hover:bg-[#0F4633] text-white text-xs font-extrabold transition-colors"
                    >
                      <Code2 className="w-4 h-4" /> Open &amp; Customize Project
                    </button>
                  </div>
                ))}
              </div>
            )}

            {/* 3. QUIZZES & XP */}
            {activeTab === "quizzes" && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                {filteredQuizzes.map((qz, idx) => {
                  const chosen = answeredMap[qz.id];
                  const answered = chosen !== undefined;
                  const isCorrect = chosen === qz.answer;
                  return (
                    <div
                      key={qz.id}
                      className="rounded-3xl border border-[#DCE5E0] dark:border-[#1E3B31] bg-[#FFFFFF] dark:bg-[#0D1E18] p-6 space-y-4 shadow-sm"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="px-2.5 py-1 rounded-full bg-[#E0F2FE] text-[#0369A1] text-[10px] font-extrabold">
                          Q{idx + 1} • {qz.topic}
                        </span>
                        <span className="text-[11px] font-extrabold text-[#145C43] dark:text-[#6EE7B7]">
                          Class {qz.grade} • +25 XP
                        </span>
                      </div>
                      <h2 className="text-base font-extrabold text-[#253B35] dark:text-white">
                        {qz.q}
                      </h2>
                      {qz.codeSnippet && (
                        <pre className="rounded-xl bg-[#0F172A] text-[#A7F3D0] p-3 text-xs font-mono overflow-x-auto">
                          {qz.codeSnippet}
                        </pre>
                      )}
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                        {qz.options.map((opt, optIdx) => {
                          const picked = chosen === optIdx;
                          const right = optIdx === qz.answer;
                          let style =
                            "bg-[#F3F6F4] dark:bg-[#081410] border-[#DCE5E0] dark:border-[#1E3B31] text-[#253B35] dark:text-white";
                          if (answered && right) {
                            style =
                              "bg-[#D1FAE5] dark:bg-[#064E3B] border-[#10B981] text-[#065F46] dark:text-[#6EE7B7]";
                          } else if (answered && picked && !right) {
                            style =
                              "bg-rose-50 dark:bg-rose-950/50 border-rose-400 text-rose-800 dark:text-rose-200";
                          }
                          return (
                            <button
                              key={opt}
                              type="button"
                              disabled={answered}
                              onClick={() => handleQuizSelect(qz.id, optIdx, qz.answer)}
                              className={`p-3 rounded-xl border text-left text-xs font-bold flex items-center justify-between gap-2 transition-colors ${style}`}
                            >
                              <span>{opt}</span>
                              {answered && right && <CheckCircle2 className="w-4 h-4 shrink-0" />}
                              {answered && picked && !right && <XCircle className="w-4 h-4 shrink-0" />}
                            </button>
                          );
                        })}
                      </div>
                      {answered && (
                        <div
                          className={`rounded-xl p-3 text-xs font-semibold ${
                            isCorrect
                              ? "bg-[#ECFDF5] dark:bg-[#064E3B]/40 text-[#065F46] dark:text-[#6EE7B7]"
                              : "bg-[#FEF3C7] dark:bg-[#78350F]/40 text-[#92400E] dark:text-[#FCD34D]"
                          }`}
                        >
                          {isCorrect ? "Correct (+25 XP)! " : "Concept Note: "}
                          {qz.explanation}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}

            {/* 4. HINT-FIRST AI STUDY BUDDY */}
            {activeTab === "ai" && (
              <div className="max-w-4xl mx-auto rounded-3xl border border-[#DCE5E0] dark:border-[#1E3B31] bg-[#FFFFFF] dark:bg-[#0D1E18] p-5 sm:p-7 space-y-5 shadow-sm">
                <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-[#E3ECE7] dark:border-[#1E3B31]">
                  <div className="flex items-center gap-3">
                    <div className="w-11 h-11 rounded-2xl bg-[#145C43] text-white flex items-center justify-center">
                      <Bot className="w-5 h-5" />
                    </div>
                    <div>
                      <h2 className="text-lg font-black text-[#253B35] dark:text-white">
                        School-Safe Hint-First AI Buddy
                      </h2>
                      <p className="text-xs text-[#4E635D] dark:text-[#A9C2B8]">
                        Explains logic &amp; fixes errors step-by-step for Class 5–12 students
                      </p>
                    </div>
                  </div>
                  <span className="px-3 py-1 rounded-full bg-[#D1FAE5] text-[#065F46] text-[11px] font-extrabold">
                    100% Ad-Free Learning
                  </span>
                </div>

                <div className="flex flex-wrap gap-2">
                  {[
                    "Explain Python for-loop with a cricket example",
                    "Difference between == and = in Python?",
                    "How does HTML table row and column work?",
                    "What is Binary Search in simple steps?",
                  ].map((prompt) => (
                    <button
                      key={prompt}
                      type="button"
                      onClick={() => sendAiPrompt(prompt)}
                      className="px-3 py-1.5 rounded-xl bg-[#F3F6F4] dark:bg-[#081410] border border-[#DCE5E0] dark:border-[#1E3B31] hover:border-[#145C43] text-xs font-bold text-[#253B35] dark:text-[#E2ECE7] transition-colors"
                    >
                      {prompt}
                    </button>
                  ))}
                </div>

                <div className="h-[300px] overflow-y-auto space-y-3 rounded-2xl bg-[#F3F6F4] dark:bg-[#081410] border border-[#DCE5E0] dark:border-[#1E3B31] p-4">
                  {aiHistory.map((msg, i) => (
                    <div key={i} className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"}`}>
                      <div
                        className={`max-w-[85%] rounded-2xl px-4 py-2.5 text-xs sm:text-sm leading-relaxed whitespace-pre-wrap ${
                          msg.role === "user"
                            ? "bg-[#145C43] text-white"
                            : "bg-[#FFFFFF] dark:bg-[#0D1E18] border border-[#DCE5E0] dark:border-[#1E3B31] text-[#253B35] dark:text-[#EEF3F0]"
                        }`}
                      >
                        {msg.text}
                      </div>
                    </div>
                  ))}
                  {aiLoading && (
                    <div className="inline-flex items-center gap-2 text-xs text-[#4E635D] dark:text-[#A9C2B8]">
                      <Loader2 className="w-3.5 h-3.5 animate-spin" /> Thinking step by step...
                    </div>
                  )}
                </div>

                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    sendAiPrompt(aiInput);
                  }}
                  className="flex flex-col sm:flex-row gap-2.5"
                >
                  <input
                    type="text"
                    value={aiInput}
                    onChange={(e) => setAiInput(e.target.value)}
                    placeholder="Ask a Python, HTML, Flowchart, or Science concept question..."
                    className="flex-1 min-w-0 px-4 py-3 rounded-xl border border-[#DCE5E0] dark:border-[#1E3B31] bg-[#F3F6F4] dark:bg-[#081410] text-base sm:text-sm text-[#253B35] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#145C43]"
                  />
                  <button
                    type="submit"
                    disabled={aiLoading || !aiInput.trim()}
                    className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-[#145C43] hover:bg-[#0F4633] disabled:opacity-50 text-white text-sm font-bold transition-colors"
                  >
                    <Send className="w-4 h-4" /> Ask Buddy
                  </button>
                </form>
              </div>
            )}

            {/* 5. REVISION CHEAT SHEETS */}
            {activeTab === "cheatsheets" && (
              <div className="space-y-6">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <p className="text-sm font-semibold text-[#4E635D] dark:text-[#B5CCC3]">
                    Quick 2-minute revision cards for class tests, practical viva &amp; homework.
                  </p>
                  <button
                    type="button"
                    onClick={() => window.print()}
                    className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#145C43] hover:bg-[#0F4633] text-white text-xs font-extrabold transition-colors print:hidden"
                  >
                    <Printer className="w-4 h-4" /> Print / Save PDF
                  </button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {CHEAT_SHEETS.map((sheet) => (
                    <div
                      key={sheet.id}
                      className={`rounded-3xl border border-[#DCE5E0] dark:border-[#1E3B31] ${sheet.accent} bg-[#FFFFFF] dark:bg-[#0D1E18] p-6 space-y-4 shadow-sm`}
                    >
                      <div>
                        <h2 className="text-lg font-black text-[#253B35] dark:text-white">
                          {sheet.title}
                        </h2>
                        <p className="text-xs text-[#4E635D] dark:text-[#A9C2B8]">
                          {sheet.subtitle}
                        </p>
                      </div>
                      <div className="space-y-2.5">
                        {sheet.items.map((row) => (
                          <div
                            key={row.syntax}
                            className="rounded-xl bg-[#F3F6F4] dark:bg-[#081410] border border-[#DCE5E0] dark:border-[#1E3B31] p-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2"
                          >
                            <div className="min-w-0">
                              <code className="text-xs font-extrabold text-[#145C43] dark:text-[#6EE7B7] break-words">
                                {row.syntax}
                              </code>
                              <div className="text-xs text-[#253B35] dark:text-[#E2ECE7] mt-0.5">
                                {row.meaning}
                              </div>
                            </div>
                            <span className="text-[11px] font-bold px-2.5 py-1 rounded-lg bg-[#FFFFFF] dark:bg-[#0D1E18] border border-[#DCE5E0] dark:border-[#1E3B31] text-[#4E635D] dark:text-[#A9C2B8] w-fit sm:max-w-[48%] break-words">
                              {row.example}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* 6. STUDENT CREATIONS SHOWCASE */}
            {activeTab === "showcase" && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {STUDENT_SHOWCASE.map((item) => (
                  <div
                    key={item.id}
                    className="rounded-3xl border border-[#DCE5E0] dark:border-[#1E3B31] bg-[#FFFFFF] dark:bg-[#0D1E18] p-6 flex flex-col justify-between gap-4 shadow-sm"
                  >
                    <div className="space-y-3">
                      <div className="flex items-center justify-between gap-2">
                        <span className="px-3 py-1 rounded-full bg-[#FEF3C7] text-[#92400E] text-[11px] font-extrabold">
                          {item.gradeLabel}
                        </span>
                        <span className="text-xs font-extrabold uppercase text-[#145C43] dark:text-[#6EE7B7]">
                          {item.language}
                        </span>
                      </div>
                      <h2 className="text-xl font-black text-[#253B35] dark:text-white">
                        {item.title}
                      </h2>
                      <p className="text-xs sm:text-sm text-[#4E635D] dark:text-[#B5CCC3]">
                        {item.summary}
                      </p>
                      <div className="text-xs font-bold text-[#253B35] dark:text-[#8CD4B8]">
                        Built by {item.student}
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => loadIntoRunner(item.title, item.language, item.code)}
                      className="w-full inline-flex items-center justify-center gap-2 py-2.5 rounded-xl bg-[#145C43] hover:bg-[#0F4633] text-white text-xs font-extrabold transition-colors"
                    >
                      <Play className="w-3.5 h-3.5" /> Inspect &amp; Run Student Build
                    </button>
                  </div>
                ))}
              </div>
            )}

            {/* INTEGRATED LIVE RUNNER WORKSPACE FOR PRACTICALS / PROJECTS / SHOWCASE */}
            {showLiveRunner && (
              <div
                id="hub-live-runner"
                className="scroll-mt-24 rounded-3xl border-2 border-[#145C43]/30 dark:border-[#1E3B31] bg-[#FFFFFF] dark:bg-[#0D1E18] overflow-hidden shadow-md"
              >
                <div className="px-4 sm:px-5 py-4 bg-[#F3F6F4] dark:bg-[#0A1712] border-b border-[#E3ECE7] dark:border-[#1E3B31] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="flex items-center gap-2 min-w-0">
                    <Terminal className="w-4 h-4 text-[#145C43] dark:text-[#6EE7B7] shrink-0" />
                    <span className="text-xs sm:text-sm font-black text-[#253B35] dark:text-white truncate">
                      Live Practice Runner: {runnerTitle}
                    </span>
                    <span className="px-2 py-0.5 rounded-full bg-[#D1FAE5] text-[#065F46] text-[10px] font-extrabold uppercase shrink-0">
                      {runnerLang}
                    </span>
                  </div>
                  {runnerLang !== "html" && (
                    <button
                      type="button"
                      onClick={runLiveCode}
                      disabled={isRunning}
                      className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-2.5 sm:py-2 rounded-xl bg-[#145C43] hover:bg-[#0F4633] disabled:opacity-60 text-white text-xs font-extrabold transition-colors shrink-0"
                    >
                      {isRunning ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Play className="w-3.5 h-3.5" />}
                      {isRunning ? "Running..." : "Run Live (+10 XP)"}
                    </button>
                  )}
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-12 divide-y lg:divide-y-0 lg:divide-x divide-[#E3ECE7] dark:divide-[#1E3B31]">
                  <div className="lg:col-span-7 p-4">
                    <textarea
                      value={runnerCode}
                      onChange={(e) => setRunnerCode(e.target.value)}
                      spellCheck={false}
                      rows={10}
                      className="w-full rounded-2xl border border-[#DCE5E0] dark:border-[#1E3B31] bg-[#F8FAF9] dark:bg-[#081410] p-4 font-mono text-xs sm:text-sm text-[#253B35] dark:text-[#E2ECE7] focus:outline-none focus:ring-2 focus:ring-[#145C43]"
                    />
                  </div>
                  <div className="lg:col-span-5 p-4 bg-[#F3F6F4]/60 dark:bg-[#081410]/70 flex flex-col">
                    <div className="text-[11px] font-extrabold uppercase tracking-wider text-[#4E635D] dark:text-[#A9C2B8] mb-2">
                      {runnerLang === "html" ? "Live Browser Preview" : "Live Console Output"}
                    </div>
                    {runnerLang === "html" ? (
                      <iframe
                        title="Student Hub HTML Preview"
                        srcDoc={runnerCode}
                        sandbox=""
                        className="w-full flex-1 min-h-[210px] rounded-2xl bg-white border border-[#DCE5E0]"
                      />
                    ) : (
                      <pre
                        className={`flex-1 min-h-[210px] rounded-2xl p-4 font-mono text-xs sm:text-sm whitespace-pre-wrap overflow-auto ${
                          runError
                            ? "bg-rose-950 text-rose-200"
                            : "bg-[#0F172A] text-[#A7F3D0]"
                        }`}
                      >
                        {runnerOutput}
                      </pre>
                    )}
                  </div>
                </div>
              </div>
            )}
          </section>
        </main>

        <NgpFooter />
      </div>
    </div>
  );
}
