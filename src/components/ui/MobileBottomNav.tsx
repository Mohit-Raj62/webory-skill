"use client";

import { useState, useEffect, useRef } from "react";
import { createPortal } from "react-dom";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Home,
  GraduationCap,
  Briefcase,
  LayoutGrid,
  Code2,
  Bot,
  BookOpen,
  Star,
  School,
  User,
} from "lucide-react";
import { useAuth } from "@/components/auth/session-provider";
import { cn } from "@/lib/utils";

interface TabItem {
  href: string;
  label: string;
  isActive: boolean;
  icon?: React.ComponentType<{ size?: number; strokeWidth?: number; className?: string }>;
  imageSrc?: string;
  dot?: boolean;
}

export function MobileBottomNav() {
  const [mounted, setMounted] = useState(false);
  const [isHiddenByMain, setIsHiddenByMain] = useState(false);
  const [isStandalone, setIsStandalone] = useState(false);
  const [ngpDark, setNgpDark] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const pathname = usePathname();
  const { user } = useAuth();

  const isNgpRoute = Boolean(
    pathname?.startsWith("/kenza") ||
      pathname?.startsWith("/nextgen-school-technology") ||
      pathname?.startsWith("/schools") ||
      pathname?.startsWith("/nextgen-genius-program")
  );

  useEffect(() => {
    const checkStandalone = () => {
      const isApp =
        typeof window !== "undefined" &&
        (window.matchMedia("(display-mode: standalone)").matches ||
          (navigator as unknown as { standalone?: boolean }).standalone === true ||
          window.matchMedia("(display-mode: fullscreen)").matches ||
          window.matchMedia("(display-mode: minimal-ui)").matches ||
          (typeof document !== "undefined" && document.referrer.includes("android-app://")));
      setIsStandalone(Boolean(isApp));
      return Boolean(isApp);
    };

    const syncNgpTheme = () => {
      try {
        setNgpDark(localStorage.getItem("ngp-theme") === "dark");
      } catch {
        // Ignore storage errors
      }
    };

    setMounted(true);
    checkStandalone();
    syncNgpTheme();

    const mediaQuery =
      typeof window !== "undefined" ? window.matchMedia("(display-mode: standalone)") : null;
    const handler = () => checkStandalone();
    if (mediaQuery) {
      if (mediaQuery.addEventListener) {
        mediaQuery.addEventListener("change", handler);
      } else if ((mediaQuery as unknown as { addListener?: (fn: () => void) => void }).addListener) {
        (mediaQuery as unknown as { addListener: (fn: () => void) => void }).addListener(handler);
      }
    }

    let observer: MutationObserver | null = null;
    if (typeof window !== "undefined" && window.MutationObserver) {
      observer = new window.MutationObserver(() => {
        setIsHiddenByMain(document.body.classList.contains("hide-mobile-bottom-nav"));
        syncNgpTheme();
      });
      observer.observe(document.body, { attributes: true });
      setIsHiddenByMain(document.body.classList.contains("hide-mobile-bottom-nav"));
    }

    window.addEventListener("storage", syncNgpTheme);

    return () => {
      document.body.classList.remove("pb-32");
      window.removeEventListener("storage", syncNgpTheme);
      if (mediaQuery) {
        if (mediaQuery.removeEventListener) {
          mediaQuery.removeEventListener("change", handler);
        } else if ((mediaQuery as unknown as { removeListener?: (fn: () => void) => void }).removeListener) {
          (mediaQuery as unknown as { removeListener: (fn: () => void) => void }).removeListener(handler);
        }
      }
      if (observer) observer.disconnect();
    };
  }, []);

  // Only show in mobile standalone/PWA app mode; hide on admin, teacher, work-os, or active exam test room (/take)
  const isRestrictedPage =
    pathname?.startsWith("/admin") ||
    pathname?.startsWith("/teacher") ||
    pathname?.startsWith("/work-os") ||
    pathname?.includes("/take");

  useEffect(() => {
    if (isStandalone && !isRestrictedPage && !isHiddenByMain) {
      document.body.classList.add("pb-32");
    } else {
      document.body.classList.remove("pb-32");
    }
  }, [isStandalone, isRestrictedPage, isHiddenByMain]);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const vv = window.visualViewport;
    if (!vv) return;

    let rafId = 0;
    let lastBottom = "0px";

    const syncViewportBottom = () => {
      rafId = 0;
      const el = containerRef.current;
      if (!el) return;

      // Ignore pinch-zoom scaling; only lock against scroll/toolbar viewport drift at 1x scale
      if (Math.abs((vv.scale || 1) - 1) > 0.01) {
        if (lastBottom !== "0px") {
          lastBottom = "0px";
          el.style.bottom = "0px";
        }
        return;
      }

      const layoutHeight = window.innerHeight || document.documentElement.clientHeight;
      const offset = Math.max(0, Math.round(layoutHeight - (vv.offsetTop + vv.height)));
      const nextBottom = `${offset}px`;
      if (nextBottom !== lastBottom) {
        lastBottom = nextBottom;
        el.style.bottom = nextBottom;
      }
    };

    const scheduleSync = () => {
      if (!rafId) {
        rafId = window.requestAnimationFrame(syncViewportBottom);
      }
    };

    vv.addEventListener("resize", scheduleSync, { passive: true });
    vv.addEventListener("scroll", scheduleSync, { passive: true });
    scheduleSync();

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      vv.removeEventListener("resize", scheduleSync);
      vv.removeEventListener("scroll", scheduleSync);
    };
  }, [mounted, isStandalone, isRestrictedPage, isHiddenByMain]);

  if (!mounted || !isStandalone || isRestrictedPage || isHiddenByMain) return null;

  const tabs: TabItem[] = isNgpRoute
    ? [
        {
          href: "/kenza",
          label: "Home",
          imageSrc: "/images/ngp/ngp-icon.png",
          isActive: pathname === "/kenza",
        },
        {
          href: "/kenza/program",
          label: "Program",
          icon: BookOpen,
          isActive: Boolean(pathname?.startsWith("/kenza/program")),
        },
        {
          href: "/kenza/student-hub",
          label: "Hub",
          icon: Code2,
          dot: true,
          isActive: Boolean(pathname?.startsWith("/kenza/student-hub")),
        },
        {
          href: "/kenza/benefits",
          label: "Benefits",
          icon: Star,
          isActive: Boolean(pathname?.startsWith("/kenza/benefits")),
        },
        {
          href: "/kenza/for-school",
          label: "Schools",
          icon: School,
          isActive: Boolean(pathname?.startsWith("/kenza/for-school")),
        },
        {
          href: user ? "/dashboard" : "/kenza/login",
          label: user ? "Portal" : "Login",
          icon: User,
          isActive: Boolean(pathname?.includes("/login") || pathname?.includes("/signup")),
        },
      ]
    : [
        {
          href: "/",
          label: "Home",
          icon: Home,
          isActive: pathname === "/",
        },
        {
          href: "/courses",
          label: "Courses",
          icon: GraduationCap,
          isActive: Boolean(pathname?.startsWith("/courses")),
        },
        {
          href: "/internships",
          label: "Intern",
          icon: Briefcase,
          isActive: Boolean(pathname?.startsWith("/internships")),
        },
        {
          href: "/explore",
          label: "Explore",
          icon: LayoutGrid,
          isActive: pathname === "/explore",
        },
        {
          href: "/playground",
          label: "DevLab",
          icon: Code2,
          isActive: Boolean(pathname?.startsWith("/playground")),
        },
        {
          href: "/ai-weboryskills",
          label: "AI",
          icon: Bot,
          dot: true,
          isActive: Boolean(
            pathname?.startsWith("/ai-weboryskills") || pathname?.startsWith("/ai-prep")
          ),
        },
      ];

  const isLightNgp = isNgpRoute && !ngpDark;

  return createPortal(
    <div
      ref={containerRef}
      className="lg:hidden fixed inset-x-0 bottom-0 z-[100] px-3 pb-[calc(10px+env(safe-area-inset-bottom,0px))] pointer-events-none print:!hidden"
      style={{
        position: "fixed",
        left: 0,
        right: 0,
        bottom: 0,
        WebkitTransform: "translate3d(0, 0, 0)",
        transform: "translate3d(0, 0, 0)",
        WebkitBackfaceVisibility: "hidden",
        backfaceVisibility: "hidden",
        willChange: "transform",
        contain: "layout style",
      }}
    >
      <nav
        aria-label="Mobile App Navigation"
        className={cn(
          "pointer-events-auto mx-auto max-w-md rounded-[22px] backdrop-blur-2xl backdrop-saturate-150 px-1.5 py-1.5 flex items-center justify-between gap-0.5 transition-colors duration-300",
          isLightNgp
            ? "bg-white/85 border border-[#DCE5E0] shadow-[0_14px_36px_-10px_rgba(20,92,67,0.18),inset_0_1px_0_rgba(255,255,255,0.95)]"
            : isNgpRoute
            ? "bg-[#0B1712]/88 border border-[#1E3B31] shadow-[0_18px_42px_-12px_rgba(0,0,0,0.85),inset_0_1px_0_rgba(110,231,183,0.12)]"
            : "bg-[#090D16]/85 border border-white/[0.12] shadow-[0_18px_42px_-12px_rgba(0,0,0,0.88),inset_0_1px_0_rgba(255,255,255,0.12)]"
        )}
      >
        {tabs.map((tab) => {
          const Icon = tab.icon;
          return (
            <Link
              key={tab.href}
              href={tab.href}
              className="relative flex-1 min-w-0 select-none [-webkit-tap-highlight-color:transparent]"
            >
              <div className="relative flex flex-col items-center justify-center h-[54px] rounded-2xl px-1 active:scale-95 transition-transform duration-150">
                {tab.isActive && (
                  <div
                    className={cn(
                      "absolute inset-0 rounded-2xl -z-10 transition-colors duration-200",
                      isLightNgp
                        ? "bg-[#ECFDF5] border border-[#145C43]/15"
                        : isNgpRoute
                        ? "bg-[#10B981]/15 border border-[#6EE7B7]/20"
                        : "bg-blue-500/15 border border-blue-400/20"
                    )}
                  />
                )}

                <div
                  className={cn(
                    "relative flex items-center justify-center transition-colors duration-200",
                    tab.isActive
                      ? isLightNgp
                        ? "text-[#145C43]"
                        : isNgpRoute
                        ? "text-[#6EE7B7]"
                        : "text-blue-400"
                      : isLightNgp
                      ? "text-[#4E635D]"
                      : "text-zinc-400"
                  )}
                >
                  {tab.imageSrc ? (
                    <img
                      src={tab.imageSrc}
                      alt={tab.label}
                      className="w-5 h-5 object-contain"
                    />
                  ) : Icon ? (
                    <Icon size={20} strokeWidth={tab.isActive ? 2.25 : 1.75} />
                  ) : null}

                  {tab.dot && (
                    <span
                      className={cn(
                        "absolute -top-0.5 -right-1 w-1.5 h-1.5 rounded-full",
                        isNgpRoute ? "bg-emerald-400" : "bg-blue-400"
                      )}
                    />
                  )}
                </div>

                <span
                  className={cn(
                    "mt-1 text-[10px] leading-none tracking-tight truncate max-w-full transition-colors duration-200",
                    tab.isActive
                      ? isLightNgp
                        ? "font-extrabold text-[#145C43]"
                        : isNgpRoute
                        ? "font-extrabold text-[#6EE7B7]"
                        : "font-extrabold text-white"
                      : isLightNgp
                      ? "font-semibold text-[#4E635D]"
                      : "font-medium text-zinc-400"
                  )}
                >
                  {tab.label}
                </span>
              </div>
            </Link>
          );
        })}
      </nav>
    </div>,
    document.body
  );
}
