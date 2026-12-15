"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { NgpLogo } from "@/components/schools/NgpLogo";
import { Sun, Moon, ArrowLeft, CheckCircle2 } from "lucide-react";

interface SchoolAuthShellProps {
  mode: "login" | "signup";
  children: React.ReactNode;
}

export function SchoolAuthShell({ mode, children }: SchoolAuthShellProps) {
  const [isDark, setIsDark] = useState(false);
  const [mounted, setMounted] = useState(false);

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

  return (
    <div className={isDark ? "dark" : ""}>
      <div className="min-h-screen flex flex-col bg-[#F3F6F4] dark:bg-[#081410] text-[#253B35] dark:text-[#EEF3F0] transition-colors duration-300">
        {/* Top Bar */}
        <header className="border-b border-[#DCE5E0] dark:border-[#1B332A] bg-[#FFFFFF]/95 dark:bg-[#081410]/95 backdrop-blur-md">
          <div className="container mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-3">
            <Link
              href="/nextgen-school-technology"
              className="inline-flex items-center gap-2 text-xs sm:text-sm font-bold text-[#253B35] dark:text-[#E2ECE7] hover:text-[#145C43] transition-colors"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Back to Home</span>
            </Link>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={toggleTheme}
                aria-label="Toggle Light and Dark Mode"
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-[#DCE5E0] dark:border-[#1E3B31] bg-[#F3F6F4] dark:bg-[#0F211B] text-xs font-bold text-[#253B35] dark:text-[#E2ECE7] hover:border-[#145C43] transition-colors"
              >
                {mounted && isDark ? (
                  <>
                    <Sun className="w-3.5 h-3.5 text-amber-400" />
                    <span>Light</span>
                  </>
                ) : (
                  <>
                    <Moon className="w-3.5 h-3.5 text-[#145C43]" />
                    <span>Dark</span>
                  </>
                )}
              </button>
              <Link
                href={mode === "login" ? "/nextgen-school-technology/signup" : "/nextgen-school-technology/login"}
                className="px-3.5 py-1.5 rounded-xl bg-[#145C43] hover:bg-[#0F4633] text-white text-xs font-bold transition-colors"
              >
                {mode === "login" ? "Create Account" : "Student Login"}
              </Link>
            </div>
          </div>
        </header>

        {/* Main 2-Column Responsive Auth Area */}
        <main className="flex-1 container mx-auto px-4 sm:px-6 py-8 lg:py-12 flex items-center justify-center">
          <div className="w-full max-w-5xl grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
            {/* Left Info & Branding Panel */}
            <div className="lg:col-span-5 rounded-3xl bg-[#145C43] text-white p-6 sm:p-8 flex flex-col justify-between gap-6 shadow-md">
              <div className="space-y-4">
                <NgpLogo variant="light" />

                <div className="space-y-2 pt-1">
                  <p className="text-[11px] font-black uppercase tracking-[0.16em] text-[#FDE68A]">
                    LEARN • CREATE • INNOVATE
                  </p>
                  <h2 className="text-2xl sm:text-3xl font-black leading-tight">
                    Learn Smart. Think Big. Build the Future.
                  </h2>
                </div>

                <div className="rounded-2xl overflow-hidden border border-white/15">
                  <img
                    src="/images/ngp/hero-students.jpg"
                    alt="School students learning with Webory Skills Kenza School of Future Skills"
                    className="w-full h-44 object-cover object-top"
                  />
                </div>
              </div>

              <div className="space-y-2.5 text-xs sm:text-sm text-white/90">
                {[
                  "Single Webory Skills account for Dashboard, Labs & Certificates",
                  "Access Python & Web DevLab IDE directly from your browser",
                  "Track Class 5–12 courses, quizzes, and XP rewards",
                ].map((point) => (
                  <div key={point} className="flex items-start gap-2.5">
                    <CheckCircle2 className="w-4 h-4 text-[#A7F3D0] shrink-0 mt-0.5" />
                    <span>{point}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Right Form Card */}
            <div className="lg:col-span-7 rounded-3xl border border-[#DCE5E0] dark:border-[#1E3B31] bg-[#FFFFFF] dark:bg-[#0D1E18] p-6 sm:p-8 lg:p-10 shadow-sm flex flex-col justify-center">
              {children}
            </div>
          </div>
        </main>

        {/* Minimal Standalone Footer */}
        <footer className="border-t border-[#DCE5E0] dark:border-[#1B332A] bg-[#FFFFFF] dark:bg-[#081410] py-4 px-4 text-center text-xs text-[#4E635D] dark:text-[#A9C2B8]">
          © {new Date().getFullYear()} Webory Skills —{" "}
          <strong className="text-[#253B35] dark:text-white">
            KENZA SCHOOL OF FUTURE SKILLS
          </strong>{" "}
          • Connected to Webory Unified Student Portal
        </footer>
      </div>
    </div>
  );
}
