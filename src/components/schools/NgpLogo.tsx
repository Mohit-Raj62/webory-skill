"use client";

interface NgpLogoProps {
  compact?: boolean;
  showSubtext?: boolean;
  variant?: "default" | "light";
  layout?: "header" | "horizontal" | "stacked" | "mono" | "icon";
  className?: string;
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
          alt="Next Gen School Technology"
          className="w-full h-full object-contain"
        />
      </div>
    );
  }

  if (layout === "horizontal") {
    return (
      <div className={`inline-flex items-center min-w-0 ${className}`.trim()}>
        {isLightOnDark ? (
          <img
            src="/images/ngp/ngp-logo-horizontal-dark.png"
            alt="Next Gen School Technology"
            className="h-12 sm:h-14 w-auto object-contain"
          />
        ) : (
          <>
            <img
              src="/images/ngp/ngp-logo-horizontal-light.png"
              alt="Next Gen School Technology"
              className="h-12 sm:h-14 w-auto object-contain dark:hidden"
            />
            <img
              src="/images/ngp/ngp-logo-horizontal-dark.png"
              alt="Next Gen School Technology"
              className="h-12 sm:h-14 w-auto object-contain hidden dark:block"
            />
          </>
        )}
      </div>
    );
  }

  if (layout === "stacked") {
    return (
      <div className={`inline-flex items-center justify-center ${className}`.trim()}>
        {isLightOnDark ? (
          <img
            src="/images/ngp/ngp-logo-stacked-dark.png"
            alt="Next Gen School Technology"
            className="h-24 sm:h-28 w-auto object-contain"
          />
        ) : (
          <>
            <img
              src="/images/ngp/ngp-logo-stacked-light.png"
              alt="Next Gen School Technology"
              className="h-24 sm:h-28 w-auto object-contain dark:hidden"
            />
            <img
              src="/images/ngp/ngp-logo-stacked-dark.png"
              alt="Next Gen School Technology"
              className="h-24 sm:h-28 w-auto object-contain hidden dark:block"
            />
          </>
        )}
      </div>
    );
  }

  if (layout === "mono") {
    return (
      <div className={`inline-flex items-center justify-center ${className}`.trim()}>
        {isLightOnDark ? (
          <img
            src="/images/ngp/ngp-logo-mono-white.png"
            alt="Next Gen School Technology"
            className="h-20 sm:h-24 w-auto object-contain"
          />
        ) : (
          <>
            <img
              src="/images/ngp/ngp-logo-mono-black.png"
              alt="Next Gen School Technology"
              className="h-20 sm:h-24 w-auto object-contain dark:hidden"
            />
            <img
              src="/images/ngp/ngp-logo-mono-white.png"
              alt="Next Gen School Technology"
              className="h-20 sm:h-24 w-auto object-contain hidden dark:block"
            />
          </>
        )}
      </div>
    );
  }

  const titleColor = isLightOnDark
    ? "text-white"
    : "text-[#0F172A] dark:text-white";
  const subColor = isLightOnDark
    ? "text-[#A7F3D0]"
    : "text-[#475569] dark:text-[#8CD4B8]";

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
          alt="Next Gen School Technology Icon"
          className="w-full h-full object-contain"
        />
      </div>

      <div className="leading-tight min-w-0">
        <div className={`text-sm sm:text-base font-black tracking-tight truncate ${titleColor}`}>
          NEXT GEN SCHOOL TECHNOLOGY
        </div>
        {showSubtext && (
          <div className={`text-[9px] sm:text-[10px] font-bold uppercase tracking-wider truncate ${subColor}`}>
            A SCHOOL TECHNOLOGY INITIATIVE BY{" "}
            <span className={isLightOnDark ? "text-[#FDE68A] font-extrabold" : "text-[#145C43] dark:text-[#6EE7B7] font-extrabold"}>
              WEBORY SKILLS
            </span>
          </div>
        )}
      </div>
    </div>
  );
}
