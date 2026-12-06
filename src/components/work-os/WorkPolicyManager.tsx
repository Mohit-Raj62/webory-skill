"use client";

import React, { useState, useEffect } from "react";
import {
  Clock,
  Coffee,
  Save,
  RotateCcw,
  Loader2,
  ShieldCheck,
  CalendarDays,
  CheckCircle2,
} from "lucide-react";
import { toast } from "sonner";
import {
  BreakRequirement,
  BreakType,
  DEFAULT_WORKFORCE_POLICY,
  RolePolicyConfig,
  WorkforcePolicyConfig,
  formatMinutesReadable,
  formatTime12h,
  normalizeWorkforcePolicy,
} from "@/lib/workforce-policy";

interface WorkPolicyManagerProps {
  initialPolicy?: WorkforcePolicyConfig | null;
  onSaved?: (updated: WorkforcePolicyConfig) => void;
}

const BREAK_ROWS: { key: BreakType; title: string; subtitle: string }[] = [
  {
    key: "morning_tea",
    title: "Morning Tea Break",
    subtitle: "Short morning refresh break",
  },
  {
    key: "lunch",
    title: "Lunch Break",
    subtitle: "Mid-day meal break duration",
  },
  {
    key: "evening",
    title: "Evening Break",
    subtitle: "Late-afternoon tea/stretch break",
  },
];

export function WorkPolicyManager({ initialPolicy, onSaved }: WorkPolicyManagerProps) {
  const [policy, setPolicy] = useState<WorkforcePolicyConfig>(() =>
    normalizeWorkforcePolicy(initialPolicy || DEFAULT_WORKFORCE_POLICY)
  );
  const [isDirty, setIsDirty] = useState(false);
  const [saving, setSaving] = useState(false);
  const [resetting, setResetting] = useState(false);
  const lastSyncedUpdatedAt = initialPolicy?.updatedAt || "";

  useEffect(() => {
    // Never overwrite unsaved edits or revert to an older timestamp from polling
    if (!initialPolicy || isDirty) return;
    if (policy.updatedAt && initialPolicy.updatedAt && initialPolicy.updatedAt < policy.updatedAt) {
      return;
    }
    setPolicy(normalizeWorkforcePolicy(initialPolicy));
  }, [initialPolicy, lastSyncedUpdatedAt, isDirty, policy.updatedAt]);

  const updateRoleField = <K extends keyof RolePolicyConfig>(
    roleKey: "intern" | "employee",
    field: K,
    value: RolePolicyConfig[K]
  ) => {
    setIsDirty(true);
    setPolicy((prev) => ({
      ...prev,
      [roleKey]: {
        ...prev[roleKey],
        [field]: value,
      },
    }));
  };

  const updateBreakField = (
    roleKey: "intern" | "employee",
    breakKey: BreakType,
    patch: Partial<{
      enabled: boolean;
      durationMinutes: number;
      requirement: BreakRequirement;
      windowStart: string;
      windowEnd: string;
      maxPerDay: number;
    }>
  ) => {
    setIsDirty(true);
    setPolicy((prev) => {
      const currentBreak = prev[roleKey].breaks[breakKey];
      const nextBreak = { ...currentBreak, ...patch };
      if (patch.requirement === "not_compulsory" && patch.enabled === undefined && nextBreak.durationMinutes === 0) {
        nextBreak.enabled = false;
      } else if (
        (patch.requirement === "compulsory" || patch.requirement === "optional") &&
        patch.enabled === undefined
      ) {
        nextBreak.enabled = true;
      }
      return {
        ...prev,
        [roleKey]: {
          ...prev[roleKey],
          breaks: {
            ...prev[roleKey].breaks,
            [breakKey]: nextBreak,
          },
        },
      };
    });
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      const res = await fetch("/api/work-os/policy", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ policy }),
      });
      const json = await res.json();
      if (res.ok) {
        const saved = normalizeWorkforcePolicy(json.policy);
        setPolicy(saved);
        setIsDirty(false);
        onSaved?.(saved);
        toast.success("Workforce policies & break timings saved!");
      } else {
        toast.error(json.error || "Failed to save policies");
      }
    } catch {
      toast.error("Network error saving policies");
    } finally {
      setSaving(false);
    }
  };

  const handleResetDefaults = async () => {
    setResetting(true);
    try {
      const res = await fetch("/api/work-os/policy", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ resetToDefaults: true }),
      });
      const json = await res.json();
      if (res.ok) {
        const saved = normalizeWorkforcePolicy(json.policy);
        setPolicy(saved);
        setIsDirty(false);
        onSaved?.(saved);
        toast.success("Policies reset to standard Intern & Employee defaults.");
      } else {
        toast.error(json.error || "Could not reset policy");
      }
    } catch {
      toast.error("Network error resetting policy");
    } finally {
      setResetting(false);
    }
  };

  const formatBreakCell = (rule: RolePolicyConfig["breaks"][BreakType]) => {
    const windowStr = `${formatTime12h(rule.windowStart)}–${formatTime12h(rule.windowEnd)}`;
    if (!rule.enabled && rule.requirement === "not_compulsory") {
      return "Not compulsory";
    }
    if (rule.requirement === "not_compulsory") {
      return rule.durationMinutes > 0
        ? `Not compulsory (${rule.durationMinutes} min • ${windowStr})`
        : "Not compulsory";
    }
    if (rule.requirement === "optional") {
      return `Optional ${rule.durationMinutes} min (${windowStr}, ${rule.maxPerDay || 1}/day)`;
    }
    return `${rule.durationMinutes} min (${windowStr}, ${rule.maxPerDay || 1}/day)`;
  };

  return (
    <div className="space-y-5">
      {/* Header Bar */}
      <div className="bg-[var(--wos-surface)] border border-[var(--wos-border)] rounded-xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-sm font-semibold flex items-center gap-2">
            <ShieldCheck size={16} className="text-emerald-500" />
            Workforce Shift Policy &amp; Break Configuration
          </h2>
          <p className="text-xs text-[var(--wos-muted)] mt-0.5">
            Set custom office timings, weekly offs, lunch, daily work hours, and break limits for Interns &amp; Employees. Changes apply immediately across Webory OS &amp; Payroll.
          </p>
          {policy.updatedAt && (
            <p className="text-[11px] text-[var(--wos-subtle)] mt-1">
              Last updated {new Date(policy.updatedAt).toLocaleString("en-IN")}
              {policy.updatedByName ? ` by ${policy.updatedByName}` : ""}
            </p>
          )}
        </div>
        <div className="flex flex-wrap items-center gap-2 shrink-0">
          {isDirty && (
            <span className="text-[11px] font-semibold px-2.5 py-1 rounded-md bg-amber-500/15 text-amber-600 dark:text-amber-400 border border-amber-500/25">
              Unsaved changes
            </span>
          )}
          <button
            type="button"
            onClick={handleResetDefaults}
            disabled={saving || resetting}
            className="flex items-center gap-1.5 px-3 py-2 rounded-lg bg-[var(--wos-input)] hover:bg-[var(--wos-hover)] border border-[var(--wos-border)] text-xs font-medium text-[var(--wos-muted)] disabled:opacity-50 transition"
          >
            {resetting ? <Loader2 size={13} className="animate-spin" /> : <RotateCcw size={13} />}
            Reset Defaults
          </button>
          <button
            type="button"
            onClick={handleSave}
            disabled={saving || resetting}
            className="flex items-center gap-1.5 px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold disabled:opacity-50 transition"
          >
            {saving ? <Loader2 size={13} className="animate-spin" /> : <Save size={13} />}
            Save Policy
          </button>
        </div>
      </div>

      {/* Role Policy Editors (Intern vs Employee) */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {(["intern", "employee"] as const).map((roleKey) => {
          const cfg = policy[roleKey];
          const isIntern = roleKey === "intern";
          return (
            <div
              key={roleKey}
              className="bg-[var(--wos-surface)] border border-[var(--wos-border)] rounded-xl p-4 space-y-4"
            >
              <div className="flex items-center justify-between border-b border-[var(--wos-border)] pb-2.5">
                <div className="flex items-center gap-2">
                  <span
                    className={`text-[11px] font-bold uppercase px-2 py-0.5 rounded border ${
                      isIntern
                        ? "bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/25"
                        : "bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border-emerald-500/25"
                    }`}
                  >
                    {cfg.label} Policy
                  </span>
                  <span className="text-xs text-[var(--wos-muted)]">
                    {formatTime12h(cfg.officeStart)} – {formatTime12h(cfg.officeEnd)}
                  </span>
                </div>
                <div className="flex flex-wrap items-center gap-3">
                  <label className="flex items-center gap-1.5 text-xs cursor-pointer">
                    <input
                      type="checkbox"
                      checked={cfg.attendanceMandatory}
                      onChange={(e) =>
                        updateRoleField(roleKey, "attendanceMandatory", e.target.checked)
                      }
                      className="accent-emerald-600 rounded"
                    />
                    <span className="font-medium">Attendance Mandatory</span>
                  </label>
                  <label
                    className="flex items-center gap-1.5 text-xs cursor-pointer"
                    title="When ON, breaks can only be started during the configured IST time window"
                  >
                    <input
                      type="checkbox"
                      checked={cfg.strictBreakWindows}
                      onChange={(e) =>
                        updateRoleField(roleKey, "strictBreakWindows", e.target.checked)
                      }
                      className="accent-emerald-600 rounded"
                    />
                    <span className="font-medium">Strict Break Window</span>
                  </label>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3 text-xs">
                <div>
                  <label className="block text-[11px] text-[var(--wos-muted)] mb-1">
                    Office Start Time
                  </label>
                  <input
                    type="time"
                    value={cfg.officeStart}
                    onChange={(e) => updateRoleField(roleKey, "officeStart", e.target.value)}
                    className="w-full bg-[var(--wos-input)] border border-[var(--wos-border)] rounded-lg px-3 py-2 text-xs focus:outline-none focus:border-emerald-500/50"
                  />
                </div>
                <div>
                  <label className="block text-[11px] text-[var(--wos-muted)] mb-1">
                    Office End Time
                  </label>
                  <input
                    type="time"
                    value={cfg.officeEnd}
                    onChange={(e) => updateRoleField(roleKey, "officeEnd", e.target.value)}
                    className="w-full bg-[var(--wos-input)] border border-[var(--wos-border)] rounded-lg px-3 py-2 text-xs focus:outline-none focus:border-emerald-500/50"
                  />
                </div>

                <div>
                  <label className="block text-[11px] text-[var(--wos-muted)] mb-1">
                    Working Days / Week
                  </label>
                  <input
                    type="number"
                    step="0.5"
                    min={1}
                    max={7}
                    value={cfg.workingDaysPerWeek}
                    onChange={(e) =>
                      updateRoleField(roleKey, "workingDaysPerWeek", Number(e.target.value) || 1)
                    }
                    className="w-full bg-[var(--wos-input)] border border-[var(--wos-border)] rounded-lg px-3 py-2 text-xs focus:outline-none focus:border-emerald-500/50"
                  />
                </div>
                <div>
                  <label className="block text-[11px] text-[var(--wos-muted)] mb-1">
                    Weekly Off (Days)
                  </label>
                  <input
                    type="number"
                    step="0.5"
                    min={0}
                    max={6}
                    value={cfg.weeklyOffDays}
                    onChange={(e) =>
                      updateRoleField(roleKey, "weeklyOffDays", Number(e.target.value) || 0)
                    }
                    className="w-full bg-[var(--wos-input)] border border-[var(--wos-border)] rounded-lg px-3 py-2 text-xs focus:outline-none focus:border-emerald-500/50"
                  />
                </div>

                <div>
                  <label className="block text-[11px] text-[var(--wos-muted)] mb-1">
                    Lunch Policy (Minutes)
                  </label>
                  <input
                    type="number"
                    min={0}
                    max={180}
                    value={cfg.lunchSummaryMinutes}
                    onChange={(e) =>
                      updateRoleField(roleKey, "lunchSummaryMinutes", Number(e.target.value) || 0)
                    }
                    className="w-full bg-[var(--wos-input)] border border-[var(--wos-border)] rounded-lg px-3 py-2 text-xs focus:outline-none focus:border-emerald-500/50"
                  />
                </div>
                <div>
                  <label className="block text-[11px] text-[var(--wos-muted)] mb-1">
                    Daily Work Target (Hours/Day for Hourly Payout)
                  </label>
                  <input
                    type="number"
                    step="0.5"
                    min={1}
                    max={16}
                    value={cfg.dailyWorkHours}
                    onChange={(e) =>
                      updateRoleField(roleKey, "dailyWorkHours", Number(e.target.value) || 1)
                    }
                    className="w-full bg-[var(--wos-input)] border border-[var(--wos-border)] rounded-lg px-3 py-2 text-xs focus:outline-none focus:border-emerald-500/50"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[11px] text-[var(--wos-muted)] mb-1">
                  Policy Note (visible on Employee/Intern Shift Card)
                </label>
                <input
                  type="text"
                  value={cfg.notes || ""}
                  onChange={(e) => updateRoleField(roleKey, "notes", e.target.value)}
                  placeholder="Optional guidance..."
                  className="w-full bg-[var(--wos-input)] border border-[var(--wos-border)] rounded-lg px-3 py-2 text-xs focus:outline-none focus:border-emerald-500/50"
                />
              </div>
            </div>
          );
        })}
      </div>

      {/* Break Timing Editor */}
      <div className="bg-[var(--wos-surface)] border border-[var(--wos-border)] rounded-xl overflow-hidden">
        <div className="px-4 py-3 border-b border-[var(--wos-border)] flex items-center gap-2">
          <Coffee size={15} className="text-emerald-500" />
          <h3 className="text-xs font-semibold uppercase tracking-wider text-[var(--wos-muted)]">
            Break Timing Rules (Interns vs Employees)
          </h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-[var(--wos-border)] bg-[var(--wos-surface-2)] text-[var(--wos-muted)]">
                <th className="p-3.5">Break</th>
                <th className="p-3.5">Interns</th>
                <th className="p-3.5">Employees</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--wos-border)]">
              {BREAK_ROWS.map((row) => {
                const intRule = policy.intern.breaks[row.key];
                const empRule = policy.employee.breaks[row.key];
                return (
                  <tr key={row.key}>
                    <td className="p-3.5 align-top">
                      <div className="font-semibold">{row.title}</div>
                      <div className="text-[11px] text-[var(--wos-subtle)]">{row.subtitle}</div>
                    </td>
                    {(
                      [
                        { roleKey: "intern" as const, rule: intRule },
                        { roleKey: "employee" as const, rule: empRule },
                      ]
                    ).map(({ roleKey, rule }) => (
                      <td key={roleKey} className="p-3.5">
                        <div className="space-y-2">
                          <div className="flex flex-wrap items-center gap-2">
                            <label className="flex items-center gap-1 text-[11px] cursor-pointer">
                              <input
                                type="checkbox"
                                checked={rule.enabled}
                                onChange={(e) =>
                                  updateBreakField(roleKey, row.key, { enabled: e.target.checked })
                                }
                                className="accent-emerald-600 rounded"
                              />
                              Allow
                            </label>
                            <div className="flex items-center gap-1">
                              <input
                                type="number"
                                min={0}
                                max={180}
                                value={rule.durationMinutes}
                                onChange={(e) =>
                                  updateBreakField(roleKey, row.key, {
                                    durationMinutes: Math.max(0, Number(e.target.value) || 0),
                                  })
                                }
                                className="w-16 bg-[var(--wos-input)] border border-[var(--wos-border)] rounded-md px-2 py-1 text-xs tabular-nums"
                              />
                              <span className="text-[11px] text-[var(--wos-muted)]">min</span>
                            </div>
                            <select
                              value={rule.requirement}
                              onChange={(e) =>
                                updateBreakField(roleKey, row.key, {
                                  requirement: e.target.value as BreakRequirement,
                                })
                              }
                              className="bg-[var(--wos-input)] border border-[var(--wos-border)] rounded-md px-2 py-1 text-[11px]"
                            >
                              <option value="compulsory">Compulsory</option>
                              <option value="optional">Optional</option>
                              <option value="not_compulsory">Not compulsory</option>
                            </select>
                          </div>
                          <div className="flex flex-wrap items-center gap-1.5 text-[11px] text-[var(--wos-muted)]">
                            <span>Window:</span>
                            <input
                              type="time"
                              value={rule.windowStart}
                              onChange={(e) =>
                                updateBreakField(roleKey, row.key, { windowStart: e.target.value })
                              }
                              className="bg-[var(--wos-input)] border border-[var(--wos-border)] rounded px-1.5 py-0.5 text-[11px]"
                            />
                            <span>–</span>
                            <input
                              type="time"
                              value={rule.windowEnd}
                              onChange={(e) =>
                                updateBreakField(roleKey, row.key, { windowEnd: e.target.value })
                              }
                              className="bg-[var(--wos-input)] border border-[var(--wos-border)] rounded px-1.5 py-0.5 text-[11px]"
                            />
                            <span className="ml-1">Uses/day:</span>
                            <input
                              type="number"
                              min={1}
                              max={5}
                              value={rule.maxPerDay || 1}
                              onChange={(e) =>
                                updateBreakField(roleKey, row.key, {
                                  maxPerDay: Math.max(1, Math.min(5, Number(e.target.value) || 1)),
                                })
                              }
                              className="w-12 bg-[var(--wos-input)] border border-[var(--wos-border)] rounded px-1.5 py-0.5 text-[11px] tabular-nums"
                            />
                          </div>
                        </div>
                      </td>
                    ))}
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Live Preview Table matching company handbook */}
      <div className="bg-[var(--wos-surface)] border border-[var(--wos-border)] rounded-xl overflow-hidden">
        <div className="px-4 py-3 border-b border-[var(--wos-border)] flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <CalendarDays size={15} className="text-emerald-500" />
            <h3 className="text-xs font-semibold uppercase tracking-wider text-[var(--wos-muted)]">
              Live Policy Preview (What Team Sees)
            </h3>
          </div>
          <span className="text-[11px] text-emerald-600 dark:text-emerald-400 flex items-center gap-1 font-medium">
            <CheckCircle2 size={12} /> Synced with Work OS &amp; Payroll
          </span>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 divide-y md:divide-y-0 md:divide-x divide-[var(--wos-border)]">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-[var(--wos-border)] bg-[var(--wos-surface-2)] text-[var(--wos-muted)]">
                <th className="p-3">Policy</th>
                <th className="p-3">Intern</th>
                <th className="p-3">Employee</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--wos-border)]">
              <tr>
                <td className="p-3 font-medium">Office timing</td>
                <td className="p-3 tabular-nums">
                  {formatTime12h(policy.intern.officeStart)}–{formatTime12h(policy.intern.officeEnd)}
                </td>
                <td className="p-3 tabular-nums">
                  {formatTime12h(policy.employee.officeStart)}–{formatTime12h(policy.employee.officeEnd)}
                </td>
              </tr>
              <tr>
                <td className="p-3 font-medium">Working days</td>
                <td className="p-3 tabular-nums">{policy.intern.workingDaysPerWeek} days/wk</td>
                <td className="p-3 tabular-nums">{policy.employee.workingDaysPerWeek} days/wk</td>
              </tr>
              <tr>
                <td className="p-3 font-medium">Weekly off</td>
                <td className="p-3 tabular-nums">{policy.intern.weeklyOffDays} days</td>
                <td className="p-3 tabular-nums">{policy.employee.weeklyOffDays} days</td>
              </tr>
              <tr>
                <td className="p-3 font-medium">Lunch</td>
                <td className="p-3 tabular-nums">
                  {formatMinutesReadable(policy.intern.lunchSummaryMinutes)}
                </td>
                <td className="p-3 tabular-nums">
                  {formatMinutesReadable(policy.employee.lunchSummaryMinutes)}
                </td>
              </tr>
              <tr>
                <td className="p-3 font-medium">Daily work</td>
                <td className="p-3 tabular-nums">{policy.intern.dailyWorkHours} hours approx.</td>
                <td className="p-3 tabular-nums">{policy.employee.dailyWorkHours} hours</td>
              </tr>
              <tr>
                <td className="p-3 font-medium">Attendance</td>
                <td className="p-3">
                  <span className="font-semibold text-emerald-600 dark:text-emerald-400">
                    {policy.intern.attendanceMandatory ? "Mandatory" : "Flexible"}
                  </span>
                </td>
                <td className="p-3">
                  <span className="font-semibold text-emerald-600 dark:text-emerald-400">
                    {policy.employee.attendanceMandatory ? "Mandatory" : "Flexible"}
                  </span>
                </td>
              </tr>
            </tbody>
          </table>

          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-[var(--wos-border)] bg-[var(--wos-surface-2)] text-[var(--wos-muted)]">
                <th className="p-3">Break Timing</th>
                <th className="p-3">Interns</th>
                <th className="p-3">Employees</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--wos-border)]">
              {BREAK_ROWS.map((row) => (
                <tr key={row.key}>
                  <td className="p-3 font-medium">{row.title}</td>
                  <td className="p-3">{formatBreakCell(policy.intern.breaks[row.key])}</td>
                  <td className="p-3">{formatBreakCell(policy.employee.breaks[row.key])}</td>
                </tr>
              ))}
              <tr>
                <td className="p-3 font-medium text-[var(--wos-muted)]">
                  <span className="flex items-center gap-1">
                    <Clock size={12} className="text-emerald-500" /> Total Daily Break
                  </span>
                </td>
                <td className="p-3 font-semibold tabular-nums">
                  {(policy.intern.breaks.morning_tea.enabled ? policy.intern.breaks.morning_tea.durationMinutes : 0) +
                    (policy.intern.breaks.lunch.enabled ? policy.intern.breaks.lunch.durationMinutes : 0) +
                    (policy.intern.breaks.evening.enabled ? policy.intern.breaks.evening.durationMinutes : 0)}{" "}
                  min
                </td>
                <td className="p-3 font-semibold tabular-nums">
                  {(policy.employee.breaks.morning_tea.enabled ? policy.employee.breaks.morning_tea.durationMinutes : 0) +
                    (policy.employee.breaks.lunch.enabled ? policy.employee.breaks.lunch.durationMinutes : 0) +
                    (policy.employee.breaks.evening.enabled ? policy.employee.breaks.evening.durationMinutes : 0)}{" "}
                  min
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      {isDirty && (
        <div className="sticky bottom-3 z-30 bg-[var(--wos-surface)] border border-emerald-500/40 rounded-xl px-4 py-3 shadow-lg flex items-center justify-between gap-3">
          <span className="text-xs font-medium text-amber-600 dark:text-amber-400">
            You have unsaved policy / break timing changes. Click Save Policy to apply.
          </span>
          <button
            type="button"
            onClick={handleSave}
            disabled={saving || resetting}
            className="flex items-center gap-1.5 px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold disabled:opacity-50 transition shrink-0"
          >
            {saving ? <Loader2 size={13} className="animate-spin" /> : <Save size={13} />}
            Save Policy
          </button>
        </div>
      )}
    </div>
  );
}
