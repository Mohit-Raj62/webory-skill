"use client";

import React from "react";
import { Sun, Moon, Clock } from "lucide-react";
import { WorkOSThemePreference, ResolvedWorkOSTheme } from "./useWorkOSTheme";

interface ThemeModeSwitcherProps {
  preference: WorkOSThemePreference;
  resolvedTheme: ResolvedWorkOSTheme;
  onChange: (pref: WorkOSThemePreference) => void;
  compact?: boolean;
}

export function ThemeModeSwitcher({
  preference,
  resolvedTheme,
  onChange,
  compact = false,
}: ThemeModeSwitcherProps) {
  const options: { id: WorkOSThemePreference; label: string; icon: any; title: string }[] = [
    {
      id: "auto",
      label: "Auto",
      icon: Clock,
      title: `Auto Day/Night (${resolvedTheme === "light" ? "Daytime Light" : "Night Dark"})`,
    },
    { id: "light", label: "Light", icon: Sun, title: "Light Mode" },
    { id: "dark", label: "Dark", icon: Moon, title: "Dark Mode" },
  ];

  return (
    <div
      className="inline-flex items-center p-0.5 rounded-lg border border-[var(--wos-border)] bg-[var(--wos-input)]"
      role="group"
      aria-label="Theme mode"
    >
      {options.map((opt) => {
        const Icon = opt.icon;
        const active = preference === opt.id;
        return (
          <button
            key={opt.id}
            type="button"
            title={opt.title}
            onClick={() => onChange(opt.id)}
            className={`flex items-center gap-1 px-2 py-1 rounded-md text-[11px] font-medium transition ${
              active
                ? "bg-emerald-600 text-white shadow-sm"
                : "text-[var(--wos-muted)] hover:text-[var(--wos-text)]"
            }`}
          >
            <Icon size={11} />
            {!compact && <span>{opt.label}</span>}
          </button>
        );
      })}
    </div>
  );
}
