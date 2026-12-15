"use client";

import { useId } from "react";

interface NgpLogoProps {
  compact?: boolean;
  showSubtext?: boolean;
  variant?: "default" | "light";
  layout?: "header" | "horizontal" | "stacked" | "mono" | "icon";
  className?: string;
}

export function KenzaWordmark({
  className = "",
  mono = false,
}: {
  className?: string;
  mono?: boolean;
}) {
  const uid = useId().replace(/:/g, "");
  const gradTop = `kenza-e-top-${uid}`;
  const gradMid = `kenza-e-mid-${uid}`;
  const gradBot = `kenza-e-bot-${uid}`;

  return (
    <span className={`inline-flex items-baseline ${className}`.trim()}>
      <span className="sr-only">KENZA</span>
      <span aria-hidden="true" className="inline-block whitespace-nowrap">
        <span>K</span>
        <svg
          viewBox="0 0 28 28"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className="inline-block align-baseline h-[0.72em] w-[0.66em] mx-[0.055em]"
        >
          {!mono && (
            <defs>
              <linearGradient id={gradTop} x1="0" y1="0" x2="28" y2="0" gradientUnits="userSpaceOnUse">
                <stop offset="0%" stopColor="#FF7A18" />
                <stop offset="100%" stopColor="#EF4444" />
              </linearGradient>
              <linearGradient id={gradMid} x1="0" y1="0" x2="22" y2="0" gradientUnits="userSpaceOnUse">
                <stop offset="0%" stopColor="#2563EB" />
                <stop offset="100%" stopColor="#0EA5E9" />
              </linearGradient>
              <linearGradient id={gradBot} x1="0" y1="0" x2="28" y2="0" gradientUnits="userSpaceOnUse">
                <stop offset="0%" stopColor="#10B981" />
                <stop offset="100%" stopColor="#14B8A6" />
              </linearGradient>
            </defs>
          )}
          <rect
            x="0"
            y="0.5"
            width="28"
            height="5"
            rx="2.5"
            fill={mono ? "currentColor" : `url(#${gradTop})`}
          />
          <rect
            x="0"
            y="11.5"
            width="22"
            height="5"
            rx="2.5"
            fill={mono ? "currentColor" : `url(#${gradMid})`}
          />
          <rect
            x="0"
            y="22.5"
            width="28"
            height="5"
            rx="2.5"
            fill={mono ? "currentColor" : `url(#${gradBot})`}
          />
        </svg>
        <span>NZA</span>
      </span>
    </span>
  );
}

export function NgpLogo({
  compact = false,
  showSubtext = true,
  variant = "default",
  layout = "header",
  className = "",
}: NgpLogoProps) {
  const isLightOnDark = variant === "light";

  if (compact || layout === "icon") {
    return (
      <div
        className={`relative shrink-0 w-10 h-10 sm:w-11 sm:h-11 rounded-2xl p-1.5 flex items-center justify-center shadow-sm border ${
          isLightOnDark
            ? "bg-white border-white/30"
            : "bg-[#FFFFFF] dark:bg-[#0F172A] border-[#E2E8F0] dark:border-[#1E3B31]"
        } ${className}`.trim()}
      >
        <img
          src="/images/ngp/ngp-icon.png"
          alt="KENZA School of Future Skills"
          className="w-full h-full object-contain"
        />
      </div>
    );
  }

  const titleColor = isLightOnDark
    ? "text-white"
    : "text-[#0F172A] dark:text-white";
  const subtitleColor = isLightOnDark
    ? "text-[#FDE68A]"
    : "text-[#145C43] dark:text-[#6EE7B7]";
  const subColor = isLightOnDark
    ? "text-[#A7F3D0]"
    : "text-[#475569] dark:text-[#94A3B8]";

  if (layout === "stacked") {
    return (
      <div className={`inline-flex flex-col items-center text-center gap-2 ${className}`.trim()}>
        <div
          className={`w-14 h-14 rounded-2xl p-2 shadow-sm border flex items-center justify-center ${
            isLightOnDark
              ? "bg-white border-white/30"
              : "bg-[#FFFFFF] dark:bg-[#0F172A] border-[#E2E8F0] dark:border-[#1E3B31]"
          }`}
        >
          <img
            src="/images/ngp/ngp-icon.png"
            alt="KENZA School of Future Skills"
            className="w-full h-full object-contain"
          />
        </div>
        <div className="leading-none">
          <div className={`text-xl sm:text-2xl font-black tracking-[0.08em] ${titleColor}`}>
            <KenzaWordmark />
          </div>
          <div className={`mt-1 text-[11px] font-extrabold uppercase tracking-[0.14em] ${subtitleColor}`}>
            SCHOOL OF FUTURE SKILLS
          </div>
          {showSubtext && (
            <div className={`mt-1 text-[9px] font-bold uppercase tracking-wider ${subColor}`}>
              AN INVENTED BY WEBORY SKILLS
            </div>
          )}
        </div>
      </div>
    );
  }

  if (layout === "mono") {
    return (
      <div className={`inline-flex items-center gap-3 min-w-0 ${className}`.trim()}>
        <div
          className={`w-11 h-11 rounded-2xl p-1.5 border flex items-center justify-center ${
            isLightOnDark
              ? "bg-white/10 border-white/25"
              : "bg-[#0F172A]/5 dark:bg-white/10 border-[#0F172A]/15 dark:border-white/20"
          }`}
        >
          <img
            src="/images/ngp/ngp-icon.png"
            alt="KENZA School of Future Skills"
            className="w-full h-full object-contain grayscale contrast-125"
          />
        </div>
        <div className="leading-tight min-w-0">
          <div className={`text-lg font-black tracking-[0.06em] ${titleColor}`}>
            <KenzaWordmark mono />
          </div>
          <div className={`text-[10px] font-extrabold uppercase tracking-[0.13em] ${titleColor} opacity-80`}>
            SCHOOL OF FUTURE SKILLS
          </div>
        </div>
      </div>
    );
  }

  if (layout === "horizontal") {
    return (
      <div className={`inline-flex items-center gap-3 min-w-0 ${className}`.trim()}>
        <div
          className={`relative shrink-0 w-11 h-11 sm:w-12 sm:h-12 rounded-2xl p-1.5 shadow-sm border flex items-center justify-center ${
            isLightOnDark
              ? "bg-white border-white/30"
              : "bg-[#FFFFFF] dark:bg-[#0F172A] border-[#E2E8F0] dark:border-[#1E3B31]"
          }`}
        >
          <img
            src="/images/ngp/ngp-icon.png"
            alt="KENZA School of Future Skills"
            className="w-full h-full object-contain"
          />
        </div>
        <div className="leading-none min-w-0">
          <div className={`text-lg sm:text-xl font-black tracking-[0.06em] truncate ${titleColor}`}>
            <KenzaWordmark />
          </div>
          <div className={`mt-0.5 text-[10px] sm:text-[11px] font-extrabold uppercase tracking-[0.13em] truncate ${subtitleColor}`}>
            SCHOOL OF FUTURE SKILLS
          </div>
          {showSubtext && (
            <div className={`mt-1 text-[9px] font-bold uppercase tracking-wider truncate ${subColor}`}>
              AN INVENTED BY{" "}
              <span className={isLightOnDark ? "text-[#FDE68A] font-extrabold" : "text-[#145C43] dark:text-[#6EE7B7] font-extrabold"}>
                WEBORY SKILLS
              </span>
            </div>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className={`flex items-center gap-2.5 sm:gap-3 min-w-0 ${className}`.trim()}>
      <div
        className={`relative shrink-0 w-10 h-10 sm:w-11 sm:h-11 rounded-2xl p-1.5 shadow-sm border flex items-center justify-center ${
          isLightOnDark
            ? "bg-white border-white/30"
            : "bg-[#FFFFFF] dark:bg-[#0F172A] border-[#E2E8F0] dark:border-[#1E3B31]"
        }`}
      >
        <img
          src="/images/ngp/ngp-icon.png"
          alt="KENZA School of Future Skills Icon"
          className="w-full h-full object-contain"
        />
      </div>

      <div className="leading-none min-w-0">
        <div className={`text-xl sm:text-[22px] font-black tracking-[0.06em] leading-none truncate ${titleColor}`}>
          <KenzaWordmark />
        </div>
        <div className={`mt-1 text-[7px] sm:text-[7.5px] font-bold uppercase tracking-[0.11em] truncate ${subtitleColor}`}>
           • SCHOOL OF FUTURE SKILLS
        </div>
      </div>
    </div>
  );
}
