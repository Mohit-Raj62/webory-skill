"use client";

import React, { useState, useEffect, useCallback } from "react";
import {
  Calendar,
  Coffee,
  ShieldCheck,
  Clock,
  LogOut,
  CheckCircle2,
  Loader2,
  CalendarPlus,
  Wallet,
  Printer,
  Home,
} from "lucide-react";
import { toast } from "sonner";
import { WorkSessionItem, formatDuration } from "./types";
import {
  DEFAULT_WORKFORCE_POLICY,
  RolePolicyConfig,
  computeTotalOverBreakSeconds,
  formatMinutesReadable,
  formatTime12h,
} from "@/lib/workforce-policy";

interface AttendanceEODAppProps {
  session: WorkSessionItem | null;
  history: WorkSessionItem[];
  policy?: RolePolicyConfig;
  onClockOutEOD: (payload: {
    completedSummary: string;
    blockers: string;
    nextDayPlan: string;
  }) => Promise<void>;
}

type SubTab = "eod" | "leaves" | "payslip";

export function AttendanceEODApp({
  session,
  history,
  policy,
  onClockOutEOD,
}: AttendanceEODAppProps) {
  const activePolicy = policy || DEFAULT_WORKFORCE_POLICY.employee;
  const targetSeconds = Math.max(3600, Math.round(activePolicy.dailyWorkHours * 3600));
  const targetPercent = Math.min(
    100,
    Math.round(((session?.activeSeconds || 0) / targetSeconds) * 100)
  );
  const [subTab, setSubTab] = useState<SubTab>("eod");

  // EOD state
  const [completedSummary, setCompletedSummary] = useState(
    session?.eodReport?.completedSummary || ""
  );
  const [blockers, setBlockers] = useState(session?.eodReport?.blockers || "");
  const [nextDayPlan, setNextDayPlan] = useState(session?.eodReport?.nextDayPlan || "");
  const [submittingEod, setSubmittingEod] = useState(false);

  // Leave / WFH state
  const todayIso = new Date().toISOString().slice(0, 10);
  const [leaves, setLeaves] = useState<any[]>([]);
  const [loadingLeaves, setLoadingLeaves] = useState(false);
  const [submittingLeave, setSubmittingLeave] = useState(false);
  const [leaveForm, setLeaveForm] = useState({
    leaveType: "casual",
    startDate: todayIso,
    endDate: todayIso,
    reason: "",
  });

  // Payslip / Stipend state
  const [month, setMonth] = useState(todayIso.slice(0, 7));
  const [payslip, setPayslip] = useState<any>(null);
  const [loadingPayslip, setLoadingPayslip] = useState(false);

  const fetchLeaves = useCallback(async () => {
    setLoadingLeaves(true);
    try {
      const res = await fetch("/api/work-os/leaves?scope=mine");
      if (res.ok) {
        const data = await res.json();
        setLeaves(data.leaves || []);
      }
    } catch {
      // ignore
    } finally {
      setLoadingLeaves(false);
    }
  }, []);

  const fetchPayslip = useCallback(async () => {
    setLoadingPayslip(true);
    try {
      const res = await fetch(`/api/work-os/payroll?scope=mine&month=${encodeURIComponent(month)}`);
      if (res.ok) {
        const data = await res.json();
        setPayslip(data.rows?.[0] || null);
      }
    } catch {
      // ignore
    } finally {
      setLoadingPayslip(false);
    }
  }, [month]);

  useEffect(() => {
    if (subTab === "leaves") fetchLeaves();
    if (subTab === "payslip") fetchPayslip();
  }, [subTab, fetchLeaves, fetchPayslip]);

  const handleSubmitEOD = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmittingEod(true);
    try {
      await onClockOutEOD({ completedSummary, blockers, nextDayPlan });
    } finally {
      setSubmittingEod(false);
    }
  };

  const handleApplyLeave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmittingLeave(true);
    try {
      const res = await fetch("/api/work-os/leaves", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(leaveForm),
      });
      const data = await res.json();
      if (res.ok) {
        toast.success("Leave / WFH request submitted for approval.");
        setLeaveForm((prev) => ({ ...prev, reason: "" }));
        fetchLeaves();
      } else {
        toast.error(data.error || "Failed to submit request");
      }
    } catch {
      toast.error("Network error submitting request");
    } finally {
      setSubmittingLeave(false);
    }
  };

  const handlePrintPayslip = () => {
    if (!payslip) return;
    const win = window.open("", "_blank", "width=760,height=640");
    if (!win) return;
    win.document.write(`
      <html>
        <head>
          <title>Webory Skills Payslip - ${payslip.month}</title>
          <style>
            body { font-family: Arial, sans-serif; padding: 32px; color: #0f172a; }
            .card { border: 1px solid #cbd5e1; border-radius: 10px; padding: 24px; max-width: 660px; margin: 0 auto; }
            .header { display: flex; justify-content: space-between; border-bottom: 2px solid #059669; padding-bottom: 12px; margin-bottom: 18px; }
            .brand { font-size: 20px; font-weight: 700; }
            .brand span { color: #059669; }
            table { width: 100%; border-collapse: collapse; margin-top: 14px; font-size: 13px; }
            td, th { border: 1px solid #e2e8f0; padding: 9px 12px; text-align: left; }
            th { background: #f8fafc; }
            .total { font-size: 18px; font-weight: 700; color: #059669; margin-top: 16px; text-align: right; }
          </style>
        </head>
        <body>
          <div class="card">
            <div class="header">
              <div>
                <div class="brand">WEBORY <span>SKILLS</span></div>
                <div style="font-size:12px;color:#475569;">Monthly Stipend / Payroll Summary</div>
              </div>
              <div style="text-align:right;font-size:12px;">
                <div><strong>Month:</strong> ${payslip.month}</div>
                <div><strong>ID:</strong> ${payslip.employeeCode}</div>
              </div>
            </div>
            <p style="font-size:13px;"><strong>Name:</strong> ${payslip.name} &nbsp;|&nbsp; <strong>Dept:</strong> ${payslip.department} &nbsp;|&nbsp; <strong>Role:</strong> ${payslip.designation}</p>
            <table>
              <tr><th>Metric</th><th>Value</th></tr>
              <tr><td>Base Monthly Stipend / Salary</td><td>&#8377;${payslip.basePay.toLocaleString("en-IN")}</td></tr>
              <tr><td>Working Days in Month</td><td>${payslip.workingDaysInMonth} days</td></tr>
              <tr><td>Present Days (Webory OS)</td><td>${payslip.presentDays} days</td></tr>
              <tr><td>Approved Paid Leaves Covered</td><td>${payslip.paidLeavesCovered} days (Quota: ${payslip.paidLeaveQuota})</td></tr>
              <tr><td>Approved WFH Days</td><td>${payslip.wfhDays} days</td></tr>
              <tr><td>Total Active Hours Logged</td><td>${payslip.totalActiveHours} hrs (Avg Focus: ${payslip.avgFocusScore}%)</td></tr>
              <tr><td>Payable Days</td><td>${payslip.payableDays} / ${payslip.workingDaysInMonth}</td></tr>
              <tr><td>Bank Account</td><td>${payslip.bankDetails?.bankName || "Not linked"} ${payslip.bankDetails?.accountNumber || ""}</td></tr>
            </table>
            <div class="total">Net Payable: &#8377;${payslip.estimatedPayout.toLocaleString("en-IN")}</div>
          </div>
          <script>window.print();</script>
        </body>
      </html>
    `);
    win.document.close();
  };

  return (
    <div className="flex flex-col gap-4 h-full">
      {/* Sub-Navigation Pills */}
      <div className="flex flex-wrap items-center gap-1.5 bg-[var(--wos-surface)] border border-[var(--wos-border)] p-1.5 rounded-xl w-fit">
        {[
          { id: "eod", label: "Shift & EOD", icon: Clock },
          { id: "leaves", label: "Leave & WFH", icon: CalendarPlus },
          { id: "payslip", label: "Stipend & Payslip", icon: Wallet },
        ].map((item) => {
          const Icon = item.icon;
          const active = subTab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => setSubTab(item.id as SubTab)}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition ${
                active
                  ? "bg-emerald-600 text-white"
                  : "text-[var(--wos-muted)] hover:text-[var(--wos-text)]"
              }`}
            >
              <Icon size={13} />
              {item.label}
            </button>
          );
        })}
      </div>

      {/* SUBTAB 1: SHIFT & EOD */}
      {subTab === "eod" && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 flex-1">
          <div className="lg:col-span-7 flex flex-col gap-4">
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <div className="bg-[var(--wos-surface)] border border-[var(--wos-border)] rounded-xl p-3.5">
                <div className="text-[11px] text-[var(--wos-muted)] flex items-center gap-1.5 mb-1">
                  <Clock size={12} className="text-emerald-500" /> Active Time
                </div>
                <div className="text-base font-semibold font-mono tabular-nums">
                  {formatDuration(session?.activeSeconds || 0)}
                </div>
              </div>
              <div className="bg-[var(--wos-surface)] border border-[var(--wos-border)] rounded-xl p-3.5">
                <div className="text-[11px] text-[var(--wos-muted)] flex items-center gap-1.5 mb-1">
                  <Coffee size={12} className="text-amber-500" /> Idle Time
                </div>
                <div className="text-base font-semibold text-amber-600 dark:text-amber-400 font-mono tabular-nums">
                  {formatDuration(session?.idleSeconds || 0)}
                </div>
              </div>
              <div className="bg-[var(--wos-surface)] border border-[var(--wos-border)] rounded-xl p-3.5">
                <div className="text-[11px] text-[var(--wos-muted)] flex items-center gap-1.5 mb-1">
                  <ShieldCheck size={12} className="text-emerald-500" /> Focus Score
                </div>
                <div className="text-base font-semibold text-emerald-600 dark:text-emerald-400 tabular-nums">
                  {session?.focusScore ?? 100}%
                </div>
              </div>
              <div className="bg-[var(--wos-surface)] border border-[var(--wos-border)] rounded-xl p-3.5">
                <div className="text-[11px] text-[var(--wos-muted)] mb-1">Tab Switches</div>
                <div className="text-base font-semibold tabular-nums">
                  {session?.tabSwitchCount ?? 0}
                </div>
              </div>
            </div>

            {/* Active Shift Policy & Daily Target Card */}
            <div className="bg-[var(--wos-surface)] border border-[var(--wos-border)] rounded-xl p-4 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h3 className="text-xs font-semibold uppercase tracking-wider text-[var(--wos-muted)]">
                    {activePolicy.label} Policy &amp; Break Allowance
                  </h3>
                  <p className="text-[11px] text-[var(--wos-subtle)] mt-0.5">
                    Office: {formatTime12h(activePolicy.officeStart)}–{formatTime12h(activePolicy.officeEnd)}{" "}
                    • {activePolicy.workingDaysPerWeek} working days/wk • {activePolicy.weeklyOffDays} weekly off •{" "}
                    Lunch: {formatMinutesReadable(activePolicy.lunchSummaryMinutes)} •{" "}
                    {activePolicy.attendanceMandatory ? "Attendance Mandatory" : "Flexible"}
                  </p>
                </div>
                <span className="text-xs font-semibold text-emerald-600 dark:text-emerald-400 tabular-nums">
                  {formatDuration(session?.activeSeconds || 0)} / {activePolicy.dailyWorkHours}h ({targetPercent}%)
                </span>
              </div>

              <div className="w-full h-2 rounded-full bg-[var(--wos-input)] overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-green-500 to-emerald-600 transition-all duration-300"
                  style={{ width: `${targetPercent}%` }}
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 text-[11px]">
                {(["morning_tea", "lunch", "evening"] as const).map((bKey) => {
                  const rule = activePolicy.breaks[bKey];
                  const matchingBreaks = (session?.breaks || []).filter(
                    (b) => b.breakType === bKey || b.reason === rule.label
                  );
                  const usedSec = matchingBreaks.reduce((acc, b) => {
                    const endMs = b.end ? new Date(b.end).getTime() : Date.now();
                    return acc + Math.max(0, Math.floor((endMs - new Date(b.start).getTime()) / 1000));
                  }, 0);
                  const overSec = computeTotalOverBreakSeconds(matchingBreaks);
                  return (
                    <div
                      key={bKey}
                      className="px-3 py-2 rounded-lg bg-[var(--wos-input)] border border-[var(--wos-border)] flex items-center justify-between gap-2"
                    >
                      <div className="min-w-0">
                        <div className="font-medium truncate">{rule.label}</div>
                        <div className="text-[10px] text-[var(--wos-subtle)]">
                          {!rule.enabled || (rule.requirement === "not_compulsory" && rule.durationMinutes === 0)
                            ? "Not compulsory"
                            : `${
                                rule.requirement === "optional"
                                  ? `Opt ${rule.durationMinutes}m`
                                  : `${rule.durationMinutes}m`
                              } • ${formatTime12h(rule.windowStart)}–${formatTime12h(rule.windowEnd)}`}
                        </div>
                      </div>
                      <div className="text-right shrink-0">
                        <div className="font-mono font-semibold text-[var(--wos-muted)]">
                          {usedSec > 0 ? formatDuration(usedSec) : "0m"}{" "}
                          <span className="text-[10px] opacity-75">
                            ({matchingBreaks.length}/{rule.maxPerDay || 1})
                          </span>
                        </div>
                        {overSec > 0 && (
                          <div className="text-[10px] font-semibold text-rose-600 dark:text-rose-400">
                            +{formatDuration(overSec)} over
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            <form
              onSubmit={handleSubmitEOD}
              className="bg-[var(--wos-surface)] border border-[var(--wos-border)] rounded-xl p-5 space-y-4"
            >
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-sm font-semibold">Daily EOD Report &amp; Shift Checkout</h3>
                  <p className="text-xs text-[var(--wos-muted)] mt-0.5">
                    Submit your end-of-day standup summary to close attendance for today.
                  </p>
                </div>
                {session?.clockOut && (
                  <span className="flex items-center gap-1 text-[11px] font-medium text-emerald-700 dark:text-emerald-400 bg-emerald-500/10 border border-emerald-500/25 px-2.5 py-1 rounded-md">
                    <CheckCircle2 size={12} /> Submitted
                  </span>
                )}
              </div>

              <div>
                <label className="block text-xs font-medium text-[var(--wos-muted)] mb-1.5">
                  1. Completed Work Summary *
                </label>
                <textarea
                  required
                  rows={3}
                  value={completedSummary}
                  onChange={(e) => setCompletedSummary(e.target.value)}
                  placeholder="Summarize tickets, deliverables, or calls completed today..."
                  className="w-full bg-[var(--wos-input)] border border-[var(--wos-border)] rounded-lg p-3 text-xs placeholder:text-[var(--wos-subtle)] focus:outline-none focus:border-emerald-500/50"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-[var(--wos-muted)] mb-1.5">
                    2. Blockers
                  </label>
                  <textarea
                    rows={2}
                    value={blockers}
                    onChange={(e) => setBlockers(e.target.value)}
                    placeholder="Any dependencies or blockers..."
                    className="w-full bg-[var(--wos-input)] border border-[var(--wos-border)] rounded-lg p-3 text-xs placeholder:text-[var(--wos-subtle)] focus:outline-none focus:border-emerald-500/50"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[var(--wos-muted)] mb-1.5">
                    3. Plan for Next Shift
                  </label>
                  <textarea
                    rows={2}
                    value={nextDayPlan}
                    onChange={(e) => setNextDayPlan(e.target.value)}
                    placeholder="Next priority items..."
                    className="w-full bg-[var(--wos-input)] border border-[var(--wos-border)] rounded-lg p-3 text-xs placeholder:text-[var(--wos-subtle)] focus:outline-none focus:border-emerald-500/50"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={submittingEod || !session}
                className="w-full sm:w-auto flex items-center justify-center gap-2 px-4 py-2 rounded-lg bg-rose-600 hover:bg-rose-500 text-white text-xs font-semibold transition disabled:opacity-50"
              >
                {submittingEod ? <Loader2 size={13} className="animate-spin" /> : <LogOut size={13} />}
                Submit EOD &amp; End Shift
              </button>
            </form>
          </div>

          <div className="lg:col-span-5 bg-[var(--wos-surface)] border border-[var(--wos-border)] rounded-xl p-4 flex flex-col">
            <div className="flex items-center gap-2 mb-3">
              <Calendar size={14} className="text-emerald-500" />
              <h3 className="text-sm font-semibold">Attendance Ledger (Last 14 Days)</h3>
            </div>
            <div className="space-y-2 overflow-y-auto flex-1">
              {history.length === 0 ? (
                <p className="text-xs text-[var(--wos-subtle)] text-center py-8">
                  No attendance records yet.
                </p>
              ) : (
                history.map((item) => (
                  <div
                    key={item._id}
                    className="p-3 rounded-lg bg-[var(--wos-input)] border border-[var(--wos-border)] flex items-center justify-between gap-2"
                  >
                    <div>
                      <div className="text-xs font-mono font-semibold">{item.date}</div>
                      <div className="text-[11px] text-[var(--wos-muted)] tabular-nums">
                        Active {formatDuration(item.activeSeconds)} • Idle {formatDuration(item.idleSeconds)}
                      </div>
                    </div>
                    <div className="text-right">
                      <span className="text-xs font-semibold text-emerald-600 dark:text-emerald-400 tabular-nums">
                        {item.focusScore}% Focus
                      </span>
                      <div className="text-[10px] text-[var(--wos-subtle)]">
                        {item.clockOut ? "Closed" : "Active"}
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}

      {/* SUBTAB 2: LEAVE & WFH */}
      {subTab === "leaves" && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 flex-1">
          <form
            onSubmit={handleApplyLeave}
            className="lg:col-span-5 bg-[var(--wos-surface)] border border-[var(--wos-border)] rounded-xl p-5 space-y-4 h-fit"
          >
            <div>
              <h3 className="text-sm font-semibold flex items-center gap-2">
                <Home size={14} className="text-emerald-500" /> Apply Leave or Work From Home
              </h3>
              <p className="text-xs text-[var(--wos-muted)] mt-0.5">
                Requests go directly to your Manager / Admin for approval.
              </p>
            </div>

            <div>
              <label className="block text-xs font-medium text-[var(--wos-muted)] mb-1">
                Request Type
              </label>
              <select
                value={leaveForm.leaveType}
                onChange={(e) => setLeaveForm({ ...leaveForm, leaveType: e.target.value })}
                className="w-full bg-[var(--wos-input)] border border-[var(--wos-border)] rounded-lg px-3 py-2 text-xs"
              >
                <option value="casual">Casual Leave</option>
                <option value="sick">Sick Leave</option>
                <option value="half_day">Half Day (0.5 Day)</option>
                <option value="wfh">Work From Home (WFH)</option>
              </select>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium text-[var(--wos-muted)] mb-1">
                  From Date
                </label>
                <input
                  type="date"
                  required
                  value={leaveForm.startDate}
                  onChange={(e) => setLeaveForm({ ...leaveForm, startDate: e.target.value })}
                  className="w-full bg-[var(--wos-input)] border border-[var(--wos-border)] rounded-lg px-3 py-2 text-xs"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[var(--wos-muted)] mb-1">
                  To Date
                </label>
                <input
                  type="date"
                  required
                  disabled={leaveForm.leaveType === "half_day"}
                  value={leaveForm.leaveType === "half_day" ? leaveForm.startDate : leaveForm.endDate}
                  onChange={(e) => setLeaveForm({ ...leaveForm, endDate: e.target.value })}
                  className="w-full bg-[var(--wos-input)] border border-[var(--wos-border)] rounded-lg px-3 py-2 text-xs disabled:opacity-50"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-[var(--wos-muted)] mb-1">
                Reason *
              </label>
              <textarea
                required
                rows={3}
                value={leaveForm.reason}
                onChange={(e) => setLeaveForm({ ...leaveForm, reason: e.target.value })}
                placeholder="Brief reason for leave or WFH..."
                className="w-full bg-[var(--wos-input)] border border-[var(--wos-border)] rounded-lg p-3 text-xs placeholder:text-[var(--wos-subtle)] focus:outline-none focus:border-emerald-500/50"
              />
            </div>

            <button
              type="submit"
              disabled={submittingLeave}
              className="w-full py-2.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold transition disabled:opacity-50"
            >
              {submittingLeave ? "Submitting..." : "Submit Request"}
            </button>
          </form>

          <div className="lg:col-span-7 bg-[var(--wos-surface)] border border-[var(--wos-border)] rounded-xl p-5 flex flex-col">
            <h3 className="text-sm font-semibold mb-3">My Leave &amp; WFH History</h3>
            {loadingLeaves ? (
              <div className="py-10 text-center text-xs text-[var(--wos-muted)]">Loading...</div>
            ) : leaves.length === 0 ? (
              <div className="py-10 text-center text-xs text-[var(--wos-subtle)]">
                No leave or WFH requests yet.
              </div>
            ) : (
              <div className="space-y-2.5 overflow-y-auto">
                {leaves.map((lv) => {
                  const badge =
                    lv.status === "approved"
                      ? "bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border-emerald-500/25"
                      : lv.status === "rejected"
                      ? "bg-rose-500/10 text-rose-600 dark:text-rose-400 border-rose-500/25"
                      : "bg-amber-500/10 text-amber-700 dark:text-amber-400 border-amber-500/25";
                  return (
                    <div
                      key={lv._id}
                      className="p-3.5 rounded-lg bg-[var(--wos-input)] border border-[var(--wos-border)] space-y-1.5"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <span className="text-xs font-semibold uppercase">
                            {lv.leaveType.replace("_", " ")}
                          </span>
                          <span className="text-[11px] font-mono text-[var(--wos-muted)]">
                            {lv.startDate}
                            {lv.endDate !== lv.startDate ? ` → ${lv.endDate}` : ""} ({lv.daysCount}d)
                          </span>
                        </div>
                        <span className={`text-[10px] font-semibold px-2 py-0.5 rounded border uppercase ${badge}`}>
                          {lv.status}
                        </span>
                      </div>
                      <p className="text-xs text-[var(--wos-muted)]">{lv.reason}</p>
                      {lv.reviewNote && (
                        <p className="text-[11px] text-emerald-600 dark:text-emerald-400">
                          Reviewer note: {lv.reviewNote}
                        </p>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      )}

      {/* SUBTAB 3: STIPEND & PAYSLIP */}
      {subTab === "payslip" && (
        <div className="bg-[var(--wos-surface)] border border-[var(--wos-border)] rounded-xl p-5 space-y-5 max-w-3xl">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--wos-border)] pb-4">
            <div>
              <h3 className="text-base font-semibold">Monthly Stipend / Salary Summary</h3>
              <p className="text-xs text-[var(--wos-muted)]">
                Pro-rata calculation from verified Webory OS attendance &amp; approved leaves.
              </p>
            </div>
            <div className="flex items-center gap-2">
              <input
                type="month"
                value={month}
                onChange={(e) => setMonth(e.target.value)}
                className="bg-[var(--wos-input)] border border-[var(--wos-border)] rounded-lg px-3 py-1.5 text-xs"
              />
              {payslip && (
                <button
                  onClick={handlePrintPayslip}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold transition"
                >
                  <Printer size={13} /> Print Payslip
                </button>
              )}
            </div>
          </div>

          {loadingPayslip ? (
            <div className="py-10 text-center text-xs text-[var(--wos-muted)]">
              Calculating monthly summary...
            </div>
          ) : !payslip ? (
            <div className="py-10 text-center text-xs text-[var(--wos-subtle)]">
              No payroll data found for {month}.
            </div>
          ) : (
            <>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 tabular-nums">
                <div className="p-3.5 rounded-lg bg-[var(--wos-input)] border border-[var(--wos-border)]">
                  <div className="text-[11px] text-[var(--wos-muted)]">Base Monthly Pay</div>
                  <div className="text-lg font-semibold mt-0.5">
                    &#8377;{payslip.basePay.toLocaleString("en-IN")}
                  </div>
                </div>
                <div className="p-3.5 rounded-lg bg-[var(--wos-input)] border border-[var(--wos-border)]">
                  <div className="text-[11px] text-[var(--wos-muted)]">Present / Working</div>
                  <div className="text-lg font-semibold mt-0.5">
                    {payslip.presentDays} / {payslip.workingDaysInMonth}d
                  </div>
                </div>
                <div className="p-3.5 rounded-lg bg-[var(--wos-input)] border border-[var(--wos-border)]">
                  <div className="text-[11px] text-[var(--wos-muted)]">Active Hours</div>
                  <div className="text-lg font-semibold mt-0.5">
                    {payslip.totalActiveHours}h
                  </div>
                </div>
                <div className="p-3.5 rounded-lg bg-emerald-500/10 border border-emerald-500/25">
                  <div className="text-[11px] text-emerald-700 dark:text-emerald-400">
                    Estimated Payable
                  </div>
                  <div className="text-lg font-bold text-emerald-700 dark:text-emerald-400 mt-0.5">
                    &#8377;{payslip.estimatedPayout.toLocaleString("en-IN")}
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                <div className="p-3.5 rounded-lg bg-[var(--wos-input)] border border-[var(--wos-border)] space-y-1.5">
                  <div className="font-semibold">Attendance &amp; Leave Details</div>
                  <div className="flex justify-between text-[var(--wos-muted)]">
                    <span>Paid Leaves Covered:</span>
                    <span>
                      {payslip.paidLeavesCovered} / {payslip.paidLeaveQuota} quota
                    </span>
                  </div>
                  <div className="flex justify-between text-[var(--wos-muted)]">
                    <span>Approved WFH Days:</span>
                    <span>{payslip.wfhDays} days</span>
                  </div>
                  <div className="flex justify-between text-[var(--wos-muted)]">
                    <span>Payable Days:</span>
                    <span className="font-semibold text-[var(--wos-text)]">
                      {payslip.payableDays} days
                    </span>
                  </div>
                </div>

                <div className="p-3.5 rounded-lg bg-[var(--wos-input)] border border-[var(--wos-border)] space-y-1.5">
                  <div className="font-semibold">Payout Bank Account (KYC)</div>
                  {payslip.bankDetails ? (
                    <>
                      <div className="flex justify-between text-[var(--wos-muted)]">
                        <span>Bank:</span>
                        <span>{payslip.bankDetails.bankName}</span>
                      </div>
                      <div className="flex justify-between text-[var(--wos-muted)]">
                        <span>Account:</span>
                        <span className="font-mono">{payslip.bankDetails.accountNumber}</span>
                      </div>
                      <div className="flex justify-between text-[var(--wos-muted)]">
                        <span>IFSC:</span>
                        <span className="font-mono">{payslip.bankDetails.ifscCode}</span>
                      </div>
                    </>
                  ) : (
                    <p className="text-[var(--wos-subtle)]">
                      Complete Employee Verification KYC to attach bank payout details.
                    </p>
                  )}
                </div>
              </div>
            </>
          )}
        </div>
      )}
    </div>
  );
}
