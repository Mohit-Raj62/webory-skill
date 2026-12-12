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
  BookOpen,
  Code2,
  Cpu,
  Globe,
  Terminal,
  Award,
  Clock,
  CheckCircle2,
  Sparkles,
  Layers,
  Calendar,
  Laptop,
  ChevronDown,
  Target,
  FileCheck2,
  GraduationCap,
} from "lucide-react";

type GradeBand = "5-7" | "8-10" | "11-12";

interface WeekPlan {
  week: string;
  topic: string;
  activity: string;
}

interface ModuleUnit {
  unit: string;
  title: string;
  duration: string;
  objective: string;
  topics: string[];
  weeklyPlan: WeekPlan[];
  assessment: string;
  project: string;
  labLink: string;
  labName: string;
}

interface GradeProgramData {
  id: GradeBand;
  label: string;
  trackName: string;
  summary: string;
  totalDuration: string;
  hoursPerWeek: string;
  prerequisites: string;
  certification: string;
  tools: string[];
  outcomes: string[];
  modules: ModuleUnit[];
}

interface LiveCourse {
  _id: string;
  title: string;
  level?: string;
  description?: string;
}

const PROGRAM_DATA: Record<GradeBand, GradeProgramData> = {
  "5-7": {
    id: "5-7",
    label: "Class 5 – 7",
    trackName: "Foundation Explorers Track",
    summary:
      "Builds early logical confidence through visual flowcharts, beginner Python scripts, creative webpages, and safe digital habits—designed for zero prior coding experience.",
    totalDuration: "18 Weeks (1 Academic Term)",
    hoursPerWeek: "2 Hours / Week",
    prerequisites: "No prior coding needed; basic computer familiarity",
    certification: "Next Gen Foundation Explorer Certificate",
    tools: [
      "Flowcharts",
      "HTML5 & CSS3",
      "Python Basics",
      "LogicRoom",
      "Cyber Safety",
    ],
    outcomes: [
      "Break real-life problems into clear step-by-step algorithms",
      "Design and style multi-section personal webpages independently",
      "Write simple interactive Python programs using variables, loops, and conditions",
      "Practice safe internet habits and understand how everyday AI tools work",
    ],
    modules: [
      {
        unit: "Module 01",
        title: "Logical Thinking & Step-by-Step Algorithms",
        duration: "4 Weeks",
        objective: "Develop structured problem-solving before touching complex syntax.",
        topics: [
          "How computers follow clear step-by-step instructions",
          "Puzzles, patterns, conditions, and visual flowcharts",
          "Dry-run visualization inside Webory LogicRoom",
        ],
        weeklyPlan: [
          {
            week: "Week 1",
            topic: "Algorithmic Puzzles & Sequencing",
            activity: "Break daily school routines into exact step sequences",
          },
          {
            week: "Week 2",
            topic: "Decisions & Branching Paths",
            activity: "Build yes/no decision trees for real-life scenarios",
          },
          {
            week: "Week 3",
            topic: "Loops & Pattern Recognition",
            activity: "Spot repeating steps and simplify instructions",
          },
          {
            week: "Week 4",
            topic: "Visual Dry-Run & Mini Assessment",
            activity: "Trace code flows inside LogicRoom + 10-question logic check",
          },
        ],
        assessment: "Interactive Flowchart Challenge + Logic Quiz",
        project: "Interactive Morning Routine & Quiz Flowchart",
        labLink: "/viz",
        labName: "LogicRoom",
      },
      {
        unit: "Module 02",
        title: "Creative Web Design With HTML & CSS",
        duration: "5 Weeks",
        objective: "Empower students to build and style their own clean webpages.",
        topics: [
          "Structuring headings, paragraphs, images, and lists",
          "Styling colors, typography, cards, and spacing",
          "Publishing a personal student hobby showcase",
        ],
        weeklyPlan: [
          {
            week: "Week 5",
            topic: "HTML Tags & Document Structure",
            activity: "Create a structured profile page with headings and lists",
          },
          {
            week: "Week 6",
            topic: "Images, Links & Semantic Blocks",
            activity: "Add sections for favorite books, sports, and science facts",
          },
          {
            week: "Week 7",
            topic: "CSS Colors, Fonts & Borders",
            activity: "Style a bright, readable card layout in HTML Studio",
          },
          {
            week: "Week 8–9",
            topic: "Portfolio Card Polish & Review",
            activity: "Complete personal hobby website and present to peers",
          },
        ],
        assessment: "Live Webpage Review + HTML Tag Check",
        project: "My Hobby & Book Showcase Webpage",
        labLink: "/nextgen-school-technology#try-lab",
        labName: "HTML Studio",
      },
      {
        unit: "Module 03",
        title: "First Steps in Python Programming",
        duration: "6 Weeks",
        objective: "Introduce text-based coding through fun math and story utilities.",
        topics: [
          "Variables, user input, and friendly console output",
          "Decisions (if/else) and repeating tasks with loops",
          "Debugging syntax errors calmly and systematically",
        ],
        weeklyPlan: [
          {
            week: "Week 10",
            topic: "Print Statements & Variables",
            activity: "Write a personalized greeting & space mission intro",
          },
          {
            week: "Week 11",
            topic: "Numbers, Math & User Input",
            activity: "Build a pocket calculator for perimeter and area",
          },
          {
            week: "Week 12",
            topic: "Conditionals (if / elif / else)",
            activity: "Create an interactive riddle & score checker",
          },
          {
            week: "Week 13–15",
            topic: "For/While Loops & Final Script",
            activity: "Build a multiplication table trainer in DevLab IDE",
          },
        ],
        assessment: "Hands-On Coding Task in DevLab IDE",
        project: "Math Tables & Quiz Helper Bot",
        labLink: "/playground",
        labName: "DevLab IDE",
      },
      {
        unit: "Module 04",
        title: "AI Awareness & Digital Citizenship",
        duration: "3 Weeks",
        objective: "Build responsible technology habits and demystify everyday AI.",
        topics: [
          "Understanding what AI is and how smart tools learn from examples",
          "Strong passwords, privacy, and safe online behavior",
          "Term showcase & Foundation Explorer assessment",
        ],
        weeklyPlan: [
          {
            week: "Week 16",
            topic: "How Smart Systems Spot Patterns",
            activity: "Explore everyday AI examples (voice, translation, maps)",
          },
          {
            week: "Week 17",
            topic: "Cyber Safety & Smart Prompting",
            activity: "Ask safe, clear questions inside AI Study Buddy",
          },
          {
            week: "Week 18",
            topic: "Showcase & Term Evaluation",
            activity: "Present project + complete final Next Gen Foundation quiz",
          },
        ],
        assessment: "Final Term Quiz + Project Presentation",
        project: "School Cyber-Safety Awareness Poster Site",
        labLink: "/ai-weboryskills",
        labName: "AI Study Buddy",
      },
    ],
  },
  "8-10": {
    id: "8-10",
    label: "Class 8 – 10",
    trackName: "Applied Builders Track",
    summary:
      "Aligned with CBSE & ICSE Computer/AI syllabi—helping students turn Python, JavaScript, and AI concepts into working school utilities and interactive web applications.",
    totalDuration: "18 Weeks (1 Academic Term)",
    hoursPerWeek: "2.5–3 Hours / Week",
    prerequisites: "Basic logic or Class 5–7 fundamentals helpful (guided bridge included)",
    certification: "Next Gen Applied Builder Verified Certificate",
    tools: [
      "Python 3",
      "JavaScript",
      "Responsive Web",
      "Prompt Literacy",
      "DevLab IDE",
    ],
    outcomes: [
      "Write modular Python code using functions, lists, dictionaries, and loops",
      "Build interactive browser utilities using HTML, CSS, and JavaScript DOM logic",
      "Apply responsible AI prompting for structured revision and research",
      "Deliver an exhibition-ready capstone project addressing a real school need",
    ],
    modules: [
      {
        unit: "Module 01",
        title: "Structured Python & Problem Solving",
        duration: "5 Weeks",
        objective: "Master CBSE/ICSE-aligned Python logic and clean code structure.",
        topics: [
          "Functions, lists, dictionaries, and string manipulation",
          "Loop patterns and number-based Olympiad problems",
          "Debugging logic step-by-step with visual tracing",
        ],
        weeklyPlan: [
          {
            week: "Week 1–2",
            topic: "Strings, Lists & Dictionaries",
            activity: "Store and filter student marks and subject records",
          },
          {
            week: "Week 3",
            topic: "Reusable Functions & Parameters",
            activity: "Write clean grade-calculation and percentage helpers",
          },
          {
            week: "Week 4",
            topic: "Nested Loops & Logic Challenges",
            activity: "Solve Olympiad-style number and pattern problems",
          },
          {
            week: "Week 5",
            topic: "Mini Utility Sprint",
            activity: "Complete Marks & Attendance Report Generator",
          },
        ],
        assessment: "Timed Python Coding Lab + Logic Evaluation",
        project: "Student Marks & Grade Report Generator",
        labLink: "/playground",
        labName: "DevLab IDE",
      },
      {
        unit: "Module 02",
        title: "Interactive Websites With JavaScript",
        duration: "5 Weeks",
        objective: "Move from static pages to dynamic, interactive browser tools.",
        topics: [
          "DOM updates, buttons, forms, and live calculations",
          "Responsive grid layouts for mobile and desktop",
          "Designing clean UI components for school events",
        ],
        weeklyPlan: [
          {
            week: "Week 6",
            topic: "Responsive Flexbox & Grid Layouts",
            activity: "Build a mobile-friendly school club layout",
          },
          {
            week: "Week 7–8",
            topic: "JavaScript Variables, Events & DOM",
            activity: "Make buttons update formulas and calculations live",
          },
          {
            week: "Week 9",
            topic: "Form Validation & Local State",
            activity: "Build interactive science/math formula inputs",
          },
          {
            week: "Week 10",
            topic: "UI Polish & Peer Demo",
            activity: "Launch Physics & Math Formula Companion",
          },
        ],
        assessment: "Interactive Web App Rubric",
        project: "Physics & Math Formula Calculator App",
        labLink: "/nextgen-school-technology#try-lab",
        labName: "HTML Studio",
      },
      {
        unit: "Module 03",
        title: "Artificial Intelligence in Practice",
        duration: "4 Weeks",
        objective: "Understand how modern AI models work and use them ethically.",
        topics: [
          "How data, features, and language models generate responses",
          "Writing structured prompts for study, summaries, and quizzes",
          "Fact-checking outputs and avoiding blind copy-paste",
        ],
        weeklyPlan: [
          {
            week: "Week 11",
            topic: "Data, Training & Prediction Basics",
            activity: "Map real-world datasets (weather, recommendations)",
          },
          {
            week: "Week 12",
            topic: "Structured Prompt Engineering",
            activity: "Design chapter revision prompts in AI Study Buddy",
          },
          {
            week: "Week 13–14",
            topic: "AI Ethics, Bias & Verification",
            activity: "Audit AI answers against NCERT/textbook facts",
          },
        ],
        assessment: "AI Literacy Quiz + Prompt Portfolio",
        project: "Smart Revision Quiz Companion",
        labLink: "/ai-weboryskills",
        labName: "AI Study Buddy",
      },
      {
        unit: "Module 04",
        title: "School Innovation Capstone",
        duration: "4 Weeks",
        objective: "Synthesize coding and design skills into a team capstone build.",
        topics: [
          "Planning a real solution for a school or community need",
          "Testing, presenting, and documenting project features",
          "Preparing for inter-school tech exhibitions & hackathons",
        ],
        weeklyPlan: [
          {
            week: "Week 15",
            topic: "Problem Discovery & Wireframing",
            activity: "Pick a campus problem and sketch the app screens",
          },
          {
            week: "Week 16–17",
            topic: "Build & Mentor Check-Ins",
            activity: "Code core pages and test across phone & desktop",
          },
          {
            week: "Week 18",
            topic: "Demo Day & Certification",
            activity: "Present final project and earn Applied Builder Badge",
          },
        ],
        assessment: "Capstone Demo + Panel Checklist",
        project: "Eco-Campus Club Portal",
        labLink: "/hackathons",
        labName: "Hackathons",
      },
    ],
  },
  "11-12": {
    id: "11-12",
    label: "Class 11 – 12",
    trackName: "Senior Innovators Track",
    summary:
      "Bridges senior secondary board practicals with real-world web engineering, data handling, SQL, applied AI, and college/career readiness.",
    totalDuration: "18 Weeks (1 Academic Term)",
    hoursPerWeek: "3 Hours / Week",
    prerequisites: "Class 10 math/computing familiarity recommended",
    certification: "Next Gen Senior Innovator QR Credential",
    tools: [
      "Python + Data",
      "SQL Concepts",
      "Modern Web Apps",
      "APIs",
      "Git & Portfolio",
    ],
    outcomes: [
      "Master file handling, data structures, and SQL querying for board practicals",
      "Understand full-stack data flow between browser forms, APIs, and databases",
      "Build applied AI revision tools and multi-screen productivity apps",
      "Graduate school with a verified project portfolio and clear tech career roadmap",
    ],
    modules: [
      {
        unit: "Module 01",
        title: "Advanced Python & Data Handling",
        duration: "5 Weeks",
        objective: "Strengthen board practical mastery and algorithmic thinking.",
        topics: [
          "File handling, CSV processing, and modular code",
          "Stacks, queues, and algorithmic efficiency basics",
          "Board practical problem-solving drills",
        ],
        weeklyPlan: [
          {
            week: "Week 1–2",
            topic: "File I/O & CSV Data Processing",
            activity: "Parse and summarize real tabular student/library CSVs",
          },
          {
            week: "Week 3",
            topic: "Core Data Structures & Complexity",
            activity: "Implement stack/queue simulations and trace execution",
          },
          {
            week: "Week 4–5",
            topic: "Board Practical Lab & Analyzer Build",
            activity: "Build Library & Attendance Data Analyzer script",
          },
        ],
        assessment: "Board-Style Practical Exam + Code Quality Check",
        project: "Library & Attendance Data Analyzer",
        labLink: "/playground",
        labName: "DevLab IDE",
      },
      {
        unit: "Module 02",
        title: "Databases, SQL & Backend Thinking",
        duration: "4 Weeks",
        objective: "Learn how structured databases power real applications.",
        topics: [
          "Relational tables, keys, queries, filtering, and joins",
          "How web apps store and fetch real records securely",
          "Connecting frontend forms to live API endpoints",
        ],
        weeklyPlan: [
          {
            week: "Week 6",
            topic: "Tables, Primary Keys & Schemas",
            activity: "Design a schema for school events and registrations",
          },
          {
            week: "Week 7",
            topic: "SELECT, WHERE, GROUP BY & Joins",
            activity: "Write analytical SQL queries on sample school datasets",
          },
          {
            week: "Week 8–9",
            topic: "API Request/Response Flow",
            activity: "Trace form submission to database storage in LogicRoom",
          },
        ],
        assessment: "SQL Query Lab + Architecture Quiz",
        project: "School Event Registration Dashboard",
        labLink: "/viz",
        labName: "LogicRoom",
      },
      {
        unit: "Module 03",
        title: "Applied AI & Modern Web Engineering",
        duration: "5 Weeks",
        objective: "Build polished, AI-assisted web applications safely.",
        topics: [
          "Building responsive multi-screen web interfaces",
          "Integrating AI workflows responsibly in study tools",
          "Code review, error handling, and clean UX",
        ],
        weeklyPlan: [
          {
            week: "Week 10–11",
            topic: "Interactive State & Component Design",
            activity: "Design study planner and flashcard UI components",
          },
          {
            week: "Week 12–13",
            topic: "AI Prompt Workflows & Guardrails",
            activity: "Generate chapter summaries with accuracy verification",
          },
          {
            week: "Week 14",
            topic: "Testing & Responsiveness Audit",
            activity: "Polish Flashcard & Exam Prep App for mobile + desktop",
          },
        ],
        assessment: "Technical Code Review + App Demo",
        project: "AI Chapter Flashcard & Exam Prep App",
        labLink: "/ai-weboryskills",
        labName: "AI Study Buddy",
      },
      {
        unit: "Module 04",
        title: "Portfolio, Hackathons & Stream Roadmap",
        duration: "4 Weeks",
        objective: "Prepare senior students for college, hackathons, and tech careers.",
        topics: [
          "Packaging school projects into a clean public portfolio",
          "Exploring CS, AI, Data Science & Product Engineering careers",
          "Final capstone presentation & assessment",
        ],
        weeklyPlan: [
          {
            week: "Week 15",
            topic: "GitHub & Project Documentation",
            activity: "Write clean READMEs and showcase project screenshots",
          },
          {
            week: "Week 16",
            topic: "Engineering & AI Career Pathways",
            activity: "Explore streams and skills using Webory Career Roadmap",
          },
          {
            week: "Week 17–18",
            topic: "Final Capstone Pitch & Credential",
            activity: "Present capstone prototype + earn QR-verified credential",
          },
        ],
        assessment: "Capstone Pitch + Comprehensive Evaluation",
        project: "Launch-Ready Capstone Product",
        labLink: "/career-roadmap",
        labName: "Career Roadmap",
      },
    ],
  },
};

const DELIVERY_FORMATS = [
  {
    icon: Calendar,
    title: "In-School Lab Integration",
    badge: "For Partner Schools",
    desc: "Runs inside weekly computer periods with ready lesson plans, teacher support, and school-wide batch tracking.",
  },
  {
    icon: Laptop,
    title: "Guided Live Cohorts",
    badge: "Weekend / After-School",
    desc: "Interactive mentor-led sessions where students build projects live, ask doubts, and collaborate in small groups.",
  },
  {
    icon: Sparkles,
    title: "Cloud Practice & Assessments",
    badge: "Anytime Access",
    desc: "24/7 access to Webory DevLab IDE, LogicRoom visualizations, concept quizzes, and QR-verified certificates.",
  },
];

const SESSION_TIMELINE = [
  {
    time: "00 – 10 Min",
    phase: "Concept & Real-World Hook",
    detail: "Short visual explanation tying the topic to everyday school life—no heavy slides.",
  },
  {
    time: "10 – 25 Min",
    phase: "Guided Live Coding Demo",
    detail: "Mentor writes and traces code live inside DevLab IDE or LogicRoom with student input.",
  },
  {
    time: "25 – 40 Min",
    phase: "Hands-On Student Build",
    detail: "Every student edits, runs, and customizes their own working mini project in browser.",
  },
  {
    time: "40 – 45 Min",
    phase: "Quick Quiz & XP Recap",
    detail: "3-minute concept check, instant feedback, and next-week mission preview.",
  },
];

const ASSESSMENT_WEIGHTS = [
  {
    pct: "40%",
    title: "Hands-On Lab Exercises",
    desc: "Weekly browser coding challenges and HTML/Python practice activities.",
  },
  {
    pct: "30%",
    title: "Concept & Logic Quizzes",
    desc: "Short module checks verifying reasoning rather than memorization.",
  },
  {
    pct: "30%",
    title: "Capstone Project Showcase",
    desc: "Final working project built and presented by the student.",
  },
];

const BOARD_ALIGNMENTS = [
  {
    board: "CBSE Skill & AI Subjects",
    detail: "Supports Class 6–8 Coding/AI modules and Class 9–12 IT (402), AI (417), and CS Python practicals.",
  },
  {
    board: "ICSE Computer Applications",
    detail: "Builds strong algorithmic logic, structured functions, and real project fluency alongside Java/Python.",
  },
  {
    board: "NEP 2020 Experiential Mandate",
    detail: "Delivers competency-based, inquiry-driven digital making from upper primary through senior secondary.",
  },
];

export function ProgramNgpPage() {
  const { user } = useAuth();
  const [isDark, setIsDark] = useState(false);
  const [mounted, setMounted] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [activeGrade, setActiveGrade] = useState<GradeBand>("5-7");
  const [expandedModule, setExpandedModule] = useState<string | null>(null);
  const [liveCourses, setLiveCourses] = useState<LiveCourse[]>([]);

  useEffect(() => {
    setMounted(true);
    try {
      const saved = localStorage.getItem("ngp-theme");
      if (saved === "dark") setIsDark(true);
      if (saved === "light") setIsDark(false);

      const gradeParam = new URLSearchParams(window.location.search).get("grade");
      if (gradeParam === "5-7" || gradeParam === "8-10" || gradeParam === "11-12") {
        setActiveGrade(gradeParam);
      }
    } catch {
      // Ignore storage errors
    }

    fetch("/api/courses?limit=6")
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (Array.isArray(data?.courses)) {
          setLiveCourses(data.courses.slice(0, 6));
        }
      })
      .catch(() => {});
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

  const handleGradeSwitch = (band: GradeBand, scrollToModules = false) => {
    setActiveGrade(band);
    setExpandedModule(null);
    if (scrollToModules) {
      document.getElementById("program-modules")?.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  const navItems = [
    { href: "/nextgen-school-technology#home", label: "Home" },
    { href: "/nextgen-school-technology/about", label: "About" },
    { href: "/nextgen-school-technology/program", label: "Program", active: true },
    { href: "/nextgen-school-technology/benefits", label: "Benefits" },
    { href: "/nextgen-school-technology/student-hub", label: "Student Hub" },
    { href: "/nextgen-school-technology/for-school", label: "For School" },
  ];

  const currentTrack = PROGRAM_DATA[activeGrade];

  return (
    <div className={isDark ? "dark" : ""}>
      <div className="min-h-screen flex flex-col bg-[#F8FAFC] dark:bg-[#090D16] text-[#0F172A] dark:text-[#F1F5F9] transition-colors duration-300 relative overflow-x-hidden">
        {/* Standalone Header */}
        <header className="sticky top-0 z-40 bg-[#FFFFFF]/95 dark:bg-[#0B1120]/95 backdrop-blur-md border-b border-[#E2E8F0] dark:border-[#1E293B]">
          <div className="container mx-auto px-4 sm:px-6 h-16 md:h-[74px] flex items-center justify-between gap-3">
            <Link href="/nextgen-school-technology" className="min-w-0">
              <NgpLogo />
            </Link>

            <nav className="hidden lg:flex items-center gap-5 xl:gap-6 text-sm font-semibold text-[#475569] dark:text-[#94A3B8]">
              {navItems.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`transition-colors whitespace-nowrap ${
                    item.active
                      ? "text-[#1D4ED8] dark:text-[#60A5FA] font-extrabold"
                      : "hover:text-[#1D4ED8] dark:hover:text-white"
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
                className="inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-2 rounded-xl border border-[#CBD5E1] dark:border-[#334155] bg-[#F1F5F9] dark:bg-[#1E293B] text-xs font-bold text-[#0F172A] dark:text-[#E2E8F0] hover:border-[#2563EB] transition-colors"
              >
                {mounted && isDark ? (
                  <>
                    <Sun className="w-3.5 h-3.5 text-amber-400" />
                    <span className="hidden sm:inline">Light</span>
                  </>
                ) : (
                  <>
                    <Moon className="w-3.5 h-3.5 text-[#1D4ED8]" />
                    <span className="hidden sm:inline">Dark</span>
                  </>
                )}
              </button>

              {user && (
                <Link
                  href="/dashboard"
                  className="hidden sm:inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-[#CBD5E1] dark:border-[#334155] bg-[#FFFFFF] dark:bg-[#111827] text-xs font-bold text-[#0F172A] dark:text-white hover:border-[#2563EB] transition-colors"
                >
                  <User className="w-3.5 h-3.5 text-[#1D4ED8] dark:text-[#60A5FA]" />
                  <span>{user.firstName || "Dashboard"}</span>
                </Link>
              )}

              <Link
                href="/nextgen-school-technology#join-ngp"
                className="hidden sm:inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#1D4ED8] hover:bg-[#1E40AF] text-white text-xs sm:text-sm font-bold shadow-sm transition-colors whitespace-nowrap"
              >
                Enquire Now
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>

              <button
                type="button"
                onClick={() => setMobileMenuOpen((prev) => !prev)}
                aria-label="Toggle Menu"
                className="lg:hidden inline-flex items-center justify-center w-9 h-9 rounded-xl border border-[#CBD5E1] dark:border-[#334155] bg-[#F1F5F9] dark:bg-[#1E293B] text-[#0F172A] dark:text-white"
              >
                {mobileMenuOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
              </button>
            </div>
          </div>

          {mobileMenuOpen && (
            <div className="lg:hidden border-t border-[#E2E8F0] dark:border-[#1E293B] bg-[#FFFFFF] dark:bg-[#0B1120] px-4 py-4 space-y-3">
              <div className="grid grid-cols-2 gap-2">
                {navItems.map((item) => (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setMobileMenuOpen(false)}
                    className={`px-3 py-2.5 rounded-xl text-xs font-bold ${
                      item.active
                        ? "bg-[#1D4ED8] text-white"
                        : "bg-[#F1F5F9] dark:bg-[#1E293B] text-[#0F172A] dark:text-[#E2E8F0]"
                    }`}
                  >
                    {item.label}
                  </Link>
                ))}
              </div>
              <div className="flex flex-wrap gap-2 pt-2 border-t border-[#E2E8F0] dark:border-[#1E293B]">
                {user && (
                  <Link
                    href="/dashboard"
                    className="flex-1 text-center px-3 py-2.5 rounded-xl border border-[#CBD5E1] dark:border-[#334155] text-xs font-bold text-[#0F172A] dark:text-white"
                  >
                    Go to Dashboard
                  </Link>
                )}
                <Link
                  href="/nextgen-school-technology#join-ngp"
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex-1 text-center px-3 py-2.5 rounded-xl bg-[#1D4ED8] text-white text-xs font-bold"
                >
                  Enquire Now
                </Link>
              </div>
            </div>
          )}
        </header>

        <main className="flex-1">
          {/* 1. ROYAL BLUE + EMERALD HERO */}
          <section className="relative bg-gradient-to-br from-[#1E3A8A] via-[#1D4ED8] to-[#0F766E] text-white overflow-hidden">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -top-28 -right-24 w-96 h-96 rounded-full bg-white/10 blur-2xl"
            />
            <div className="container relative z-10 mx-auto px-4 sm:px-6 py-12 lg:py-16">
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
                <div className="lg:col-span-7 space-y-5">
                  <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#FEF3C7] text-[#92400E] text-xs font-extrabold tracking-wide">
                    <BookOpen className="w-3.5 h-3.5 text-[#D97706]" />
                    NEXT GEN CURRICULUM &amp; SYLLABUS
                  </div>

                  <p className="text-xs sm:text-sm font-extrabold uppercase tracking-[0.14em] text-[#BFDBFE]">
                    A SCHOOL TECHNOLOGY INITIATIVE BY WEBORY SKILLS
                  </p>

                  <h1 className="text-3xl sm:text-5xl font-black tracking-tight leading-tight">
                    3 Practical Programs for{" "}
                    <span className="underline decoration-[#FDE68A] decoration-4 underline-offset-4">
                      Classes 5 to 12
                    </span>
                  </h1>

                  <p className="text-sm sm:text-base text-white/90 max-w-xl">
                    Pick a class level below to clearly see what students learn, build, and earn.
                  </p>

                  {/* Grade Selector Tabs */}
                  <div className="pt-2 flex flex-wrap gap-2.5">
                    {(Object.keys(PROGRAM_DATA) as GradeBand[]).map((band) => {
                      const item = PROGRAM_DATA[band];
                      const selected = activeGrade === band;
                      return (
                        <button
                          key={band}
                          type="button"
                          onClick={() => handleGradeSwitch(band, true)}
                          className={`px-4 py-2.5 rounded-xl text-xs sm:text-sm font-extrabold transition-all ${
                            selected
                              ? "bg-[#FFFFFF] text-[#1E3A8A] shadow-md"
                              : "bg-white/15 hover:bg-white/25 text-white border border-white/20"
                          }`}
                        >
                          {item.label} • {item.trackName.replace(" Track", "")}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="lg:col-span-5">
                  <div className="rounded-3xl p-2 bg-white/15 backdrop-blur-md border border-white/25 shadow-xl">
                    <img
                      src="/images/ngp/student-home-coding.jpg"
                      alt="Indian school student smiling while coding at study desk"
                      className="w-full h-[240px] sm:h-[290px] object-cover object-top rounded-2xl"
                    />
                    <div className="px-3 pt-2.5 pb-1 flex items-center justify-between text-xs font-bold text-white">
                      <span>Interactive Cloud Practice</span>
                      <span className="px-2.5 py-0.5 rounded-full bg-[#FEF3C7] text-[#92400E]">18-Week Tracks</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* 1B. ALL 3 PROGRAMS AT A GLANCE (CRYSTAL CLEAR VISUAL CARDS) */}
          <section className="container mx-auto px-4 sm:px-6 pt-10 lg:pt-14 pb-4">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 mb-6">
              <div className="space-y-1">
                <span className="inline-block px-3 py-1 rounded-full bg-[#EFF6FF] dark:bg-[#1E3A8A]/40 text-[11px] font-extrabold uppercase tracking-wider text-[#1D4ED8] dark:text-[#93C5FD]">
                  Programs Overview
                </span>
                <h2 className="text-2xl sm:text-3xl font-black text-[#0F172A] dark:text-white tracking-tight">
                  Choose by Class Level
                </h2>
              </div>
              <p className="text-xs sm:text-sm text-[#475569] dark:text-[#94A3B8]">
                Click any program card to view its 4 hands-on modules below
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              {(
                [
                  {
                    band: "5-7" as GradeBand,
                    badge: "Foundation",
                    border: "border-t-4 border-t-[#10B981]",
                    badgeClass: "bg-[#D1FAE5] text-[#065F46] dark:bg-[#064E3B] dark:text-[#6EE7B7]",
                    icon: Code2,
                    iconBg: "bg-[#ECFDF5] text-[#059669] dark:bg-[#064E3B]/60 dark:text-[#6EE7B7]",
                    tagline: "Visual Logic, Web Basics & First Python",
                    capstone: "Cyber-Safety Site & Math Helper",
                  },
                  {
                    band: "8-10" as GradeBand,
                    badge: "Applied Builders",
                    border: "border-t-4 border-t-[#2563EB]",
                    badgeClass: "bg-[#DBEAFE] text-[#1E40AF] dark:bg-[#1E3A8A]/60 dark:text-[#93C5FD]",
                    icon: Terminal,
                    iconBg: "bg-[#EFF6FF] text-[#1D4ED8] dark:bg-[#1E3A8A]/50 dark:text-[#60A5FA]",
                    tagline: "Python 3, Interactive JS & AI Literacy",
                    capstone: "Eco-Campus Club Portal",
                  },
                  {
                    band: "11-12" as GradeBand,
                    badge: "Senior Innovators",
                    border: "border-t-4 border-t-[#F59E0B]",
                    badgeClass: "bg-[#FEF3C7] text-[#92400E] dark:bg-[#78350F]/60 dark:text-[#FCD34D]",
                    icon: Cpu,
                    iconBg: "bg-[#FEF3C7] text-[#D97706] dark:bg-[#78350F]/40 dark:text-[#FBBF24]",
                    tagline: "Data, SQL, APIs & Applied AI Systems",
                    capstone: "AI Study App & Portfolio",
                  },
                ] as const
              ).map((card) => {
                const track = PROGRAM_DATA[card.band];
                const isSelected = activeGrade === card.band;
                const CardIcon = card.icon;
                return (
                  <button
                    key={card.band}
                    type="button"
                    onClick={() => handleGradeSwitch(card.band, true)}
                    className={`text-left rounded-3xl bg-[#FFFFFF] dark:bg-[#111827] border ${card.border} p-5 sm:p-6 flex flex-col justify-between gap-4 transition-all shadow-sm hover:-translate-y-0.5 ${
                      isSelected
                        ? "border-[#1D4ED8] ring-2 ring-[#1D4ED8]/25 dark:border-[#60A5FA]"
                        : "border-[#E2E8F0] dark:border-[#1E293B]"
                    }`}
                  >
                    <div className="space-y-3">
                      <div className="flex items-center justify-between gap-2">
                        <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${card.iconBg}`}>
                          <CardIcon className="w-5 h-5" />
                        </div>
                        <span className={`px-2.5 py-1 rounded-full text-[11px] font-extrabold ${card.badgeClass}`}>
                          {track.label}
                        </span>
                      </div>

                      <div>
                        <div className="text-[11px] font-extrabold uppercase tracking-wider text-[#64748B] dark:text-[#94A3B8]">
                          {card.badge} • {track.totalDuration}
                        </div>
                        <h3 className="text-lg font-black text-[#0F172A] dark:text-white mt-0.5">
                          {track.trackName.replace(" Track", "")}
                        </h3>
                        <p className="text-xs sm:text-sm font-semibold text-[#1D4ED8] dark:text-[#60A5FA] mt-1">
                          {card.tagline}
                        </p>
                      </div>

                      <div className="flex flex-wrap gap-1.5">
                        {track.tools.slice(0, 4).map((tool) => (
                          <span
                            key={tool}
                            className="px-2 py-0.5 rounded-md bg-[#F1F5F9] dark:bg-[#1E293B] text-[11px] font-bold text-[#334155] dark:text-[#CBD5E1]"
                          >
                            {tool}
                          </span>
                        ))}
                      </div>
                    </div>

                    <div className="pt-3 border-t border-[#E2E8F0] dark:border-[#1E293B] flex items-center justify-between gap-2 w-full">
                      <div className="min-w-0">
                        <span className="block text-[10px] font-bold uppercase tracking-wider text-[#64748B]">
                          Final Project
                        </span>
                        <span className="text-xs font-extrabold text-[#0F172A] dark:text-white truncate block">
                          {card.capstone}
                        </span>
                      </div>
                      <span
                        className={`shrink-0 px-3 py-1.5 rounded-xl text-[11px] font-extrabold ${
                          isSelected
                            ? "bg-[#1D4ED8] text-white"
                            : "bg-[#F1F5F9] dark:bg-[#1E293B] text-[#0F172A] dark:text-white"
                        }`}
                      >
                        {isSelected ? "Active ✓" : "View Modules"}
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>
          </section>

          {/* 2. ACTIVE PROGRAM MODULES (CLEAN & SCANNABLE) */}
          <section id="program-modules" className="scroll-mt-20 container mx-auto px-4 sm:px-6 py-8 lg:py-12 space-y-6">
            {/* Compact Track Summary Strip */}
            <div className="rounded-3xl bg-[#FFFFFF] dark:bg-[#111827] border border-[#E2E8F0] dark:border-[#1E293B] p-5 sm:p-6 shadow-sm flex flex-col lg:flex-row lg:items-center justify-between gap-5">
              <div className="space-y-2 max-w-2xl">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="px-3 py-1 rounded-full bg-[#1D4ED8] text-white text-xs font-extrabold">
                    {currentTrack.label}
                  </span>
                  <span className="px-3 py-1 rounded-full bg-[#ECFDF5] dark:bg-[#064E3B]/50 text-[#047857] dark:text-[#34D399] text-xs font-extrabold">
                    {currentTrack.hoursPerWeek} • {currentTrack.totalDuration}
                  </span>
                </div>
                <h2 className="text-xl sm:text-2xl font-black text-[#0F172A] dark:text-white tracking-tight">
                  {currentTrack.trackName} — 4 Step-by-Step Modules
                </h2>
                <p className="text-xs sm:text-sm text-[#475569] dark:text-[#94A3B8]">
                  {currentTrack.summary}
                </p>
              </div>

              <div className="flex flex-wrap lg:flex-col gap-2 shrink-0">
                <div className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-[#F8FAFC] dark:bg-[#0B1120] border border-[#E2E8F0] dark:border-[#1E293B] text-xs font-bold text-[#0F172A] dark:text-white">
                  <GraduationCap className="w-4 h-4 text-[#D97706] shrink-0" />
                  <span>{currentTrack.prerequisites}</span>
                </div>
                <div className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-[#F8FAFC] dark:bg-[#0B1120] border border-[#E2E8F0] dark:border-[#1E293B] text-xs font-bold text-[#0F172A] dark:text-white">
                  <Award className="w-4 h-4 text-[#059669] shrink-0" />
                  <span>{currentTrack.certification}</span>
                </div>
              </div>
            </div>

            {/* 4 Clean Module Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {currentTrack.modules.map((mod, mIdx) => {
                const isExpanded = expandedModule === mod.unit;
                const topBorders = [
                  "border-t-4 border-t-[#2563EB]",
                  "border-t-4 border-t-[#10B981]",
                  "border-t-4 border-t-[#F59E0B]",
                  "border-t-4 border-t-[#0F766E]",
                ];
                return (
                  <div
                    key={mod.unit}
                    className={`rounded-3xl bg-[#FFFFFF] dark:bg-[#111827] border border-[#E2E8F0] dark:border-[#1E293B] ${topBorders[mIdx % topBorders.length]} p-5 sm:p-6 flex flex-col justify-between gap-4 hover:border-[#2563EB] transition-colors shadow-sm`}
                  >
                    <div className="space-y-3.5">
                      <div className="flex items-center justify-between gap-2">
                        <span className="px-3 py-1 rounded-full bg-[#1D4ED8] text-white text-xs font-extrabold">
                          {mod.unit}
                        </span>
                        <span className="text-xs font-bold text-[#64748B] dark:text-[#94A3B8] flex items-center gap-1">
                          <Clock className="w-3.5 h-3.5" /> {mod.duration}
                        </span>
                      </div>

                      <div>
                        <h3 className="text-lg font-extrabold text-[#0F172A] dark:text-white leading-snug">
                          {mod.title}
                        </h3>
                        <p className="text-xs text-[#475569] dark:text-[#94A3B8] mt-1">
                          {mod.objective}
                        </p>
                      </div>

                      {/* Scannable Topic Pills */}
                      <div className="flex flex-wrap gap-1.5">
                        {mod.topics.map((topic) => (
                          <span
                            key={topic}
                            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#F8FAFC] dark:bg-[#0B1120] border border-[#E2E8F0] dark:border-[#1E293B] text-[11px] font-semibold text-[#334155] dark:text-[#CBD5E1]"
                          >
                            <CheckCircle2 className="w-3 h-3 text-[#059669] dark:text-[#34D399] shrink-0" />
                            {topic}
                          </span>
                        ))}
                      </div>

                      {/* Optional Expandable Weekly Breakdown */}
                      <div className="rounded-2xl bg-[#F8FAFC] dark:bg-[#0B1120] border border-[#E2E8F0] dark:border-[#1E293B] overflow-hidden">
                        <button
                          type="button"
                          onClick={() =>
                            setExpandedModule(isExpanded ? null : mod.unit)
                          }
                          className="w-full flex items-center justify-between px-4 py-2 text-xs font-extrabold text-[#1D4ED8] dark:text-[#60A5FA]"
                        >
                          <span>Weekly Plan ({mod.weeklyPlan.length} Weeks)</span>
                          <ChevronDown
                            className={`w-4 h-4 transition-transform ${
                              isExpanded ? "rotate-180" : ""
                            }`}
                          />
                        </button>
                        {isExpanded && (
                          <div className="px-4 pb-3 pt-1.5 space-y-2 border-t border-[#E2E8F0] dark:border-[#1E293B]">
                            {mod.weeklyPlan.map((w) => (
                              <div key={w.week} className="text-xs space-y-0.5">
                                <div className="font-extrabold text-[#0F172A] dark:text-white">
                                  {w.week}: {w.topic}
                                </div>
                                <div className="text-[#475569] dark:text-[#94A3B8]">
                                  {w.activity}
                                </div>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    </div>

                    <div className="pt-3 border-t border-[#E2E8F0] dark:border-[#1E293B] flex flex-wrap items-center justify-between gap-3">
                      <div>
                        <div className="text-[10px] font-bold uppercase tracking-wider text-[#64748B]">
                          Student Build
                        </div>
                        <div className="text-xs sm:text-sm font-extrabold text-[#0F172A] dark:text-white">
                          {mod.project}
                        </div>
                      </div>
                      <Link
                        href={mod.labLink}
                        className="inline-flex items-center gap-1 px-3.5 py-2 rounded-xl bg-[#EFF6FF] dark:bg-[#1E3A8A]/40 text-[#1D4ED8] dark:text-[#93C5FD] hover:bg-[#1D4ED8] hover:text-white text-xs font-bold transition-colors"
                      >
                        Try {mod.labName}
                        <ArrowUpRight className="w-3.5 h-3.5" />
                      </Link>
                    </div>
                  </div>
                );
              })}
            </div>
          </section>

          {/* 3. VISUAL 45-MIN CLASSROOM FLOW + EVALUATION */}
          <section className="bg-[#FFFFFF] dark:bg-[#0B1120] border-y border-[#E2E8F0] dark:border-[#1E293B] py-10 lg:py-14">
            <div className="container mx-auto px-4 sm:px-6 space-y-10">
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
                <div className="lg:col-span-5">
                  <div className="rounded-3xl p-2 bg-[#F8FAFC] dark:bg-[#111827] border border-[#E2E8F0] dark:border-[#1E293B]">
                    <img
                      src="/images/ngp/teacher-mentor.jpg"
                      alt="Computer teacher guiding students in bright classroom"
                      className="w-full h-[230px] sm:h-[260px] object-cover object-top rounded-2xl"
                    />
                  </div>
                </div>
                <div className="lg:col-span-7 space-y-4">
                  <div className="space-y-1">
                    <span className="text-xs font-extrabold uppercase tracking-wider text-[#1D4ED8] dark:text-[#60A5FA]">
                      45-Minute Period Flow
                    </span>
                    <h2 className="text-2xl sm:text-3xl font-black text-[#0F172A] dark:text-white tracking-tight">
                      How Every Class Runs
                    </h2>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                    {SESSION_TIMELINE.map((slot, sIdx) => (
                      <div
                        key={slot.time}
                        className="rounded-2xl bg-[#F8FAFC] dark:bg-[#111827] border border-[#E2E8F0] dark:border-[#1E293B] p-4 space-y-1"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-[11px] font-black px-2 py-0.5 rounded-lg bg-[#EFF6FF] dark:bg-[#1E3A8A]/40 text-[#1D4ED8] dark:text-[#93C5FD]">
                            {slot.time}
                          </span>
                          <span className="text-[11px] font-black text-[#94A3B8]">
                            0{sIdx + 1}
                          </span>
                        </div>
                        <h3 className="text-sm font-extrabold text-[#0F172A] dark:text-white">
                          {slot.phase}
                        </h3>
                        <p className="text-xs text-[#475569] dark:text-[#94A3B8] line-clamp-2">
                          {slot.detail}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Compact Visual Evaluation + Board Fit */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
                <div className="lg:col-span-6 rounded-3xl bg-[#F8FAFC] dark:bg-[#111827] border border-[#E2E8F0] dark:border-[#1E293B] p-6 space-y-4">
                  <div className="flex items-center justify-between gap-3">
                    <div className="flex items-center gap-2.5">
                      <div className="w-9 h-9 rounded-xl bg-[#0F766E] text-white flex items-center justify-center shrink-0">
                        <FileCheck2 className="w-4 h-4" />
                      </div>
                      <h3 className="text-lg font-black text-[#0F172A] dark:text-white">
                        How Students Earn Certificates
                      </h3>
                    </div>
                    <Link
                      href="/verify-certificate"
                      className="text-xs font-extrabold text-[#1D4ED8] dark:text-[#60A5FA] hover:underline shrink-0"
                    >
                      Verify QR ↗
                    </Link>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    {ASSESSMENT_WEIGHTS.map((w) => (
                      <div
                        key={w.title}
                        className="rounded-2xl bg-[#FFFFFF] dark:bg-[#0B1120] border border-[#E2E8F0] dark:border-[#1E293B] p-4 text-center space-y-1"
                      >
                        <div className="text-2xl font-black text-[#1D4ED8] dark:text-[#60A5FA]">
                          {w.pct}
                        </div>
                        <div className="text-xs font-extrabold text-[#0F172A] dark:text-white">
                          {w.title}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="lg:col-span-6 rounded-3xl bg-[#F8FAFC] dark:bg-[#111827] border border-[#E2E8F0] dark:border-[#1E293B] p-6 space-y-4">
                  <div className="flex items-center gap-2.5">
                    <div className="w-9 h-9 rounded-xl bg-[#1D4ED8] text-white flex items-center justify-center shrink-0">
                      <BookOpen className="w-4 h-4" />
                    </div>
                    <h3 className="text-lg font-black text-[#0F172A] dark:text-white">
                      School Board &amp; NEP 2020 Fit
                    </h3>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    {BOARD_ALIGNMENTS.map((b) => (
                      <div
                        key={b.board}
                        className="rounded-2xl bg-[#FFFFFF] dark:bg-[#0B1120] border border-[#E2E8F0] dark:border-[#1E293B] p-3.5 space-y-1"
                      >
                        <div className="text-xs font-extrabold text-[#1D4ED8] dark:text-[#60A5FA]">
                          {b.board}
                        </div>
                        <p className="text-[11px] text-[#475569] dark:text-[#94A3B8] line-clamp-3">
                          {b.detail}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* 4. AT-A-GLANCE COMPARISON TABLE + DELIVERY FORMATS */}
          <section className="container mx-auto px-4 sm:px-6 py-12 lg:py-16 space-y-12">
            {/* Comparison Table */}
            <div className="space-y-5">
              <div className="space-y-1.5">
                <span className="text-xs font-extrabold uppercase tracking-wider text-[#1D4ED8] dark:text-[#60A5FA]">
                  Side-by-Side Comparison
                </span>
                <h2 className="text-2xl sm:text-3xl font-black text-[#0F172A] dark:text-white tracking-tight">
                  Compare All Three Next Gen Tracks
                </h2>
              </div>

              <div className="overflow-x-auto rounded-3xl border border-[#E2E8F0] dark:border-[#1E293B] bg-[#FFFFFF] dark:bg-[#111827] shadow-sm">
                <table className="w-full text-left border-collapse min-w-[640px]">
                  <thead>
                    <tr className="border-b border-[#E2E8F0] dark:border-[#1E293B] bg-[#F8FAFC] dark:bg-[#0B1120] text-xs font-extrabold uppercase tracking-wider text-[#475569] dark:text-[#94A3B8]">
                      <th className="p-4">Track Feature</th>
                      <th className="p-4 text-[#1D4ED8] dark:text-[#60A5FA]">Class 5 – 7</th>
                      <th className="p-4 text-[#0F766E] dark:text-[#34D399]">Class 8 – 10</th>
                      <th className="p-4 text-[#1E3A8A] dark:text-[#93C5FD]">Class 11 – 12</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E2E8F0] dark:divide-[#1E293B] text-xs sm:text-sm">
                    <tr>
                      <td className="p-4 font-bold text-[#0F172A] dark:text-white">Track Name</td>
                      <td className="p-4">Foundation Explorers</td>
                      <td className="p-4">Applied Builders</td>
                      <td className="p-4">Senior Innovators</td>
                    </tr>
                    <tr>
                      <td className="p-4 font-bold text-[#0F172A] dark:text-white">Core Languages &amp; Tools</td>
                      <td className="p-4">Flowcharts, HTML/CSS, Python Basics</td>
                      <td className="p-4">Python 3, JavaScript, AI Literacy</td>
                      <td className="p-4">Python Data, SQL, APIs, Applied AI</td>
                    </tr>
                    <tr>
                      <td className="p-4 font-bold text-[#0F172A] dark:text-white">Weekly Commitment</td>
                      <td className="p-4">2 Hours / Week</td>
                      <td className="p-4">2.5–3 Hours / Week</td>
                      <td className="p-4">3 Hours / Week</td>
                    </tr>
                    <tr>
                      <td className="p-4 font-bold text-[#0F172A] dark:text-white">Capstone Outcome</td>
                      <td className="p-4">Cyber-Safety Site &amp; Math Helper</td>
                      <td className="p-4">Eco-Campus Club Portal</td>
                      <td className="p-4">AI Study App &amp; Tech Portfolio</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>

            {/* Delivery Formats */}
            <div className="space-y-6">
              <div className="space-y-1.5">
                <span className="text-xs font-extrabold uppercase tracking-wider text-[#1D4ED8] dark:text-[#60A5FA]">
                  Flexible Formats
                </span>
                <h2 className="text-2xl sm:text-3xl font-black text-[#0F172A] dark:text-white tracking-tight">
                  How Schools &amp; Students Attend Next Gen
                </h2>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {DELIVERY_FORMATS.map((fmt) => {
                  const Icon = fmt.icon;
                  return (
                    <div
                      key={fmt.title}
                      className="rounded-3xl bg-[#FFFFFF] dark:bg-[#111827] border border-[#E2E8F0] dark:border-[#1E293B] p-6 space-y-3 shadow-sm"
                    >
                      <div className="flex items-center justify-between">
                        <div className="w-11 h-11 rounded-2xl bg-[#1D4ED8] text-white flex items-center justify-center">
                          <Icon className="w-5 h-5" />
                        </div>
                        <span className="text-[11px] font-bold px-2.5 py-1 rounded-full bg-[#EFF6FF] dark:bg-[#1E3A8A]/40 text-[#1D4ED8] dark:text-[#93C5FD]">
                          {fmt.badge}
                        </span>
                      </div>
                      <h3 className="text-lg font-extrabold text-[#0F172A] dark:text-white">
                        {fmt.title}
                      </h3>
                      <p className="text-xs sm:text-sm text-[#475569] dark:text-[#94A3B8] leading-relaxed">
                        {fmt.desc}
                      </p>
                    </div>
                  );
                })}
              </div>
            </div>
          </section>

          {/* 5. CONNECTED WEBORY SKILLS COURSES */}
          <section className="container mx-auto px-4 sm:px-6 pb-14 lg:pb-20 space-y-8">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div className="space-y-1.5">
                <span className="text-xs font-extrabold uppercase tracking-wider text-[#1D4ED8] dark:text-[#60A5FA]">
                  Connected Live Catalog
                </span>
                <h2 className="text-2xl sm:text-3xl font-black text-[#0F172A] dark:text-white tracking-tight">
                  Live Courses on Webory Skills
                </h2>
              </div>
              <Link
                href="/courses"
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#1D4ED8] hover:bg-[#1E40AF] text-white text-xs sm:text-sm font-bold transition-colors"
              >
                Explore All Courses <ArrowUpRight className="w-4 h-4" />
              </Link>
            </div>

            {liveCourses.length > 0 ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                {liveCourses.map((course) => (
                  <Link
                    key={course._id}
                    href={`/courses/${course._id}`}
                    className="group rounded-2xl bg-[#FFFFFF] dark:bg-[#111827] border border-[#E2E8F0] dark:border-[#1E293B] p-5 flex flex-col justify-between gap-4 hover:border-[#2563EB] transition-colors shadow-sm"
                  >
                    <div className="space-y-2">
                      <span className="inline-block text-[10px] font-extrabold uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-[#EFF6FF] dark:bg-[#1E3A8A]/40 text-[#1D4ED8] dark:text-[#93C5FD]">
                        {course.level || "Beginner Friendly"}
                      </span>
                      <h3 className="text-base font-extrabold text-[#0F172A] dark:text-white group-hover:text-[#1D4ED8] dark:group-hover:text-[#60A5FA] line-clamp-1">
                        {course.title}
                      </h3>
                      <p className="text-xs sm:text-sm text-[#475569] dark:text-[#94A3B8] line-clamp-2">
                        {course.description}
                      </p>
                    </div>
                    <span className="inline-flex items-center gap-1 text-xs font-extrabold text-[#1D4ED8] dark:text-[#60A5FA]">
                      View Course Details <ArrowUpRight className="w-3.5 h-3.5" />
                    </span>
                  </Link>
                ))}
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {[
                  { icon: Terminal, title: "DevLab Browser IDE", href: "/playground" },
                  { icon: Layers, title: "LogicRoom Visuals", href: "/viz" },
                  { icon: Cpu, title: "AI Study Buddy", href: "/ai-weboryskills" },
                  { icon: Globe, title: "Live Next Gen Sandbox", href: "/nextgen-school-technology#try-lab" },
                ].map((tool) => {
                  const Icon = tool.icon;
                  return (
                    <Link
                      key={tool.title}
                      href={tool.href}
                      className="rounded-2xl bg-[#FFFFFF] dark:bg-[#111827] border border-[#E2E8F0] dark:border-[#1E293B] p-5 flex items-center gap-3 hover:border-[#2563EB] transition-colors"
                    >
                      <Icon className="w-5 h-5 text-[#1D4ED8] dark:text-[#60A5FA]" />
                      <span className="text-sm font-bold text-[#0F172A] dark:text-white">
                        {tool.title}
                      </span>
                    </Link>
                  );
                })}
              </div>
            )}

            {/* CTA Strip */}
            <div className="rounded-3xl bg-gradient-to-r from-[#1E3A8A] to-[#0F766E] text-white p-6 sm:p-10 flex flex-col md:flex-row items-center justify-between gap-6">
              <div className="space-y-2 text-center md:text-left">
                <div className="inline-flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-[#BFDBFE]">
                  <Code2 className="w-4 h-4" /> Ready to Start?
                </div>
                <h3 className="text-xl sm:text-3xl font-black tracking-tight">
                  Bring This Curriculum to Your Students
                </h3>
                <p className="text-xs sm:text-sm text-white/85 max-w-xl">
                  Request a school syllabus walkthrough or enroll students into our guided Webory Skills Next Gen batches.
                </p>
              </div>
              <div className="flex flex-wrap items-center justify-center gap-3 shrink-0">
                <Link
                  href="/nextgen-school-technology#join-ngp"
                  className="px-5 py-3 rounded-xl bg-white text-[#1E3A8A] font-extrabold text-sm hover:bg-[#F1F5F9] transition-colors"
                >
                  Book School Demo
                </Link>
                <Link
                  href="/nextgen-school-technology/signup"
                  className="px-5 py-3 rounded-xl border border-white/30 bg-white/10 hover:bg-white/20 text-white font-bold text-sm transition-colors"
                >
                  Student Sign Up
                </Link>
              </div>
            </div>
          </section>
        </main>

        <NgpFooter variant="blue" />
      </div>
    </div>
  );
}
