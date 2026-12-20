"use client";

import { useState, useEffect } from "react";

/**
 * Returns true when running inside the installed PWA / standalone mobile app shell,
 * where the floating MobileBottomNav handles navigation instead of the top hamburger menu.
 */
export function useIsStandaloneApp(): boolean {
  const [isStandalone, setIsStandalone] = useState(false);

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
    };

    checkStandalone();

    const mediaQuery =
      typeof window !== "undefined" ? window.matchMedia("(display-mode: standalone)") : null;
    if (!mediaQuery) return;

    if (mediaQuery.addEventListener) {
      mediaQuery.addEventListener("change", checkStandalone);
      return () => mediaQuery.removeEventListener("change", checkStandalone);
    }

    const legacyMq = mediaQuery as unknown as {
      addListener?: (fn: () => void) => void;
      removeListener?: (fn: () => void) => void;
    };
    if (legacyMq.addListener) {
      legacyMq.addListener(checkStandalone);
      return () => legacyMq.removeListener?.(checkStandalone);
    }
  }, []);

  return isStandalone;
}
