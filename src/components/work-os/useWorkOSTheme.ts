"use client";

import { useState, useEffect, useCallback } from "react";

export type WorkOSThemePreference = "auto" | "light" | "dark";
export type ResolvedWorkOSTheme = "light" | "dark";

const STORAGE_KEY = "webory_workos_theme_pref";

export function isDaytimeNow(date: Date = new Date()): boolean {
  const minutes = date.getHours() * 60 + date.getMinutes();
  // Daytime: 06:00 AM (360) to 06:30 PM (1110)
  return minutes >= 360 && minutes < 1110;
}

export function resolveTheme(pref: WorkOSThemePreference): ResolvedWorkOSTheme {
  if (pref === "light") return "light";
  if (pref === "dark") return "dark";
  return isDaytimeNow() ? "light" : "dark";
}

export function useWorkOSTheme() {
  const [preference, setPreferenceState] = useState<WorkOSThemePreference>("auto");
  const [resolvedTheme, setResolvedTheme] = useState<ResolvedWorkOSTheme>(() =>
    resolveTheme("auto")
  );

  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY) as WorkOSThemePreference | null;
      if (saved === "auto" || saved === "light" || saved === "dark") {
        setPreferenceState(saved);
        setResolvedTheme(resolveTheme(saved));
      } else {
        setResolvedTheme(resolveTheme("auto"));
      }
    } catch {
      setResolvedTheme(resolveTheme("auto"));
    }
  }, []);

  // In Auto mode, check every 5 minutes if day/night boundary crossed (Eco-friendly)
  useEffect(() => {
    setResolvedTheme(resolveTheme(preference));
    if (preference !== "auto") return;
    const id = setInterval(() => {
      setResolvedTheme(resolveTheme("auto"));
    }, 5 * 60 * 1000);
    return () => clearInterval(id);
  }, [preference]);

  const setPreference = useCallback((next: WorkOSThemePreference) => {
    setPreferenceState(next);
    setResolvedTheme(resolveTheme(next));
    try {
      localStorage.setItem(STORAGE_KEY, next);
    } catch {
      // ignore storage errors
    }
  }, []);

  const cyclePreference = useCallback(() => {
    const order: WorkOSThemePreference[] = ["auto", "light", "dark"];
    const next = order[(order.indexOf(preference) + 1) % order.length];
    setPreference(next);
  }, [preference, setPreference]);

  return {
    preference,
    resolvedTheme,
    isLight: resolvedTheme === "light",
    setPreference,
    cyclePreference,
  };
}
