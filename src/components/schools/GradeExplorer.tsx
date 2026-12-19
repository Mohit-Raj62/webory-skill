"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import {
  Compass,
  Wrench,
  Rocket,
  CheckCircle2,
  Award,
  BookOpen,
  Sparkles,
  ArrowUpRight,
} from "lucide-react";

interface LiveCourse {
  _id: string;
  title: string;
  level?: string;
  description?: string;
}

type GradeKey = "5-7" | "8-10" | "11-12";

interface GradeTrack {
  id: GradeKey;
  label: string;
  badgeTitle: string;
  subtitle: string;
  tagline: string;
  icon: typeof Compass;
  skills: string[];
  projects: { title: string; desc: string; tag: string }[];
  outcome: string;
}

const GRADE_TRACKS: GradeTrack[] = [
  {
    id: "5-7",
    label: "Class 5 – 7",
    badgeTitle: "Foundation Explorers",
    subtitle: "Logical Thinking, Visual Coding & Web Basics",
    tagline:
      "Friendly step-by-step activities that build curiosity without overwhelming young learners.",
    icon: Compass,
    skills: [
      "Step-by-step Flowcharts & Algorithmic Thinking",
      "Creative HTML & CSS Webpage Cards",
      "Introductory Python Commands & Loops",
      "Digital Safety & Smart Technology Habits",
    ],
    projects: [
      {
        title: "Personal Hobby Webpage",
        desc: "Design a neat digital page showcasing favorite books and sports.",
        tag: "HTML + CSS",
      },
      {
        title: "Multiplication Practice Bot",
        desc: "Friendly Python script that quizzes students on math tables.",
        tag: "Python",
      },
      {
        title: "Cyber Safety Checklist",
        desc: "Interactive logic activity on strong passwords and safe browsing.",
        tag: "Logic",
      },
    ],
    outcome: "Foundation Explorer Certificate & Starter Skill Badge",
  },
  {
    id: "8-10",
    label: "Class 8 – 10",
    badgeTitle: "Applied Builders",
    subtitle: "Python Programming, AI Literacy & School Projects",
    tagline:
      "Connects CBSE / ICSE Computer & AI concepts directly to working real-world mini applications.",
    icon: Wrench,
    skills: [
      "Structured Python Programming (Lists, Functions, Loops)",
      "Interactive Web Pages with JavaScript Logic",
      "How AI & Machine Learning Work in Daily Life",
      "Problem Solving for Coding & Science Exhibitions",
    ],
    projects: [
      {
        title: "Science Formula Companion",
        desc: "Quick web utility for Physics & Chemistry revision.",
        tag: "JavaScript",
      },
      {
        title: "Classroom Marks Analyzer",
        desc: "Python program that calculates grades and study summaries.",
        tag: "Python",
      },
      {
        title: "School Eco-Club Portal",
        desc: "Multi-section website designed for school activities.",
        tag: "Web Design",
      },
    ],
    outcome: "Applied Builder Certificate & Verified Project Showcase",
  },
  {
    id: "11-12",
    label: "Class 11 – 12",
    badgeTitle: "Senior Innovators",
    subtitle: "Data Handling, Applied AI & Future Readiness",
    tagline:
      "Prepares senior secondary students for board practicals, college readiness, and tech competitions.",
    icon: Rocket,
    skills: [
      "Python Data Handling, File Systems & SQL Concepts",
      "Modern Web Interfaces & API Fundamentals",
      "Responsible AI Tools & Prompt Engineering",
      "Hackathon Prototyping & Stream Career Guidance",
    ],
    projects: [
      {
        title: "Chapter Revision Flashcards",
        desc: "Smart study companion tailored for board exam topics.",
        tag: "AI + Web",
      },
      {
        title: "Student Timetable Planner",
        desc: "Interactive schedule & productivity tracker.",
        tag: "App Logic",
      },
      {
        title: "Campus Innovation Prototype",
        desc: "Working demo built for inter-school tech showcases.",
        tag: "Innovation",
      },
    ],
    outcome: "Senior Innovator Certificate & Tech Portfolio Readiness",
  },
];

export function GradeExplorer() {
  const [selected, setSelected] = useState<GradeKey>("5-7");
  const [liveCourses, setLiveCourses] = useState<LiveCourse[]>([]);
  const active = GRADE_TRACKS.find((t) => t.id === selected) || GRADE_TRACKS[0];
  const ActiveIcon = active.icon;

  useEffect(() => {
    fetch("/api/courses?limit=3")
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (Array.isArray(data?.courses)) {
          setLiveCourses(data.courses.slice(0, 3));
        }
      })
      .catch(() => {});
  }, []);

  return (
    <div className="space-y-6">
      {/* Grade Selector Pills */}
      <div className="grid grid-cols-1 sm:flex sm:flex-wrap justify-center gap-2.5 sm:gap-3">
        {GRADE_TRACKS.map((track) => {
          const Icon = track.icon;
          const isActive = track.id === selected;
          return (
            <button
              key={track.id}
              type="button"
              onClick={() => setSelected(track.id)}
              className={`w-full sm:w-auto flex items-center gap-3 px-4 sm:px-5 py-3 sm:py-3.5 rounded-2xl border text-left transition-all duration-200 ${
                isActive
                  ? "border-[#145C43] bg-[#145C43] text-white shadow-md shadow-[#145C43]/15"
                  : "border-[#DCE5E0] dark:border-[#1E3B31] bg-[#FFFFFF] dark:bg-[#0D1E18] text-[#253B35] dark:text-[#E2ECE7] hover:border-[#145C43]"
              }`}
            >
              <div
                className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
                  isActive
                    ? "bg-white/15 text-white"
                    : "bg-[#F3F6F4] dark:bg-[#10261E] text-[#145C43] dark:text-[#8CD4B8]"
                }`}
              >
                <Icon className="w-5 h-5" />
              </div>
              <div>
                <div className="text-[11px] font-bold uppercase tracking-wider opacity-80">
                  {track.label}
                </div>
                <div className="text-sm sm:text-base font-extrabold leading-tight">
                  {track.badgeTitle}
                </div>
              </div>
            </button>
          );
        })}
      </div>

      {/* Active Track Detail Card */}
      <div className="rounded-3xl border border-[#DCE5E0] dark:border-[#1E3B31] bg-[#FFFFFF] dark:bg-[#0D1E18] p-6 sm:p-8 shadow-sm">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left: Track Info & Skills */}
          <div className="lg:col-span-5 space-y-5">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#F3F6F4] dark:bg-[#10261E] text-[#145C43] dark:text-[#8CD4B8] text-xs font-bold border border-[#DCE5E0] dark:border-[#1E3B31]">
              <ActiveIcon className="w-3.5 h-3.5" />
              {active.label} • {active.badgeTitle}
            </div>
            <div>
              <h3 className="text-2xl sm:text-3xl font-extrabold text-[#253B35] dark:text-white tracking-tight">
                {active.subtitle}
              </h3>
              <p className="mt-2 text-sm sm:text-base text-[#4E635D] dark:text-[#A9C2B8] leading-relaxed">
                {active.tagline}
              </p>
            </div>

            <div className="space-y-2.5">
              <div className="text-xs font-bold uppercase tracking-wider text-[#145C43] dark:text-[#8CD4B8] flex items-center gap-1.5">
                <BookOpen className="w-3.5 h-3.5" /> Core Skills Covered
              </div>
              <ul className="space-y-2">
                {active.skills.map((skill) => (
                  <li
                    key={skill}
                    className="flex items-start gap-2.5 text-sm font-medium text-[#253B35] dark:text-[#E2ECE7]"
                  >
                    <CheckCircle2 className="w-4 h-4 text-[#145C43] dark:text-[#8CD4B8] shrink-0 mt-0.5" />
                    <span>{skill}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="p-3.5 rounded-2xl bg-[#F3F6F4] dark:bg-[#0A1712] border border-[#DCE5E0] dark:border-[#1E3B31] flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-[#145C43]/10 dark:bg-[#145C43]/30 text-[#145C43] dark:text-[#8CD4B8] flex items-center justify-center shrink-0">
                <Award className="w-5 h-5" />
              </div>
              <div className="text-xs sm:text-sm font-bold text-[#253B35] dark:text-[#E2ECE7]">
                {active.outcome}
              </div>
            </div>
          </div>

          {/* Right: Hands-on Projects Grid */}
          <div className="lg:col-span-7 space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-[#4E635D] dark:text-[#A9C2B8] flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-[#145C43] dark:text-[#8CD4B8]" />
                Sample Student Projects
              </span>
              <span className="text-xs font-semibold text-[#145C43] dark:text-[#8CD4B8]">
                Activity-Based
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              {active.projects.map((proj, idx) => (
                <div
                  key={proj.title}
                  className="rounded-2xl border border-[#DCE5E0] dark:border-[#1E3B31] bg-[#F3F6F4] dark:bg-[#0A1712] p-4 flex flex-col justify-between hover:border-[#145C43] transition-colors"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2 mb-3">
                      <span className="text-xs font-extrabold text-[#145C43] dark:text-[#8CD4B8]">
                        0{idx + 1}
                      </span>
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-[#FFFFFF] dark:bg-[#10261E] text-[#253B35] dark:text-[#E2ECE7] border border-[#DCE5E0] dark:border-[#1E3B31]">
                        {proj.tag}
                      </span>
                    </div>
                    <h4 className="font-bold text-[#253B35] dark:text-white text-sm mb-1.5">
                      {proj.title}
                    </h4>
                    <p className="text-xs text-[#4E635D] dark:text-[#A9C2B8] leading-relaxed">
                      {proj.desc}
                    </p>
                  </div>
                </div>
              ))}
            </div>

            <div className="pt-2 flex flex-wrap items-center gap-3">
              <a
                href="#join-ngp"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#145C43] hover:bg-[#0F4633] text-white text-sm font-bold transition-colors"
              >
                Request Syllabus for {active.label} →
              </a>
              <Link
                href="/courses"
                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl border border-[#DCE5E0] dark:border-[#1E3B31] bg-[#FFFFFF] dark:bg-[#0D1E18] text-[#253B35] dark:text-[#E2ECE7] hover:border-[#145C43] text-sm font-bold transition-colors"
              >
                Browse Live Courses <ArrowUpRight className="w-4 h-4" />
              </Link>
            </div>
          </div>
        </div>

        {/* Live Webory Courses Strip */}
        {liveCourses.length > 0 && (
          <div className="mt-8 pt-6 border-t border-[#E3ECE7] dark:border-[#1E3B31]">
            <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
              <span className="text-xs font-extrabold uppercase tracking-wider text-[#145C43] dark:text-[#8CD4B8]">
                Active Webory Skills Courses for Students
              </span>
              <Link
                href="/courses"
                className="text-xs font-bold text-[#145C43] dark:text-[#8CD4B8] hover:underline inline-flex items-center gap-1"
              >
                View Full Catalog <ArrowUpRight className="w-3.5 h-3.5" />
              </Link>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {liveCourses.map((course) => (
                <Link
                  key={course._id}
                  href={`/courses/${course._id}`}
                  className="group rounded-2xl border border-[#DCE5E0] dark:border-[#1E3B31] bg-[#F3F6F4] dark:bg-[#0A1712] p-4 hover:border-[#145C43] transition-colors flex flex-col justify-between gap-2"
                >
                  <div>
                    <span className="inline-block text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-[#FFFFFF] dark:bg-[#10261E] text-[#145C43] dark:text-[#8CD4B8] border border-[#DCE5E0] dark:border-[#1E3B31] mb-2">
                      {course.level || "School & Beginner Friendly"}
                    </span>
                    <h4 className="font-bold text-sm text-[#253B35] dark:text-white group-hover:text-[#145C43] dark:group-hover:text-[#8CD4B8] line-clamp-1">
                      {course.title}
                    </h4>
                    <p className="text-xs text-[#4E635D] dark:text-[#A9C2B8] line-clamp-2 mt-1">
                      {course.description}
                    </p>
                  </div>
                  <span className="text-xs font-bold text-[#145C43] dark:text-[#8CD4B8] inline-flex items-center gap-1 pt-1">
                    Open Course <ArrowUpRight className="w-3.5 h-3.5" />
                  </span>
                </Link>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
