"use client";

import { useState } from "react";
import Link from "next/link";
import { NgpLogo } from "@/components/schools/NgpLogo";
import { toast } from "sonner";
import {
  Linkedin,
  Instagram,
  Youtube,
  PhoneCall,
  Loader2,
  Mail,
  Clock,
  ShieldCheck,
  GraduationCap,
  ArrowRight,
  School,
} from "lucide-react";

interface NgpFooterProps {
  variant?: "forest" | "blue";
}

type CallbackRole = "School / Principal" | "Parent" | "Student";

export function NgpFooter({ variant = "forest" }: NgpFooterProps) {
  const [callbackRole, setCallbackRole] = useState<CallbackRole>("School / Principal");
  const [leadName, setLeadName] = useState("");
  const [leadPhone, setLeadPhone] = useState("");
  const [leadSubmitting, setLeadSubmitting] = useState(false);

  const isBlue = variant === "blue";

  const accentText = isBlue
    ? "text-[#1D4ED8] dark:text-[#60A5FA]"
    : "text-[#145C43] dark:text-[#8CD4B8]";
  const hoverText = isBlue
    ? "hover:text-[#1D4ED8] dark:hover:text-white"
    : "hover:text-[#145C43] dark:hover:text-white";
  const btnBg = isBlue
    ? "bg-[#1D4ED8] hover:bg-[#1E40AF]"
    : "bg-[#145C43] hover:bg-[#0F4633]";
  const dotColor = isBlue ? "bg-[#1D4ED8]" : "bg-[#145C43]";
  const socialHover = isBlue
    ? "hover:bg-[#1D4ED8] hover:text-white"
    : "hover:bg-[#145C43] hover:text-white";
  const bannerGradient = isBlue
    ? "from-[#1E3A8A] via-[#1D4ED8] to-[#0F172A] border-b-[#F59E0B]"
    : "from-[#145C43] via-[#106B4C] to-[#0D4A36] border-b-[#F59E0B]";

  const handleQuickLead = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!leadName.trim() || !leadPhone.trim()) {
      toast.error("Please enter your Name and Phone number.");
      return;
    }
    setLeadSubmitting(true);
    try {
      const res = await fetch("/api/leads", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: `${leadName.trim()} (${callbackRole})`,
          phone: leadPhone.trim(),
          pageUrl: `/kenza (Footer Callback - ${callbackRole})`,
        }),
      });
      if (!res.ok) throw new Error("Could not submit callback request");
      setLeadName("");
      setLeadPhone("");
      toast.success("Callback requested! Our Kenza coordinator will call you shortly.");
    } catch {
      toast.error("Could not send callback right now. Please use the enquiry form.");
    } finally {
      setLeadSubmitting(false);
    }
  };

  return (
    <footer
      className={`border-t pt-8 sm:pt-10 pb-8 sm:pb-10 overflow-x-clip ${
        isBlue
          ? "border-[#E2E8F0] dark:border-[#1E293B] bg-[#F1F5F9] dark:bg-[#0B1120]"
          : "border-[#DCE5E0] dark:border-[#1B332A] bg-[#F3F6F4] dark:bg-[#0A1712]"
      }`}
    >
      <div className="container mx-auto px-4 sm:px-6 space-y-6 sm:space-y-8">
        {/* Top School CTA Strip */}
        <div
          className={`rounded-2xl sm:rounded-3xl bg-gradient-to-r ${bannerGradient} border-b-4 text-white p-5 sm:px-8 sm:py-7 shadow-sm flex flex-col lg:flex-row lg:items-center justify-between gap-5`}
        >
          <div className="flex items-start gap-3.5 sm:gap-4 min-w-0">
            <NgpLogo compact variant="light" className="hidden sm:flex mt-1 shrink-0" />
            <div className="space-y-1.5 min-w-0">
              <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-white/15 text-[#FDE68A] text-[10px] font-extrabold uppercase tracking-wider">
                <School className="w-3.5 h-3.5 shrink-0" /> 7-Day Campus Setup
              </div>
              <h3 className="text-base sm:text-xl lg:text-2xl font-black tracking-tight leading-snug">
                Bring KENZA SCHOOL OF FUTURE SKILLS to Your School
              </h3>
              <p className="text-xs sm:text-sm text-white/85 leading-relaxed">
                NEP 2020 aligned Coding, Python &amp; Safe AI for CBSE, ICSE &amp; State Board Classes 5–12.
              </p>
            </div>
          </div>
          <div className="grid grid-cols-1 min-[420px]:grid-cols-2 sm:flex sm:flex-wrap items-center gap-2.5 sm:gap-3 w-full lg:w-auto shrink-0">
            <Link
              href="/kenza/for-school#school-enquiry"
              className="inline-flex items-center justify-center gap-1.5 px-5 py-2.5 rounded-xl bg-[#FFFFFF] text-[#145C43] hover:bg-[#ECFDF5] text-xs sm:text-sm font-extrabold shadow-sm transition-colors whitespace-nowrap"
            >
              Book Campus Demo <ArrowRight className="w-4 h-4 shrink-0" />
            </Link>
            <Link
              href="/kenza/program"
              className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 border border-white/20 text-white text-xs sm:text-sm font-bold transition-colors whitespace-nowrap"
            >
              View Curriculum
            </Link>
          </div>
        </div>

        {/* Main Footer Grid: Stacked on mobile, 2-col brand+form on tablet, split left+2x2 on laptop, left+4-col on xl */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-7">
          {/* Brand + Initiative + Callback Form */}
          <div className="lg:col-span-5 xl:col-span-4 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-1 gap-5 lg:gap-4 items-start">
            <div className="space-y-4 min-w-0">
              <div className="flex flex-col gap-2.5 min-w-0">
                <Link href="/kenza" className="inline-block max-w-full w-fit">
                  <NgpLogo layout="horizontal" />
                </Link>

                <div
                  className={`inline-flex flex-wrap items-center gap-2 sm:gap-3 px-3 sm:px-3.5 py-2 sm:py-2.5 rounded-2xl border shadow-sm max-w-full w-fit ${
                    isBlue
                      ? "bg-gradient-to-r from-[#FFFFFF] via-[#F8FAFC] to-[#EFF6FF] dark:from-[#0F172A] dark:via-[#131F38] dark:to-[#172554]/60 border-[#CBD5E1] dark:border-[#1E3A8A]/60"
                      : "bg-gradient-to-r from-[#FFFFFF] via-[#F8FBF9] to-[#ECFDF5] dark:from-[#0D1E18] dark:via-[#0F241D] dark:to-[#112A22] border-[#CFE0D8] dark:border-[#23473A]"
                  }`}
                >
                  <div className="flex items-center gap-2 shrink-0">
                    <span className="w-2 h-2 rounded-full bg-[#F59E0B] ring-4 ring-[#F59E0B]/20 shrink-0" />
                    <span className="text-[10px] font-extrabold uppercase tracking-[0.12em] text-[#4E635D] dark:text-[#A9C2B8]">
                      An Initiative by
                    </span>
                  </div>
                  <span className="hidden min-[400px]:inline-block h-4 w-px bg-[#DCE5E0] dark:bg-[#23473A]" aria-hidden="true" />
                  <span className="font-black text-sm tracking-tight text-[#253B35] dark:text-white pt-1 shrink-0">
                    WEBORY{" "}
                    <span className={isBlue ? "text-[#1D4ED8] dark:text-[#60A5FA]" : "text-[#145C43] dark:text-[#6EE7B7]"}>
                      <span className="relative inline-block">
                        <span className="absolute -top-1.5 left-1/2 -translate-x-1/2 w-1.5 h-1.5 rounded-full bg-[#FF9933]" />
                        S
                      </span>
                      <span className="relative inline-block">
                        <span className="absolute -top-1.5 left-1/2 -translate-x-1/2 w-1.5 h-1.5 rounded-full bg-[#FFFFFF] border border-[#CBD5E1]" />
                        K
                      </span>
                      <span className="relative inline-block">
                        <span className="absolute -top-1.5 left-1/2 -translate-x-1/2 w-1.5 h-1.5 rounded-full bg-[#138808]" />
                        I
                      </span>
                      LLS
                    </span>
                  </span>
                </div>
              </div>

              <p className="text-xs sm:text-sm text-[#4E635D] dark:text-[#B5CCC3] leading-relaxed">
                Practical school technology labs built for Class 5–12 learners with zero heavy setup.{" "}
                <span className={`font-extrabold tracking-wide ${accentText}`}>
                  LEARN • CREATE • INNOVATE.
                </span>
              </p>

              {/* Quick Trust Pills */}
              <div className="flex flex-wrap gap-1.5">
                {["Class 5–12", "NEP 2020 Ready", "CBSE • ICSE • State", "100% Ad-Free"].map((badge) => (
                  <span
                    key={badge}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#FFFFFF] dark:bg-[#0D1E18] border border-[#DCE5E0] dark:border-[#1E3B31] text-[10px] font-extrabold text-[#253B35] dark:text-[#D1FAE5]"
                  >
                    <ShieldCheck className="w-3 h-3 text-[#10B981] shrink-0" />
                    {badge}
                  </span>
                ))}
              </div>
            </div>

            {/* Role-Based Quick Callback Request */}
            <form
              onSubmit={handleQuickLead}
              className="p-4 sm:p-5 rounded-2xl bg-[#FFFFFF] dark:bg-[#0D1E18] border border-[#DCE5E0] dark:border-[#1E3B31] space-y-2.5 w-full min-w-0"
            >
              <div
                className={`text-[11px] font-extrabold uppercase tracking-wider flex items-center gap-1.5 ${accentText}`}
              >
                <PhoneCall className="w-3.5 h-3.5 shrink-0" />
                <span>Request School / Parent Callback</span>
              </div>

              <div className="grid grid-cols-3 gap-1.5">
                {(["School / Principal", "Parent", "Student"] as CallbackRole[]).map((roleOption) => (
                  <button
                    key={roleOption}
                    type="button"
                    onClick={() => setCallbackRole(roleOption)}
                    className={`py-1.5 px-1 rounded-lg text-[10px] sm:text-[11px] font-extrabold border transition-colors truncate ${
                      callbackRole === roleOption
                        ? "bg-[#145C43] border-[#145C43] text-white"
                        : "bg-[#F3F6F4] dark:bg-[#0A1712] border-[#DCE5E0] dark:border-[#1E3B31] text-[#4E635D] dark:text-[#A9C2B8]"
                    }`}
                  >
                    {roleOption === "School / Principal" ? "School" : roleOption}
                  </button>
                ))}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                <input
                  type="text"
                  value={leadName}
                  onChange={(e) => setLeadName(e.target.value)}
                  placeholder="Your Name"
                  className="w-full min-w-0 px-3 py-2.5 sm:py-2 rounded-xl border border-[#DCE5E0] dark:border-[#1E3B31] bg-[#F3F6F4] dark:bg-[#0A1712] text-sm sm:text-xs text-[#253B35] dark:text-white placeholder:text-[#7D918B] focus:outline-none focus:ring-2 focus:ring-[#145C43]"
                />
                <input
                  type="tel"
                  value={leadPhone}
                  onChange={(e) => setLeadPhone(e.target.value)}
                  placeholder="Phone / WhatsApp"
                  className="w-full min-w-0 px-3 py-2.5 sm:py-2 rounded-xl border border-[#DCE5E0] dark:border-[#1E3B31] bg-[#F3F6F4] dark:bg-[#0A1712] text-sm sm:text-xs text-[#253B35] dark:text-white placeholder:text-[#7D918B] focus:outline-none focus:ring-2 focus:ring-[#145C43]"
                />
              </div>
              <button
                type="submit"
                disabled={leadSubmitting}
                className={`w-full py-2.5 rounded-xl ${btnBg} disabled:opacity-60 text-white text-xs font-bold inline-flex items-center justify-center gap-1.5 transition-colors`}
              >
                {leadSubmitting ? (
                  <>
                    <Loader2 className="w-3.5 h-3.5 animate-spin" /> Sending Request...
                  </>
                ) : (
                  `Request ${callbackRole === "School / Principal" ? "School" : callbackRole} Callback`
                )}
              </button>
            </form>
          </div>

          {/* 4 Individual School Link Cards (1-col mobile, 2x2 tablet/laptop, 4-col wide desktop) */}
          <div className="lg:col-span-7 xl:col-span-8 grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
            {/* Column 1: Kenza Program */}
            <div className="p-4 sm:p-5 rounded-2xl bg-[#FFFFFF] dark:bg-[#0D1E18] border border-[#DCE5E0] dark:border-[#1E3B31] flex flex-col justify-between">
              <div>
                <h4 className="text-sm font-extrabold text-[#253B35] dark:text-white mb-4 flex items-center gap-2">
                  <span className={`w-1.5 h-1.5 rounded-full ${dotColor}`} />
                  Program Pages
                </h4>
                <ul className="space-y-2.5 text-xs sm:text-sm text-[#4E635D] dark:text-[#A9C2B8]">
                  <li>
                    <Link href="/kenza" className={`${hoverText} transition-colors`}>
                      Program Home
                    </Link>
                  </li>
                  <li>
                    <Link href="/kenza/about" className={`${hoverText} transition-colors`}>
                      About Initiative
                    </Link>
                  </li>
                  <li>
                    <Link href="/kenza/program" className={`${hoverText} transition-colors`}>
                      Full Curriculum
                    </Link>
                  </li>
                  <li>
                    <Link href="/kenza/benefits" className={`${hoverText} transition-colors`}>
                      Student Benefits
                    </Link>
                  </li>
                  <li>
                    <Link href="/kenza/student-hub" className={`${hoverText} transition-colors`}>
                      Student Practice Hub
                    </Link>
                  </li>
                  <li>
                    <Link href="/kenza/student-hub?tab=practicals" className={`${hoverText} transition-colors`}>
                      Board Practicals
                    </Link>
                  </li>
                  <li>
                    <Link href="/kenza/student-hub?tab=cheatsheets" className={`${hoverText} transition-colors`}>
                      Revision Cheat Sheets
                    </Link>
                  </li>
                </ul>
              </div>
              <div className="mt-4 pt-3 border-t border-[#E3ECE7] dark:border-[#1E3B31] text-[11px] font-bold text-[#059669] dark:text-[#6EE7B7]">
                Structured Class 5–12 Flow
              </div>
            </div>

            {/* Column 2: Grade Pathways */}
            <div className="p-4 sm:p-5 rounded-2xl bg-[#FFFFFF] dark:bg-[#0D1E18] border border-[#DCE5E0] dark:border-[#1E3B31] flex flex-col justify-between">
              <div>
                <h4 className="text-sm font-extrabold text-[#253B35] dark:text-white mb-4 flex items-center gap-2">
                  <span className={`w-1.5 h-1.5 rounded-full ${dotColor}`} />
                  Grade Tracks
                </h4>
                <ul className="space-y-2.5 text-xs sm:text-sm text-[#4E635D] dark:text-[#A9C2B8]">
                  <li>
                    <Link
                      href="/kenza/program?grade=5-7"
                      className={`${hoverText} transition-colors flex items-center justify-between gap-1`}
                    >
                      <span>Class 5–7 Track</span>
                      <span className="text-[10px] font-extrabold px-1.5 py-0.5 rounded bg-[#D1FAE5] text-[#065F46]">
                        Start
                      </span>
                    </Link>
                  </li>
                  <li>
                    <Link
                      href="/kenza/program?grade=8-10"
                      className={`${hoverText} transition-colors`}
                    >
                      Class 8–10 Builders
                    </Link>
                  </li>
                  <li>
                    <Link
                      href="/kenza/program?grade=11-12"
                      className={`${hoverText} transition-colors`}
                    >
                      Class 11–12 Innovators
                    </Link>
                  </li>
                  <li>
                    <Link href="/kenza#tracks" className={`${hoverText} transition-colors`}>
                      Interactive Explorer
                    </Link>
                  </li>
                  <li>
                    <Link href="/verify-certificate" className={`${hoverText} transition-colors`}>
                      Verify QR Certificate
                    </Link>
                  </li>
                </ul>
              </div>
              <div className="mt-4 pt-3 border-t border-[#E3ECE7] dark:border-[#1E3B31] text-[11px] font-bold text-[#D97706] dark:text-[#FCD34D] flex items-center gap-1">
                <GraduationCap className="w-3.5 h-3.5" /> Board Exam Ready
              </div>
            </div>

            {/* Column 3: Schools & Student Access */}
            <div className="p-4 sm:p-5 rounded-2xl bg-[#FFFFFF] dark:bg-[#0D1E18] border border-[#DCE5E0] dark:border-[#1E3B31] flex flex-col justify-between">
              <div>
                <h4 className="text-sm font-extrabold text-[#253B35] dark:text-white mb-4 flex items-center gap-2">
                  <span className={`w-1.5 h-1.5 rounded-full ${dotColor}`} />
                  Schools &amp; Students
                </h4>
                <ul className="space-y-2.5 text-xs sm:text-sm text-[#4E635D] dark:text-[#A9C2B8]">
                  <li>
                    <Link href="/kenza/for-school" className={`${hoverText} transition-colors`}>
                      Partner Your School
                    </Link>
                  </li>
                  <li>
                    <Link
                      href="/kenza/for-school#models"
                      className={`${hoverText} transition-colors`}
                    >
                      Partnership Models
                    </Link>
                  </li>
                  <li>
                    <Link href="/kenza/login" className={`${hoverText} transition-colors`}>
                      Student Login
                    </Link>
                  </li>
                  <li>
                    <Link href="/kenza/signup" className={`${hoverText} transition-colors`}>
                      Student Sign Up
                    </Link>
                  </li>
                  <li>
                    <Link href="/kenza/faq" className={`${hoverText} transition-colors`}>
                      School &amp; Parent FAQs
                    </Link>
                  </li>
                </ul>
              </div>
              <div className="mt-4 pt-3 border-t border-[#E3ECE7] dark:border-[#1E3B31] text-[11px] font-bold text-[#0284C7] dark:text-[#7DD3FC]">
                Zero-Install Cloud Labs
              </div>
            </div>

            {/* Column 4: Dedicated School Helpdesk & Connect */}
            <div className="p-4 sm:p-5 rounded-2xl bg-[#FFFFFF] dark:bg-[#0D1E18] border border-[#DCE5E0] dark:border-[#1E3B31] flex flex-col justify-between gap-4">
              <div className="space-y-3">
                <h4 className="text-sm font-extrabold text-[#253B35] dark:text-white flex items-center gap-2">
                  <span className={`w-1.5 h-1.5 rounded-full ${dotColor}`} />
                  School Helpdesk
                </h4>

                <div className="space-y-2 text-[11px] text-[#4E635D] dark:text-[#A9C2B8]">
                  <p className="flex items-start gap-2">
                    <Mail className={`w-3.5 h-3.5 shrink-0 mt-0.5 ${accentText}`} />
                    <span className="min-w-0 flex-1 break-all">
                      <span className="block font-bold text-[#253B35] dark:text-white">Schools Desk</span>
                      <a href="mailto:info@weboryskills.in" className={hoverText}>
                        info@weboryskills.in
                      </a>
                    </span>
                  </p>
                  <p className="flex items-start gap-2">
                    <Mail className={`w-3.5 h-3.5 shrink-0 mt-0.5 ${accentText}`} />
                    <span className="min-w-0 flex-1 break-all">
                      <span className="block font-bold text-[#253B35] dark:text-white">Student Support</span>
                      <a href="mailto:support@weboryskills.in" className={hoverText}>
                        support@weboryskills.in
                      </a>
                    </span>
                  </p>
                  <p className="flex items-start gap-1.5">
                    <Clock className={`w-3.5 h-3.5 shrink-0 mt-0.5 ${accentText}`} />
                    <span>
                      <span className="block font-bold text-[#253B35] dark:text-white">Support Hours</span>
                      Mon–Sat • 9:30 AM – 6:30 PM
                    </span>
                  </p>
                </div>
              </div>

              <div className="pt-3 border-t border-[#E3ECE7] dark:border-[#1E3B31] space-y-2.5">
                <div className="text-[10px] font-extrabold uppercase tracking-wider text-[#4E635D] dark:text-[#A9C2B8]">
                  Follow Updates
                </div>
                <div className="flex flex-wrap gap-2">
                  <a
                    href="https://www.linkedin.com/in/webory-skills-01244b3a9"
                    target="_blank"
                    rel="noreferrer"
                    aria-label="Webory Skills LinkedIn"
                    className={`w-9 h-9 rounded-xl bg-[#F3F6F4] dark:bg-[#0A1712] border border-[#DCE5E0] dark:border-[#1E3B31] flex items-center justify-center text-[#253B35] dark:text-[#E2ECE7] ${socialHover} transition-colors`}
                  >
                    <Linkedin className="w-4 h-4" />
                  </a>
                  <a
                    href="https://www.instagram.com/weboryskills"
                    target="_blank"
                    rel="noreferrer"
                    aria-label="Webory Skills Instagram"
                    className={`w-9 h-9 rounded-xl bg-[#F3F6F4] dark:bg-[#0A1712] border border-[#DCE5E0] dark:border-[#1E3B31] flex items-center justify-center text-[#253B35] dark:text-[#E2ECE7] ${socialHover} transition-colors`}
                  >
                    <Instagram className="w-4 h-4" />
                  </a>
                  <a
                    href="https://www.youtube.com/@CodeWithWebory"
                    target="_blank"
                    rel="noreferrer"
                    aria-label="Webory Skills YouTube"
                    className={`w-9 h-9 rounded-xl bg-[#F3F6F4] dark:bg-[#0A1712] border border-[#DCE5E0] dark:border-[#1E3B31] flex items-center justify-center text-[#253B35] dark:text-[#E2ECE7] ${socialHover} transition-colors`}
                  >
                    <Youtube className="w-4 h-4" />
                  </a>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Individual School Legal Bar */}
        <div className="rounded-2xl bg-[#FFFFFF] dark:bg-[#0D1E18] border border-[#DCE5E0] dark:border-[#1E3B31] px-4 py-4 sm:px-5 flex flex-col lg:flex-row items-center justify-between gap-4 text-center lg:text-left">
          <p className="text-xs sm:text-sm text-[#4E635D] dark:text-[#A9C2B8] order-2 lg:order-1 leading-relaxed">
            © {new Date().getFullYear()}{" "}
            <span className="font-extrabold text-[#253B35] dark:text-white">
              KENZA SCHOOL OF FUTURE SKILLS
            </span>{" "}
            — Made in India.{" "}
            <span className={`font-extrabold ${accentText}`}>
              Made for Young Innovators.
            </span>
          </p>
          <div className="w-full lg:w-auto grid grid-cols-2 sm:flex sm:flex-wrap items-center justify-center gap-2 order-1 lg:order-2">
            {[
              { href: "/kenza/faq", label: "School FAQs" },
              { href: "/kenza/privacy", label: "Student Privacy" },
              { href: "/kenza/terms", label: "School Terms" },
              { href: "/kenza/for-school#school-enquiry", label: "Campus Enquiry" },
            ].map((legal) => (
              <Link
                key={legal.href}
                href={legal.href}
                className={`text-center px-3 py-2 sm:py-1.5 rounded-lg bg-[#F3F6F4] dark:bg-[#0A1712] border border-[#DCE5E0] dark:border-[#1E3B31] text-[11px] font-bold text-[#4E635D] dark:text-[#A9C2B8] ${hoverText} transition-colors whitespace-nowrap`}
              >
                {legal.label}
              </Link>
            ))}
          </div>
        </div>
      </div>
    </footer>
  );
}
