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

const appTile = (
  Icon: React.ComponentType<{ size?: string | number; strokeWidth?: number }>,
  gradient: string
) => (
  <span
    className={`w-full h-full flex items-center justify-center rounded-[inherit] bg-gradient-to-br ${gradient} text-white shadow-inner`}
  >
    <Icon size="1em" strokeWidth={2} />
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
      return [
        {
          icon: (
            <span className="w-full h-full flex items-center justify-center rounded-[inherit] bg-white p-1.5 shadow-inner">
              <img
                src="/images/ngp/ngp-icon.png"
                alt="Next Gen School Technology"
                className="w-full h-full object-contain"
              />
            </span>
          ),
          label: "Home",
          active: pathname === "/nextgen-school-technology",
          onClick: () => router.push("/nextgen-school-technology"),
        },
        {
          icon: appTile(Info, "from-[#145C43] to-[#059669]"),
          label: "About",
          active: Boolean(pathname?.startsWith("/nextgen-school-technology/about")),
          onClick: () => router.push("/nextgen-school-technology/about"),
        },
        {
          icon: appTile(BookOpen, "from-blue-600 to-indigo-600"),
          label: "Program",
          badge: "5-12",
          active: Boolean(pathname?.startsWith("/nextgen-school-technology/program")),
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
          icon: appTile(Star, "from-amber-500 to-orange-500"),
          label: "Benefits",
          active: Boolean(pathname?.startsWith("/nextgen-school-technology/benefits")),
          onClick: () => router.push("/nextgen-school-technology/benefits"),
        },
        {
          icon: appTile(School, "from-teal-600 to-emerald-700"),
          label: "For School",
          active: Boolean(pathname?.startsWith("/nextgen-school-technology/for-school")),
          onClick: () => router.push("/nextgen-school-technology/for-school"),
        },
        { separator: true },
        {
          icon: appTile(User, "from-slate-700 to-slate-900"),
          label: user ? "Dashboard" : "Login",
          active: Boolean(pathname?.includes("/login") || pathname?.includes("/signup")),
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

    return [
      {
        icon: appTile(Home, "from-blue-600 to-indigo-600"),
        label: "Home",
        active: pathname === "/",
        onClick: () => router.push("/"),
      },
      {
        icon: appTile(GraduationCap, "from-emerald-500 to-teal-600"),
        label: "Courses",
        active: Boolean(pathname?.startsWith("/courses")),
        onClick: () => router.push("/courses"),
      },
      {
        icon: appTile(Briefcase, "from-amber-500 to-orange-600"),
        label: "Internships",
        active: Boolean(pathname?.startsWith("/internships")),
        onClick: () => router.push("/internships"),
      },
      {
        icon: appTile(LayoutGrid, "from-violet-600 via-indigo-600 to-blue-600"),
        label: "Explore",
        active: pathname === "/explore",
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
        icon: appTile(Code, "from-cyan-500 to-sky-600"),
        label: "DevLab",
        active: Boolean(pathname?.startsWith("/playground")),
        onClick: () => router.push("/playground"),
      },
      {
        icon: appTile(Bot, "from-fuchsia-500 to-purple-600"),
        label: "AI Mentor",
        badge: "AI",
        active: Boolean(pathname?.startsWith("/ai-weboryskills")),
        onClick: () => router.push("/ai-weboryskills"),
      },
      {
        icon: appTile(BrainCircuit, "from-teal-500 to-cyan-600"),
        label: "AI Nexus",
        active: Boolean(pathname?.startsWith("/ai-prep")),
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
        accentColor={isNgpRoute ? "#10B981" : "#38BDF8"}
        badgeColor={isNgpRoute ? "#F59E0B" : "#EF4444"}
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
