"use client";

import { useState, useEffect, useMemo } from "react";
import { usePathname, useRouter } from "next/navigation";
import {
  Home,
  GraduationCap,
  Briefcase,
  Bot,
  BrainCircuit,
  Code,
  LayoutGrid,
  Info,
  BookOpen,
  Star,
  School,
  User,
} from "lucide-react";
import { useAuth } from "@/components/auth/session-provider";
import Dock, { type DockItemData } from "@/components/ui/Dock";

const glassIcon = (
  Icon: React.ComponentType<{ size?: string | number; strokeWidth?: number }>,
  active: boolean,
  isNgp: boolean
) => (
  <span
    className={`w-full h-full flex items-center justify-center rounded-[inherit] transition-colors ${
      active
        ? isNgp
          ? "bg-[#10B981]/15 text-[#145C43] dark:text-[#34D399]"
          : "bg-[#38BDF8]/15 text-[#60A5FA]"
        : "text-inherit opacity-85"
    }`}
  >
    <Icon size="1em" strokeWidth={active ? 2.15 : 1.75} />
  </span>
);

export function MobileBottomNav() {
  const [isHiddenByMain, setIsHiddenByMain] = useState(false);
  const [isStandalone, setIsStandalone] = useState(false);
  const [ngpDark, setNgpDark] = useState(false);
  const pathname = usePathname();
  const router = useRouter();
  const { user } = useAuth();

  const isNgpRoute = Boolean(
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

  const dockItems = useMemo<DockItemData[]>(() => {
    if (isNgpRoute) {
      const isHome = pathname === "/nextgen-school-technology";
      const isAbout = Boolean(pathname?.startsWith("/nextgen-school-technology/about"));
      const isProgram = Boolean(pathname?.startsWith("/nextgen-school-technology/program"));
      const isBenefits = Boolean(pathname?.startsWith("/nextgen-school-technology/benefits"));
      const isSchool = Boolean(pathname?.startsWith("/nextgen-school-technology/for-school"));
      const isPortal = Boolean(pathname?.includes("/login") || pathname?.includes("/signup"));

      return [
        {
          icon: (
            <span
              className={`w-full h-full flex items-center justify-center rounded-[inherit] p-2 ${
                isHome ? "bg-[#10B981]/12" : ""
              }`}
            >
              <img
                src="/images/ngp/ngp-icon.png"
                alt="Next Gen School Technology"
                className="w-full h-full object-contain"
              />
            </span>
          ),
          label: "Home",
          active: isHome,
          onClick: () => router.push("/nextgen-school-technology"),
        },
        {
          icon: glassIcon(Info, isAbout, true),
          label: "About",
          active: isAbout,
          onClick: () => router.push("/nextgen-school-technology/about"),
        },
        {
          icon: glassIcon(BookOpen, isProgram, true),
          label: "Program",
          active: isProgram,
          onClick: () => router.push("/nextgen-school-technology/program"),
          menu: [
            {
              label: "Class 5–7 Foundation",
              onClick: () => router.push("/nextgen-school-technology/program?grade=5-7"),
            },
            {
              label: "Class 8–10 Builders",
              onClick: () => router.push("/nextgen-school-technology/program?grade=8-10"),
            },
            {
              label: "Class 11–12 Innovators",
              onClick: () => router.push("/nextgen-school-technology/program?grade=11-12"),
            },
          ],
        },
        {
          icon: glassIcon(Star, isBenefits, true),
          label: "Benefits",
          active: isBenefits,
          onClick: () => router.push("/nextgen-school-technology/benefits"),
        },
        {
          icon: glassIcon(School, isSchool, true),
          label: "For School",
          active: isSchool,
          onClick: () => router.push("/nextgen-school-technology/for-school"),
        },
        { separator: true },
        {
          icon: glassIcon(User, isPortal, true),
          label: user ? "Dashboard" : "Login",
          active: isPortal,
          onClick: () =>
            router.push(user ? "/dashboard" : "/nextgen-school-technology/login"),
          menu: [
            {
              label: "Live Coding Lab",
              onClick: () => router.push("/nextgen-school-technology#try-lab"),
            },
            {
              label: "School FAQs",
              onClick: () => router.push("/nextgen-school-technology/faq"),
            },
            { separator: true },
            {
              label: "Student Sign Up",
              onClick: () => router.push("/nextgen-school-technology/signup"),
            },
          ],
        },
      ];
    }

    const isHome = pathname === "/";
    const isCourses = Boolean(pathname?.startsWith("/courses"));
    const isInternships = Boolean(pathname?.startsWith("/internships"));
    const isExplore = pathname === "/explore";
    const isDevLab = Boolean(pathname?.startsWith("/playground"));
    const isAiMentor = Boolean(pathname?.startsWith("/ai-weboryskills"));
    const isAiNexus = Boolean(pathname?.startsWith("/ai-prep"));

    return [
      {
        icon: glassIcon(Home, isHome, false),
        label: "Home",
        active: isHome,
        onClick: () => router.push("/"),
      },
      {
        icon: glassIcon(GraduationCap, isCourses, false),
        label: "Courses",
        active: isCourses,
        onClick: () => router.push("/courses"),
      },
      {
        icon: glassIcon(Briefcase, isInternships, false),
        label: "Internships",
        active: isInternships,
        onClick: () => router.push("/internships"),
      },
      {
        icon: glassIcon(LayoutGrid, isExplore, false),
        label: "Explore",
        active: isExplore,
        onClick: () => router.push("/explore"),
        menu: [
          {
            label: "Career Roadmap",
            onClick: () => router.push("/career-roadmap"),
          },
          {
            label: "Hackathons",
            onClick: () => router.push("/hackathons"),
          },
          {
            label: "Next Gen School Tech",
            onClick: () => router.push("/nextgen-school-technology"),
          },
          { separator: true },
          {
            label: user ? "Dashboard" : "Login",
            onClick: () => router.push(user ? "/dashboard" : "/login"),
          },
        ],
      },
      {
        icon: glassIcon(Code, isDevLab, false),
        label: "DevLab",
        active: isDevLab,
        onClick: () => router.push("/playground"),
      },
      {
        icon: glassIcon(Bot, isAiMentor, false),
        label: "AI Mentor",
        badge: true,
        active: isAiMentor,
        onClick: () => router.push("/ai-weboryskills"),
      },
      {
        icon: glassIcon(BrainCircuit, isAiNexus, false),
        label: "AI Nexus",
        active: isAiNexus,
        onClick: () => router.push("/ai-prep"),
      },
    ];
  }, [isNgpRoute, pathname, router, user]);

  if (!isStandalone || isRestrictedPage || isHiddenByMain) return null;

  return (
    <div
      className="lg:hidden fixed inset-x-0 bottom-0 h-[116px] z-[100] pointer-events-none print:!hidden"
      style={{ WebkitTransform: "translateZ(0)", transform: "translateZ(0)" }}
    >
      <Dock
        items={dockItems}
        theme={isNgpRoute ? (ngpDark ? "dark" : "light") : "dark"}
        baseItemSize={46}
        magnification={64}
        panelHeight={64}
        accentColor={isNgpRoute ? "#145C43" : "#38BDF8"}
        badgeColor={isNgpRoute ? "#10B981" : "#38BDF8"}
        position="bottom"
        distance={180}
        gap={8}
        roundness={0.5}
        bounce
        autoHide={false}
        tiles
        showLabels
        showIndicators
        showBadges
        className="pointer-events-auto"
        style={{ bottom: "calc(12px + env(safe-area-inset-bottom, 0px))" }}
      />
    </div>
  );
}
