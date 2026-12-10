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

const glyph = (Icon: React.ComponentType<{ size?: string | number; strokeWidth?: number }>) => (
  <Icon size="1em" strokeWidth={1.85} />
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
          icon: glyph(Home),
          label: "Home",
          active: pathname === "/nextgen-school-technology",
          onClick: () => router.push("/nextgen-school-technology"),
        },
        {
          icon: glyph(Info),
          label: "About",
          active: Boolean(pathname?.startsWith("/nextgen-school-technology/about")),
          onClick: () => router.push("/nextgen-school-technology/about"),
        },
        {
          icon: glyph(BookOpen),
          label: "Program",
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
          icon: glyph(Star),
          label: "Benefits",
          active: Boolean(pathname?.startsWith("/nextgen-school-technology/benefits")),
          onClick: () => router.push("/nextgen-school-technology/benefits"),
        },
        {
          icon: glyph(School),
          label: "For School",
          active: Boolean(pathname?.startsWith("/nextgen-school-technology/for-school")),
          onClick: () => router.push("/nextgen-school-technology/for-school"),
        },
        { separator: true },
        {
          icon: glyph(User),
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
        icon: glyph(Home),
        label: "Home",
        active: pathname === "/",
        onClick: () => router.push("/"),
      },
      {
        icon: glyph(GraduationCap),
        label: "Courses",
        active: Boolean(pathname?.startsWith("/courses")),
        onClick: () => router.push("/courses"),
      },
      {
        icon: glyph(Briefcase),
        label: "Internships",
        active: Boolean(pathname?.startsWith("/internships")),
        onClick: () => router.push("/internships"),
      },
      {
        icon: glyph(LayoutGrid),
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
        icon: glyph(Code),
        label: "DevLab",
        active: Boolean(pathname?.startsWith("/playground")),
        onClick: () => router.push("/playground"),
      },
      {
        icon: glyph(Bot),
        label: "AI Mentor",
        active: Boolean(pathname?.startsWith("/ai-weboryskills")),
        onClick: () => router.push("/ai-weboryskills"),
      },
      {
        icon: glyph(BrainCircuit),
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
        accentColor={isNgpRoute ? "#145C43" : "#0a84ff"}
        badgeColor="#ff453a"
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
