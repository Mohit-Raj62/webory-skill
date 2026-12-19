"use client";

import { useState } from "react";
import Link from "next/link";
import {
  Play,
  RotateCcw,
  Sparkles,
  Terminal,
  Globe,
  Puzzle,
  Bot,
  Send,
  Loader2,
  CheckCircle2,
  XCircle,
  ArrowUpRight,
} from "lucide-react";

type LabTab = "python" | "webpage" | "ai" | "quiz";

const CODE_TEMPLATES = [
  {
    id: "rocket",
    label: "Rocket Countdown (Python)",
    language: "python" as const,
    code: `pilot = "Aarav"\nprint(f"Welcome to Kenza Space Lab, {pilot}!")\nfor count in range(5, 0, -1):\n    print(f"T-minus {count}...")\nprint("LIFTOFF! Mission Ready!")`,
  },
  {
    id: "tables",
    label: "Math Table Helper (Python)",
    language: "python" as const,
    code: `number = 7\nprint(f"Multiplication Table of {number}:")\nfor i in range(1, 6):\n    print(f"{number} x {i} = {number * i}")`,
  },
  {
    id: "js-greet",
    label: "Smart Calculator (JS)",
    language: "javascript" as const,
    code: `const student = "Diya";\nconst mathMarks = 92;\nconst scienceMarks = 96;\nconst avg = (mathMarks + scienceMarks) / 2;\nconsole.log("Student:", student);\nconsole.log("Average Score:", avg + "%");`,
  },
];

const QUIZ_QUESTIONS = [
  {
    q: "If a computer needs to print numbers from 1 to 10 automatically, which coding concept is best?",
    options: ["Loop (for / while)", "Paint Brush", "Screenshot", "Backspace Key"],
    answer: 0,
    hint: "Loops repeat an instruction automatically without rewriting it!",
  },
  {
    q: "Which language creates the headings, paragraphs, and buttons of a webpage?",
    options: ["HTML", "Photoshop", "Spreadsheet", "Bluetooth"],
    answer: 0,
    hint: "HTML (HyperText Markup Language) is the structural backbone of the web.",
  },
  {
    q: "When asking an AI tutor to explain a Science or Python concept, what works best?",
    options: [
      "Asking a clear, specific question",
      "Sending random emojis",
      "Refreshing the page 10 times",
      "Turning off Wi-Fi",
    ],
    answer: 0,
    hint: "Clear prompts help AI explain concepts clearly step-by-step.",
  },
];

export function JuniorCodeLab() {
  const [activeTab, setActiveTab] = useState<LabTab>("python");

  // Live Code Runner state (/api/code/run)
  const [selectedTemplate, setSelectedTemplate] = useState(CODE_TEMPLATES[0].id);
  const [language, setLanguage] = useState<"python" | "javascript">("python");
  const [code, setCode] = useState(CODE_TEMPLATES[0].code);
  const [output, setOutput] = useState<string>(
    "Click 'Run Code' to execute real Python or JavaScript on Webory's code engine."
  );
  const [isRunning, setIsRunning] = useState(false);
  const [hasError, setHasError] = useState(false);

  // Live HTML & CSS Studio state
  const [htmlCode, setHtmlCode] = useState(
    `<div style="font-family: sans-serif; padding: 20px; background: #F3F6F4; border-radius: 16px; border: 2px solid #145C43;">
  <span style="background: #145C43; color: #fff; padding: 4px 10px; border-radius: 999px; font-size: 11px; font-weight: 700;">KENZA STUDENT PROJECT</span>
  <h2 style="color: #253B35; margin: 12px 0 6px;">Eco-Campus Science Club</h2>
  <p style="color: #4E635D; font-size: 14px; margin: 0 0 12px;">We build solar models, smart plant sensors, and clean school apps!</p>
  <button style="background: #145C43; color: #fff; border: none; padding: 8px 14px; border-radius: 8px; font-weight: 700;">Join Our Club</button>
</div>`
  );

  // Live AI Study Buddy state (/api/ai/chat)
  const [aiQuestion, setAiQuestion] = useState("");
  const [aiLoading, setAiLoading] = useState(false);
  const [aiMessages, setAiMessages] = useState<
    { role: "ai" | "user"; text: string }[]
  >([
    {
      role: "ai",
      text: "Hi! I am your Kenza AI Study Buddy. Ask me anything about Python, HTML, or how your code works!",
    },
  ]);

  // Quiz state
  const [qIndex, setQIndex] = useState(0);
  const [selectedOpt, setSelectedOpt] = useState<number | null>(null);
  const [xpScore, setXpScore] = useState(0);

  const applyTemplate = (tplId: string) => {
    const tpl = CODE_TEMPLATES.find((t) => t.id === tplId);
    if (!tpl) return;
    setSelectedTemplate(tpl.id);
    setLanguage(tpl.language);
    setCode(tpl.code);
    setHasError(false);
    setOutput("Template loaded! Click 'Run Code' to see the live output.");
  };

  const runLiveCode = async () => {
    if (!code.trim()) return;
    setIsRunning(true);
    setHasError(false);
    setOutput("Running on Webory Cloud Code Engine...");
    try {
      const res = await fetch("/api/code/run", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ language, content: code }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Execution failed");
      }
      const stdout = data?.run?.stdout || "";
      const stderr = data?.run?.stderr || "";
      const fallback = data?.run?.output || "";
      if (stderr && !stdout) {
        setHasError(true);
        setOutput(stderr);
      } else {
        setOutput((stdout || fallback || "(Program finished with no output)").trim());
      }
    } catch (err: unknown) {
      setHasError(true);
      setOutput(
        err instanceof Error ? err.message : "Could not run code right now."
      );
    } finally {
      setIsRunning(false);
    }
  };

  const askAiBuddy = async (e: React.FormEvent) => {
    e.preventDefault();
    const promptText = aiQuestion.trim();
    if (!promptText || aiLoading) return;

    const updatedHistory = [...aiMessages, { role: "user" as const, text: promptText }];
    setAiMessages(updatedHistory);
    setAiQuestion("");
    setAiLoading(true);

    try {
      const res = await fetch("/api/ai/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          code,
          language,
          history: aiMessages,
          message: `Answer simply for a school student (Class 5-12) in friendly tone: ${promptText}`,
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.reply) {
        throw new Error(data.error || "AI mentor is busy right now.");
      }
      setAiMessages((prev) => [...prev, { role: "ai", text: data.reply }]);
    } catch {
      setAiMessages((prev) => [
        ...prev,
        {
          role: "ai",
          text: "Tip: In Python, a `for` loop repeats a task automatically. Click 'Open Full AI Mentor' above to explore more!",
        },
      ]);
    } finally {
      setAiLoading(false);
    }
  };

  const handleQuizOption = (idx: number) => {
    if (selectedOpt !== null) return;
    setSelectedOpt(idx);
    if (idx === QUIZ_QUESTIONS[qIndex].answer) {
      setXpScore((prev) => prev + 50);
    }
  };

  const nextQuestion = () => {
    setSelectedOpt(null);
    setQIndex((prev) => (prev + 1) % QUIZ_QUESTIONS.length);
  };

  return (
    <div className="rounded-3xl border border-[#DCE5E0] dark:border-[#1E3B31] bg-[#FFFFFF] dark:bg-[#0D1E18] shadow-sm overflow-hidden transition-colors">
      {/* Top Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 px-4 sm:px-5 py-4 border-b border-[#E3ECE7] dark:border-[#1E3B31] bg-[#F3F6F4] dark:bg-[#0A1712]">
        <div className="flex items-center gap-2.5">
          <div className="flex gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-[#253B35]/30 dark:bg-white/25" />
            <span className="w-2.5 h-2.5 rounded-full bg-[#253B35]/30 dark:bg-white/25" />
            <span className="w-2.5 h-2.5 rounded-full bg-[#145C43]" />
          </div>
          <span className="ml-1 text-xs sm:text-sm font-bold text-[#253B35] dark:text-[#EEF3F0]">
            Kenza Interactive Lab
          </span>
          <span className="hidden md:inline-flex items-center gap-1 text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-[#145C43]/10 dark:bg-[#145C43]/30 text-[#145C43] dark:text-[#8CD4B8]">
            <Sparkles className="w-3 h-3" /> Live Cloud Engine
          </span>
        </div>

        {/* Responsive Scrollable Mode Tabs */}
        <div className="flex items-center gap-1 p-1 rounded-xl bg-[#FFFFFF] dark:bg-[#10261E] border border-[#DCE5E0] dark:border-[#1E3B31] overflow-x-auto no-scrollbar">
          {[
            { id: "python", label: "Code Runner", icon: Terminal },
            { id: "webpage", label: "HTML Studio", icon: Globe },
            { id: "ai", label: "AI Study Buddy", icon: Bot },
            { id: "quiz", label: "Logic Quiz", icon: Puzzle },
          ].map((tab) => {
            const Icon = tab.icon;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id as LabTab)}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold whitespace-nowrap shrink-0 transition-all ${
                  activeTab === tab.id
                    ? "bg-[#145C43] text-white shadow-sm"
                    : "text-[#4E635D] dark:text-[#A9C2B8] hover:text-[#145C43]"
                }`}
              >
                <Icon className="w-3.5 h-3.5 shrink-0" />
                {tab.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Tab Content */}
      <div className="p-4 sm:p-7">
        {activeTab === "python" && (
          <div className="space-y-4">
            {/* Template Switcher */}
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-2">
                {CODE_TEMPLATES.map((tpl) => (
                  <button
                    key={tpl.id}
                    type="button"
                    onClick={() => applyTemplate(tpl.id)}
                    className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition-colors ${
                      selectedTemplate === tpl.id
                        ? "bg-[#145C43] text-white border-[#145C43]"
                        : "bg-[#F3F6F4] dark:bg-[#0A1712] text-[#253B35] dark:text-[#E2ECE7] border-[#DCE5E0] dark:border-[#1E3B31] hover:border-[#145C43]"
                    }`}
                  >
                    {tpl.label}
                  </button>
                ))}
              </div>
              <Link
                href="/playground"
                className="inline-flex items-center gap-1 text-xs font-bold text-[#145C43] dark:text-[#8CD4B8] hover:underline"
              >
                Open Full DevLab IDE <ArrowUpRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
              {/* Editable Code Area */}
              <div className="lg:col-span-7 flex flex-col justify-between rounded-2xl bg-[#253B35] text-white p-4 border border-[#1B2C27]">
                <div className="flex items-center justify-between text-[11px] text-[#B5C9C2] mb-2 pb-2 border-b border-white/10">
                  <span className="font-mono">
                    main.{language === "python" ? "py" : "js"}
                  </span>
                  <span className="uppercase font-bold text-[#8CD4B8]">
                    {language}
                  </span>
                </div>
                <textarea
                  value={code}
                  onChange={(e) => setCode(e.target.value)}
                  rows={7}
                  spellCheck={false}
                  aria-label="Editable student code"
                  className="w-full bg-transparent text-sm sm:text-xs font-mono text-white leading-relaxed focus:outline-none resize-y selectable"
                />
                <div className="flex flex-wrap items-center gap-2.5 mt-4 pt-3 border-t border-white/10">
                  <button
                    type="button"
                    disabled={isRunning}
                    onClick={runLiveCode}
                    className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#145C43] hover:bg-[#197253] disabled:opacity-60 text-white font-bold text-xs sm:text-sm transition-colors"
                  >
                    {isRunning ? (
                      <>
                        <Loader2 className="w-3.5 h-3.5 animate-spin" />
                        Running...
                      </>
                    ) : (
                      <>
                        <Play className="w-3.5 h-3.5 fill-current" />
                        Run Code
                      </>
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={() => applyTemplate(selectedTemplate)}
                    className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-white/10 hover:bg-white/15 text-white/90 font-semibold text-xs transition-colors"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    Reset
                  </button>
                </div>
              </div>

              {/* Output Console */}
              <div className="lg:col-span-5 flex flex-col justify-between rounded-2xl border border-[#DCE5E0] dark:border-[#1E3B31] bg-[#F3F6F4] dark:bg-[#0A1712] p-4">
                <div>
                  <div className="flex items-center justify-between mb-2.5">
                    <span className="text-xs font-bold uppercase tracking-wider text-[#145C43] dark:text-[#8CD4B8]">
                      Live Execution Output
                    </span>
                    <span className="text-[11px] font-semibold text-[#4E635D] dark:text-[#A9C2B8]">
                      Real Compiler
                    </span>
                  </div>
                  <pre
                    className={`rounded-xl bg-[#FFFFFF] dark:bg-[#0D1E18] border p-3.5 font-mono text-xs whitespace-pre-wrap break-words min-h-[165px] ${
                      hasError
                        ? "border-rose-300 text-rose-700 dark:text-rose-300"
                        : "border-[#DCE5E0] dark:border-[#1E3B31] text-[#253B35] dark:text-[#E2ECE7]"
                    }`}
                  >
                    {output}
                  </pre>
                </div>
                <div className="mt-3 text-[11px] text-[#4E635D] dark:text-[#A9C2B8]">
                  Powered by Webory Skills Code Runner — edit any line and press Run Code.
                </div>
              </div>
            </div>
          </div>
        )}

        {activeTab === "webpage" && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
            <div className="lg:col-span-6 flex flex-col rounded-2xl bg-[#253B35] text-white p-4 border border-[#1B2C27]">
              <div className="flex items-center justify-between text-[11px] text-[#B5C9C2] mb-2 pb-2 border-b border-white/10">
                <span className="font-mono">index.html</span>
                <span className="text-[#8CD4B8] font-bold">Editable HTML</span>
              </div>
              <textarea
                value={htmlCode}
                onChange={(e) => setHtmlCode(e.target.value)}
                rows={9}
                spellCheck={false}
                aria-label="Editable HTML snippet"
                className="w-full flex-1 bg-transparent text-sm sm:text-xs font-mono text-white leading-relaxed focus:outline-none resize-y selectable"
              />
            </div>

            <div className="lg:col-span-6 flex flex-col justify-between rounded-2xl border border-[#DCE5E0] dark:border-[#1E3B31] bg-[#F3F6F4] dark:bg-[#0A1712] p-4">
              <div className="flex items-center justify-between mb-2.5">
                <span className="text-xs font-bold uppercase tracking-wider text-[#145C43] dark:text-[#8CD4B8]">
                  Live Browser Preview
                </span>
                <span className="text-[11px] font-semibold text-[#4E635D] dark:text-[#A9C2B8]">
                  Updates As You Type
                </span>
              </div>
              <iframe
                title="Live HTML Student Preview"
                sandbox=""
                srcDoc={`<!doctype html><html><body style="margin:0;padding:8px;background:transparent;">${htmlCode}</body></html>`}
                className="w-full min-h-[210px] rounded-xl bg-[#FFFFFF] border border-[#DCE5E0]"
              />
            </div>
          </div>
        )}

        {activeTab === "ai" && (
          <div className="max-w-3xl mx-auto space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs font-bold uppercase tracking-wider text-[#145C43] dark:text-[#8CD4B8]">
                Ask Kenza AI Study Buddy
              </span>
              <Link
                href="/ai-weboryskills"
                className="inline-flex items-center gap-1 text-xs font-bold text-[#145C43] dark:text-[#8CD4B8] hover:underline"
              >
                Open Full AI Mentor <ArrowUpRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            <div className="rounded-2xl border border-[#DCE5E0] dark:border-[#1E3B31] bg-[#F3F6F4] dark:bg-[#0A1712] p-4 space-y-3 max-h-[260px] overflow-y-auto">
              {aiMessages.map((msg, idx) => (
                <div
                  key={idx}
                  className={`flex ${
                    msg.role === "user" ? "justify-end" : "justify-start"
                  }`}
                >
                  <div
                    className={`max-w-[85%] rounded-2xl px-4 py-2.5 text-xs sm:text-sm leading-relaxed whitespace-pre-wrap ${
                      msg.role === "user"
                        ? "bg-[#145C43] text-white"
                        : "bg-[#FFFFFF] dark:bg-[#0D1E18] border border-[#DCE5E0] dark:border-[#1E3B31] text-[#253B35] dark:text-[#E2ECE7]"
                    }`}
                  >
                    {msg.text}
                  </div>
                </div>
              ))}
              {aiLoading && (
                <div className="flex items-center gap-2 text-xs font-semibold text-[#145C43] dark:text-[#8CD4B8]">
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  Thinking of a clear explanation...
                </div>
              )}
            </div>

            {/* Quick Prompt Chips */}
            <div className="flex flex-wrap gap-2">
              {[
                "Explain Python loops in simple words",
                "What is the difference between HTML and CSS?",
                "Give me a fun Class 8 coding project idea",
              ].map((q) => (
                <button
                  key={q}
                  type="button"
                  onClick={() => setAiQuestion(q)}
                  className="text-[11px] font-semibold px-3 py-1.5 rounded-full bg-[#F3F6F4] dark:bg-[#0A1712] border border-[#DCE5E0] dark:border-[#1E3B31] text-[#253B35] dark:text-[#E2ECE7] hover:border-[#145C43] transition-colors"
                >
                  {q}
                </button>
              ))}
            </div>

            <form onSubmit={askAiBuddy} className="flex gap-2">
              <input
                type="text"
                value={aiQuestion}
                onChange={(e) => setAiQuestion(e.target.value)}
                placeholder="Ask any coding, AI, or school tech question..."
                className="flex-1 min-w-0 px-4 py-2.5 rounded-xl border border-[#DCE5E0] dark:border-[#1E3B31] bg-[#F3F6F4] dark:bg-[#0A1712] text-base sm:text-sm text-[#253B35] dark:text-white placeholder:text-[#7D918B] focus:outline-none focus:ring-2 focus:ring-[#145C43]"
              />
              <button
                type="submit"
                disabled={aiLoading || !aiQuestion.trim()}
                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#145C43] hover:bg-[#0F4633] disabled:opacity-50 text-white text-xs sm:text-sm font-bold shrink-0 transition-colors"
              >
                <Send className="w-4 h-4" />
                <span className="hidden sm:inline">Ask AI</span>
              </button>
            </form>
          </div>
        )}

        {activeTab === "quiz" && (
          <div className="max-w-2xl mx-auto space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-[#145C43] dark:text-[#8CD4B8]">
                Question {qIndex + 1} of {QUIZ_QUESTIONS.length}
              </span>
              <span className="inline-flex items-center gap-1.5 text-xs font-extrabold px-3 py-1 rounded-full bg-[#F3F6F4] dark:bg-[#10261E] text-[#145C43] dark:text-[#8CD4B8] border border-[#DCE5E0] dark:border-[#1E3B31]">
                Demo Score: {xpScore} XP
              </span>
            </div>

            <h4 className="text-base sm:text-lg font-bold text-[#253B35] dark:text-white leading-snug">
              {QUIZ_QUESTIONS[qIndex].q}
            </h4>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {QUIZ_QUESTIONS[qIndex].options.map((opt, idx) => {
                const isCorrect = idx === QUIZ_QUESTIONS[qIndex].answer;
                const isPicked = selectedOpt === idx;
                let btnStyle =
                  "border-[#DCE5E0] dark:border-[#1E3B31] bg-[#F3F6F4] dark:bg-[#0A1712] text-[#253B35] dark:text-[#E2ECE7] hover:border-[#145C43]";
                if (selectedOpt !== null) {
                  if (isCorrect) {
                    btnStyle =
                      "border-[#145C43] bg-[#145C43] text-white font-bold";
                  } else if (isPicked) {
                    btnStyle =
                      "border-rose-500 bg-rose-50 dark:bg-rose-950/30 text-rose-700 dark:text-rose-300";
                  }
                }
                return (
                  <button
                    key={opt}
                    type="button"
                    onClick={() => handleQuizOption(idx)}
                    className={`flex items-center justify-between gap-2 text-left px-4 py-3 rounded-xl border text-sm font-semibold transition-all ${btnStyle}`}
                  >
                    <span>{opt}</span>
                    {selectedOpt !== null && isCorrect && (
                      <CheckCircle2 className="w-4 h-4 shrink-0" />
                    )}
                    {selectedOpt !== null && isPicked && !isCorrect && (
                      <XCircle className="w-4 h-4 shrink-0" />
                    )}
                  </button>
                );
              })}
            </div>

            {selectedOpt !== null && (
              <div className="flex flex-wrap items-center justify-between gap-3 p-4 rounded-2xl bg-[#F3F6F4] dark:bg-[#0A1712] border border-[#DCE5E0] dark:border-[#1E3B31]">
                <p className="text-xs sm:text-sm font-medium text-[#253B35] dark:text-[#E2ECE7]">
                  <strong>Concept Note:</strong> {QUIZ_QUESTIONS[qIndex].hint}
                </p>
                <button
                  type="button"
                  onClick={nextQuestion}
                  className="px-4 py-2 rounded-xl bg-[#145C43] hover:bg-[#0F4633] text-white text-xs font-bold transition-colors"
                >
                  Next Question →
                </button>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
