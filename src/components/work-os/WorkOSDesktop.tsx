"use client";

import React, { useState, useEffect, useRef, useCallback } from "react";
import Link from "next/link";
import {
  Layers,
  Code2,
  MessageSquare,
  CalendarClock,
  Leaf,
  Coffee,
  Play,
  ShieldCheck,
  Bell,
  Clock,
  Crown,
  Loader2,
  AlertCircle,
  ArrowLeft,
  PanelLeftClose,
  PanelLeftOpen,
  LogOut,
  Building2,
  Globe,
  KeyRound,
  Eye,
  EyeOff,
} from "lucide-react";
import { toast } from "sonner";
import "./workos-theme.css";
import {
  WorkUser,
  WorkTaskItem,
  WorkSessionItem,
  formatHMS,
} from "./types";
import { useWorkOSTheme } from "./useWorkOSTheme";
import { ThemeModeSwitcher } from "./ThemeModeSwitcher";
import { KanbanBoardApp } from "./KanbanBoardApp";
import { WorkspaceApp } from "./WorkspaceApp";
import { BrowserApp } from "./BrowserApp";
import { TeamChatApp } from "./TeamChatApp";
import { AttendanceEODApp } from "./AttendanceEODApp";
import { ManagerPortalApp } from "./ManagerPortalApp";

type AppId = "kanban" | "studio" | "browser" | "chat" | "attendance" | "manager";

const APP_TITLES: Record<AppId, string> = {
  kanban: "Sprint Task Board",
  studio: "Work Studio",
  browser: "Google & Web",
  chat: "Team Channels",
  attendance: "Attendance & EOD",
  manager: "Command Center",
};

export function WorkOSDesktop() {
  const { preference, resolvedTheme, isLight, setPreference } = useWorkOSTheme();

  const [loading, setLoading] = useState(true);
  const [needsLogin, setNeedsLogin] = useState(false);
  const [idGateVerified, setIdGateVerified] = useState(false);
  const [gateEmployeeId, setGateEmployeeId] = useState("");
  const [verifyingId, setVerifyingId] = useState(false);
  const [gateError, setGateError] = useState("");
  const [loginIdentifier, setLoginIdentifier] = useState("");
  const [loginPassword, setLoginPassword] = useState("");
  const [showLoginPass, setShowLoginPass] = useState(false);
  const [loggingIn, setLoggingIn] = useState(false);
  const [loginError, setLoginError] = useState("");
  const [require2FA, setRequire2FA] = useState(false);
  const [tempToken, setTempToken] = useState("");
  const [otp2fa, setOtp2fa] = useState("");

  const [accessError, setAccessError] = useState<string | null>(null);
  const [user, setUser] = useState<WorkUser | null>(null);
  const [session, setSession] = useState<WorkSessionItem | null>(null);
  const [history, setHistory] = useState<WorkSessionItem[]>([]);
  const [tasks, setTasks] = useState<WorkTaskItem[]>([]);
  const [activeApp, setActiveApp] = useState<AppId>("kanban");
  const [activeTask, setActiveTask] = useState<WorkTaskItem | null>(null);
  const [ecoMode, setEcoMode] = useState(true);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [clockingIn, setClockingIn] = useState(false);
  const [localActiveTick, setLocalActiveTick] = useState(0);
  const [isIdleLocal, setIsIdleLocal] = useState(false);
  const [nowClock, setNowClock] = useState("");

  const lastInputRef = useRef<number>(Date.now());
  const deltaActiveRef = useRef<number>(0);
  const deltaIdleRef = useRef<number>(0);
  const deltaAwayRef = useRef<number>(0);
  const tabSwitchRef = useRef<number>(0);
  const isClockedInActive = Boolean(session && !session.clockOut);
  const isBreak = session?.status === "break";

  const rootClass = `${resolvedTheme === "dark" ? "dark " : ""}wos-root`;

  const loadWorkOS = useCallback(async () => {
    setLoading(true);
    setAccessError(null);
    setNeedsLogin(false);
    try {
      const [sessRes, taskRes] = await Promise.all([
        fetch("/api/work-os/session"),
        fetch("/api/work-os/tasks?scope=mine"),
      ]);

      if (sessRes.status === 401) {
        setNeedsLogin(true);
        setLoading(false);
        return;
      }

      const sessData = await sessRes.json();
      if (!sessRes.ok) {
        setAccessError(sessData.error || "Access denied");
        setLoading(false);
        return;
      }

      setUser(sessData.user);
      setIdGateVerified(Boolean(sessData.idGateVerified));
      setSession(sessData.session);
      setHistory(sessData.history || []);
      if (typeof sessData.session?.ecoModeEnabled === "boolean") {
        setEcoMode(sessData.session.ecoModeEnabled);
      }
      setLocalActiveTick(sessData.session?.activeSeconds || 0);

      if (taskRes.ok) {
        const tData = await taskRes.json();
        const loadedTasks: WorkTaskItem[] = tData.tasks || [];
        setTasks(loadedTasks);
        if (sessData.session?.currentTaskId) {
          const found = loadedTasks.find((t) => t._id === sessData.session.currentTaskId);
          if (found) setActiveTask(found);
        } else {
          const inProg = loadedTasks.find((t) => t.status === "in_progress");
          if (inProg) setActiveTask(inProg);
        }
      }
    } catch {
      setAccessError("Failed to connect to Webory Workforce OS.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadWorkOS();
  }, [loadWorkOS]);

  useEffect(() => {
    const updateTime = () => {
      setNowClock(
        new Date().toLocaleTimeString("en-IN", {
          timeZone: "Asia/Kolkata",
          hour: "2-digit",
          minute: "2-digit",
        })
      );
    };
    updateTime();
    const id = setInterval(updateTime, 30000);
    return () => clearInterval(id);
  }, []);

  const flushHeartbeat = useCallback(
    async (force = false) => {
      if (!isClockedInActive && !force) return;
      const payload = {
        action: "heartbeat",
        deltaActiveSec: deltaActiveRef.current,
        deltaIdleSec: deltaIdleRef.current,
        deltaAwaySec: deltaAwayRef.current,
        tabSwitches: tabSwitchRef.current,
        currentApp: activeApp,
        currentTaskId: activeTask?._id || null,
        currentTaskKey: activeTask?.ticketKey || "",
        ecoModeEnabled: ecoMode,
        isIdle: isIdleLocal,
      };

      const sentActive = deltaActiveRef.current;
      deltaActiveRef.current = 0;
      deltaIdleRef.current = 0;
      deltaAwayRef.current = 0;
      tabSwitchRef.current = 0;

      try {
        const res = await fetch("/api/work-os/session", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });
        if (res.status === 401) {
          toast.error("Session expired or opened on another device.");
          window.location.href = "/login";
          return;
        }
        if (res.ok) {
          const data = await res.json();
          setSession(data.session);
          if (activeTask && sentActive > 0) {
            setTasks((prev) =>
              prev.map((t) =>
                t._id === activeTask._id
                  ? { ...t, activeSecondsSpent: (t.activeSecondsSpent || 0) + sentActive }
                  : t
              )
            );
            setActiveTask((prev) =>
              prev ? { ...prev, activeSecondsSpent: (prev.activeSecondsSpent || 0) + sentActive } : prev
            );
          }
        }
      } catch {
        // silent retry on next flush
      }
    },
    [isClockedInActive, activeApp, activeTask, ecoMode, isIdleLocal]
  );

  useEffect(() => {
    if (!isClockedInActive || isBreak) return;

    const markInput = () => {
      lastInputRef.current = Date.now();
      if (isIdleLocal) setIsIdleLocal(false);
    };

    const handleVisibility = () => {
      if (document.hidden) {
        tabSwitchRef.current += 1;
      } else {
        lastInputRef.current = Date.now();
      }
    };

    const handleBlur = () => {
      tabSwitchRef.current += 1;
    };

    window.addEventListener("keydown", markInput, { passive: true });
    window.addEventListener("mousedown", markInput, { passive: true });
    window.addEventListener("mousemove", markInput, { passive: true });
    window.addEventListener("scroll", markInput, { passive: true });
    document.addEventListener("visibilitychange", handleVisibility);
    window.addEventListener("blur", handleBlur);

    const secTicker = setInterval(() => {
      const sinceInput = Date.now() - lastInputRef.current;
      if (document.hidden || !document.hasFocus()) {
        deltaAwayRef.current += 1;
      } else if (sinceInput > 180_000) {
        deltaIdleRef.current += 1;
        if (!isIdleLocal) setIsIdleLocal(true);
      } else {
        deltaActiveRef.current += 1;
        setLocalActiveTick((prev) => prev + 1);
      }
    }, 1000);

    const syncInterval = setInterval(() => {
      flushHeartbeat();
    }, ecoMode ? 90000 : 45000);

    const handleUnload = () => {
      if (deltaActiveRef.current + deltaIdleRef.current + deltaAwayRef.current > 0) {
        const blob = new Blob(
          [
            JSON.stringify({
              action: "heartbeat",
              deltaActiveSec: deltaActiveRef.current,
              deltaIdleSec: deltaIdleRef.current,
              deltaAwaySec: deltaAwayRef.current,
              tabSwitches: tabSwitchRef.current,
              currentApp: activeApp,
              currentTaskId: activeTask?._id || null,
              currentTaskKey: activeTask?.ticketKey || "",
              ecoModeEnabled: ecoMode,
              isIdle: isIdleLocal,
            }),
          ],
          { type: "application/json" }
        );
        navigator.sendBeacon("/api/work-os/session", blob);
      }
    };

    window.addEventListener("beforeunload", handleUnload);

    return () => {
      window.removeEventListener("keydown", markInput);
      window.removeEventListener("mousedown", markInput);
      window.removeEventListener("mousemove", markInput);
      window.removeEventListener("scroll", markInput);
      document.removeEventListener("visibilitychange", handleVisibility);
      window.removeEventListener("blur", handleBlur);
      window.removeEventListener("beforeunload", handleUnload);
      clearInterval(secTicker);
      clearInterval(syncInterval);
    };
  }, [
    isClockedInActive,
    isBreak,
    ecoMode,
    isIdleLocal,
    activeApp,
    activeTask?._id,
    activeTask?.ticketKey,
    flushHeartbeat,
  ]);

  const handleClockIn = async () => {
    setClockingIn(true);
    try {
      const deviceSignature = `${navigator.platform || "web"} | ${window.screen.width}x${window.screen.height}`;
      const res = await fetch("/api/work-os/session", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "clock_in",
          ecoModeEnabled: ecoMode,
          deviceSignature,
          currentApp: activeApp,
        }),
      });
      const data = await res.json();
      if (res.ok) {
        setSession(data.session);
        setLocalActiveTick(data.session?.activeSeconds || 0);
        toast.success("Shift started. Workspace is active.");
      } else {
        toast.error(data.error || "Could not clock in");
      }
    } catch {
      toast.error("Network error starting shift");
    } finally {
      setClockingIn(false);
    }
  };

  const handleToggleBreak = async () => {
    try {
      await flushHeartbeat();
      const action = isBreak ? "resume_work" : "take_break";
      const res = await fetch("/api/work-os/session", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action, reason: "Short Break" }),
      });
      const data = await res.json();
      if (res.ok) {
        setSession(data.session);
        toast.info(isBreak ? "Work resumed." : "Break started. Timer paused.");
      }
    } catch {
      toast.error("Failed to toggle break");
    }
  };

  const handlePresenceAck = async () => {
    try {
      const res = await fetch("/api/work-os/session", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "presence_ack" }),
      });
      const data = await res.json();
      if (res.ok) {
        setSession(data.session);
        toast.success("Presence verified.");
      }
    } catch {
      toast.error("Could not confirm presence");
    }
  };

  const handleClockOutEOD = async (payload: {
    completedSummary: string;
    blockers: string;
    nextDayPlan: string;
  }) => {
    const res = await fetch("/api/work-os/session", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        action: "clock_out_eod",
        ...payload,
        deltaActiveSec: deltaActiveRef.current,
        deltaIdleSec: deltaIdleRef.current,
        deltaAwaySec: deltaAwayRef.current,
      }),
    });
    const data = await res.json();
    if (res.ok) {
      deltaActiveRef.current = 0;
      deltaIdleRef.current = 0;
      deltaAwayRef.current = 0;
      setSession(data.session);
      toast.success("EOD Report submitted and shift closed.");
      loadWorkOS();
    } else {
      toast.error(data.error || "Failed to end shift");
    }
  };

  const handleWorkforceLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoggingIn(true);
    setLoginError("");
    try {
      if (require2FA) {
        const res = await fetch("/api/auth/login/verify-2fa", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ tempToken, code: otp2fa.trim() }),
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || "Invalid 2FA code");
        if (loginIdentifier.trim() && !loginIdentifier.includes("@")) {
          await fetch("/api/work-os/verify-id", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ employeeId: loginIdentifier.trim() }),
          }).catch(() => {});
        }
        toast.success("Authenticated! Loading Workforce OS...");
        setRequire2FA(false);
        await loadWorkOS();
        return;
      }

      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          identifier: loginIdentifier.trim(),
          password: loginPassword,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Invalid ID or password");

      if (data.require2FASetup) {
        document.cookie = `token=${data.tempToken}; path=/`;
        window.location.href = "/auth/setup-2fa";
        return;
      }
      if (data.require2FA) {
        setRequire2FA(true);
        setTempToken(data.tempToken);
        toast.info("Enter your 6-digit 2FA verification code.");
        return;
      }

      if (loginIdentifier.trim() && !loginIdentifier.includes("@")) {
        await fetch("/api/work-os/verify-id", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ employeeId: loginIdentifier.trim() }),
        }).catch(() => {});
      }

      toast.success("Signed in to Webory Workforce OS!");
      await loadWorkOS();
    } catch (err: any) {
      setLoginError(err.message || "Login failed");
    } finally {
      setLoggingIn(false);
    }
  };

  const handleVerifyGateId = async (e: React.FormEvent) => {
    e.preventDefault();
    setVerifyingId(true);
    setGateError("");
    try {
      const res = await fetch("/api/work-os/verify-id", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ employeeId: gateEmployeeId.trim() }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Invalid Employee / Intern ID");
      setIdGateVerified(true);
      toast.success("ID verified! Welcome to Webory Workforce OS.");
    } catch (err: any) {
      setGateError(err.message || "Verification failed");
    } finally {
      setVerifyingId(false);
    }
  };

  const handleUpdateTaskStatus = async (taskId: string, status: WorkTaskItem["status"]) => {
    const res = await fetch(`/api/work-os/tasks/${taskId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    });
    if (res.ok) {
      const data = await res.json();
      setTasks((prev) => prev.map((t) => (t._id === taskId ? data.task : t)));
      if (activeTask?._id === taskId) setActiveTask(data.task);
    } else {
      const err = await res.json();
      toast.error(err.error || "Could not update ticket");
    }
  };

  if (loading) {
    return (
      <div
        data-wos-theme={resolvedTheme}
        className={`${rootClass} min-h-screen bg-[var(--wos-bg)] text-[var(--wos-text)] flex flex-col items-center justify-center gap-3`}
      >
        <Loader2 className="animate-spin text-emerald-500" size={24} />
        <p className="text-xs font-medium text-[var(--wos-muted)] tracking-wide">
          Loading Webory Skills Workspace...
        </p>
      </div>
    );
  }

  if (needsLogin) {
    return (
      <div
        data-wos-theme={resolvedTheme}
        className={`${rootClass} min-h-screen bg-[var(--wos-bg)] bg-[radial-gradient(#10b98114_1px,transparent_1px)] [background-size:22px_22px] text-[var(--wos-text)] flex items-center justify-center p-4 transition-colors`}
      >
        <div className="max-w-md w-full bg-[var(--wos-surface)] border border-[var(--wos-border)] border-t-2 border-t-emerald-500 rounded-xl shadow-xl overflow-hidden">
          <div className="px-5 py-3.5 border-b border-[var(--wos-border)] bg-[var(--wos-surface-2)] flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <span className="font-bold text-sm tracking-tight">
                WEBORY{" "}
                <span className="bg-clip-text text-transparent bg-gradient-to-r from-green-500 to-emerald-600">
                  SKILLS
                </span>
              </span>
              <span className="text-[10px] font-medium px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border border-emerald-500/20">
                Workforce OS
              </span>
            </div>
            <ThemeModeSwitcher
              preference={preference}
              resolvedTheme={resolvedTheme}
              onChange={setPreference}
              compact
            />
          </div>

          <form onSubmit={handleWorkforceLogin} className="p-6 space-y-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-emerald-500/10 border border-emerald-500/25 flex items-center justify-center text-emerald-500 shrink-0">
                <KeyRound size={18} />
              </div>
              <div>
                <h1 className="text-base font-semibold">Employee &amp; Intern Sign In</h1>
                <p className="text-xs text-[var(--wos-muted)]">
                  Use your Employee ID (e.g. WBR-EMP-1024), Intern ID, or Work Email.
                </p>
              </div>
            </div>

            {loginError && (
              <div className="p-2.5 rounded-lg bg-rose-500/10 border border-rose-500/25 text-xs text-rose-600 dark:text-rose-400">
                {loginError}
              </div>
            )}

            {!require2FA ? (
              <>
                <div>
                  <label className="block text-xs font-medium text-[var(--wos-muted)] mb-1">
                    Employee / Intern ID or Email
                  </label>
                  <input
                    required
                    value={loginIdentifier}
                    onChange={(e) => setLoginIdentifier(e.target.value)}
                    placeholder="WBR-INT-1001 or name@weboryskills.in"
                    className="w-full bg-[var(--wos-input)] border border-[var(--wos-border)] rounded-lg px-3 py-2.5 text-xs focus:outline-none focus:border-emerald-500/50"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-[var(--wos-muted)] mb-1">
                    Password
                  </label>
                  <div className="relative">
                    <input
                      required
                      type={showLoginPass ? "text" : "password"}
                      value={loginPassword}
                      onChange={(e) => setLoginPassword(e.target.value)}
                      placeholder="Enter your password"
                      className="w-full bg-[var(--wos-input)] border border-[var(--wos-border)] rounded-lg px-3 pr-9 py-2.5 text-xs focus:outline-none focus:border-emerald-500/50"
                    />
                    <button
                      type="button"
                      onClick={() => setShowLoginPass(!showLoginPass)}
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[var(--wos-subtle)]"
                    >
                      {showLoginPass ? <EyeOff size={14} /> : <Eye size={14} />}
                    </button>
                  </div>
                </div>
              </>
            ) : (
              <div>
                <label className="block text-xs font-medium text-[var(--wos-muted)] mb-1">
                  2FA Verification Code
                </label>
                <input
                  required
                  value={otp2fa}
                  onChange={(e) => setOtp2fa(e.target.value)}
                  placeholder="Enter 6-digit code"
                  className="w-full bg-[var(--wos-input)] border border-[var(--wos-border)] rounded-lg px-3 py-2.5 text-xs font-mono tracking-widest focus:outline-none focus:border-emerald-500/50"
                />
              </div>
            )}

            <button
              type="submit"
              disabled={loggingIn}
              className="w-full flex items-center justify-center gap-2 py-2.5 px-4 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold transition disabled:opacity-60"
            >
              {loggingIn && <Loader2 size={14} className="animate-spin" />}
              {require2FA ? "Verify & Enter OS" : "Sign In to Workforce OS"}
            </button>

            <div className="pt-2 border-t border-[var(--wos-border)] flex items-center justify-between text-[11px] text-[var(--wos-muted)]">
              <Link href="/" className="hover:text-[var(--wos-text)]">
                &larr; Webory Home
              </Link>
              <Link href="/forgot-password" className="text-emerald-600 dark:text-emerald-400 hover:underline">
                Reset Password
              </Link>
            </div>
          </form>
        </div>
      </div>
    );
  }

  if (accessError || !user) {
    return (
      <div
        data-wos-theme={resolvedTheme}
        className={`${rootClass} min-h-screen bg-[var(--wos-bg)] text-[var(--wos-text)] flex items-center justify-center p-4`}
      >
        <div className="max-w-md w-full bg-[var(--wos-surface)] border border-[var(--wos-border)] rounded-xl p-6 space-y-4 shadow-sm">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-rose-500/10 border border-rose-500/25 flex items-center justify-center text-rose-500 shrink-0">
              <AlertCircle size={20} />
            </div>
            <div>
              <h1 className="text-base font-semibold">Workforce Access Required</h1>
              <p className="text-xs text-[var(--wos-muted)] mt-0.5">
                {accessError || "Authorized Webory Skills personnel only."}
              </p>
            </div>
          </div>
          <div className="flex flex-wrap gap-2 pt-2 border-t border-[var(--wos-border)]">
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[var(--wos-hover)] border border-[var(--wos-border)] text-xs font-medium"
            >
              <ArrowLeft size={13} /> Back to Website
            </Link>
            <Link
              href="/simulator"
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-xs font-semibold text-white"
            >
              Student Simulator
            </Link>
          </div>
        </div>
      </div>
    );
  }

  // Require Employee / Intern ID verification before entering /work-os workspace
  if (!idGateVerified) {
    return (
      <div
        data-wos-theme={resolvedTheme}
        className={`${rootClass} min-h-screen bg-[var(--wos-bg)] bg-[radial-gradient(#10b98114_1px,transparent_1px)] [background-size:22px_22px] text-[var(--wos-text)] flex items-center justify-center p-4 transition-colors`}
      >
        <div className="max-w-md w-full bg-[var(--wos-surface)] border border-[var(--wos-border)] border-t-2 border-t-emerald-500 rounded-xl shadow-xl overflow-hidden">
          <div className="px-5 py-3.5 border-b border-[var(--wos-border)] bg-[var(--wos-surface-2)] flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <span className="font-bold text-sm tracking-tight">
                WEBORY{" "}
                <span className="bg-clip-text text-transparent bg-gradient-to-r from-green-500 to-emerald-600">
                  SKILLS
                </span>
              </span>
              <span className="text-[10px] font-medium px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border border-emerald-500/20">
                Workforce OS
              </span>
            </div>
            <ThemeModeSwitcher
              preference={preference}
              resolvedTheme={resolvedTheme}
              onChange={setPreference}
              compact
            />
          </div>

          <form onSubmit={handleVerifyGateId} className="p-6 space-y-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-emerald-500/10 border border-emerald-500/25 flex items-center justify-center text-emerald-500 shrink-0">
                <KeyRound size={18} />
              </div>
              <div>
                <h1 className="text-base font-semibold">Verify Your Work ID</h1>
                <p className="text-xs text-[var(--wos-muted)]">
                  Signed in as {user.firstName} {user.lastName}. Enter your Employee or Intern ID to enter Workforce OS.
                </p>
              </div>
            </div>

            {gateError && (
              <div className="p-2.5 rounded-lg bg-rose-500/10 border border-rose-500/25 text-xs text-rose-600 dark:text-rose-400">
                {gateError}
              </div>
            )}

            <div>
              <label className="block text-xs font-medium text-[var(--wos-muted)] mb-1">
                Employee ID / Intern ID
              </label>
              <input
                required
                value={gateEmployeeId}
                onChange={(e) => setGateEmployeeId(e.target.value.toUpperCase())}
                placeholder="e.g. WBR-INT-1001 or WBR-EMP-1024"
                className="w-full bg-[var(--wos-input)] border border-[var(--wos-border)] rounded-lg px-3 py-2.5 text-xs font-mono tracking-wide focus:outline-none focus:border-emerald-500/50"
              />
            </div>

            <button
              type="submit"
              disabled={verifyingId}
              className="w-full flex items-center justify-center gap-2 py-2.5 px-4 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold transition disabled:opacity-60"
            >
              {verifyingId && <Loader2 size={14} className="animate-spin" />}
              Verify ID &amp; Enter Workforce OS
            </button>

            <div className="pt-2 border-t border-[var(--wos-border)] flex items-center justify-between text-[11px] text-[var(--wos-muted)]">
              <Link href="/profile" className="hover:text-[var(--wos-text)]">
                &larr; Go to Profile
              </Link>
              <span>{user.workProfile?.department || "General"} Dept</span>
            </div>
          </form>
        </div>
      </div>
    );
  }

  const isManagerOrAdmin = ["manager", "admin", "superadmin"].includes(user.role);
  const liveLabel = !isClockedInActive
    ? "OFFLINE"
    : isBreak
    ? "BREAK"
    : isIdleLocal
    ? "IDLE"
    : "LIVE";

  const liveColor =
    liveLabel === "LIVE"
      ? "bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border-emerald-500/25"
      : liveLabel === "IDLE"
      ? "bg-amber-500/10 text-amber-700 dark:text-amber-400 border-amber-500/25"
      : liveLabel === "BREAK"
      ? "bg-zinc-500/15 text-zinc-700 dark:text-zinc-200 border-zinc-500/30"
      : "bg-[var(--wos-hover)] text-[var(--wos-muted)] border-[var(--wos-border)]";

  // Corporate Shift Sign-In Gate
  if (!isClockedInActive) {
    const openTicketsCount = tasks.filter((t) => t.status !== "done").length;
    return (
      <div
        data-wos-theme={resolvedTheme}
        className={`${rootClass} min-h-screen bg-[var(--wos-bg)] bg-[radial-gradient(#10b98114_1px,transparent_1px)] [background-size:22px_22px] text-[var(--wos-text)] flex items-center justify-center p-4 transition-colors`}
      >
        <div className="max-w-md w-full bg-[var(--wos-surface)] border border-[var(--wos-border)] border-t-2 border-t-emerald-500 rounded-xl shadow-xl overflow-hidden">
          <div className="px-5 py-3.5 border-b border-[var(--wos-border)] bg-[var(--wos-surface-2)] flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <span className="font-bold text-sm tracking-tight">
                WEBORY{" "}
                <span className="bg-clip-text text-transparent bg-gradient-to-r from-green-500 to-emerald-600">
                  SKILLS
                </span>
              </span>
              <span className="text-[10px] font-medium px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border border-emerald-500/20">
                Workforce OS
              </span>
            </div>
            <ThemeModeSwitcher
              preference={preference}
              resolvedTheme={resolvedTheme}
              onChange={setPreference}
              compact
            />
          </div>

          <div className="p-6 space-y-5">
            <div className="flex items-start justify-between gap-2">
              <div>
                <h1 className="text-lg font-semibold">Start Your Work Shift</h1>
                <p className="text-xs text-[var(--wos-muted)] mt-1">
                  Clock in to open your sprint board, workspace studio, and live attendance.
                </p>
              </div>
              <span className="text-[11px] font-mono text-[var(--wos-subtle)] shrink-0">
                {nowClock} IST
              </span>
            </div>

            <div className="rounded-lg bg-[var(--wos-input)] border border-[var(--wos-border)] p-4 space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <div>
                  <div className="text-sm font-semibold">
                    {user.firstName} {user.lastName}
                  </div>
                  <div className="text-xs text-[var(--wos-muted)]">
                    {user.workProfile?.designation || user.role}
                  </div>
                </div>
                <span className="text-[11px] font-mono px-2 py-0.5 rounded bg-[var(--wos-surface)] border border-[var(--wos-border)] text-[var(--wos-muted)]">
                  {user.workProfile?.employeeCode || user.role.toUpperCase()}
                </span>
              </div>
              <div className="pt-2 border-t border-[var(--wos-border)] flex items-center justify-between text-xs text-[var(--wos-muted)]">
                <span className="flex items-center gap-1.5">
                  <Building2 size={13} className="text-emerald-500" />
                  {user.workProfile?.department || "General"} Dept
                </span>
                <span className="text-emerald-600 dark:text-emerald-400 font-semibold">
                  {openTicketsCount} Active Tickets
                </span>
              </div>
            </div>

            <div className="flex items-center justify-between p-3 rounded-lg bg-[var(--wos-input)] border border-[var(--wos-border)]">
              <div className="flex items-center gap-2.5">
                <Leaf size={15} className="text-emerald-500 shrink-0" />
                <div>
                  <div className="text-xs font-medium">Eco Telemetry Mode</div>
                  <div className="text-[11px] text-[var(--wos-subtle)]">
                    Low-CPU 90s batched sync • {preference === "auto" ? "Auto Day/Night theme" : `${resolvedTheme} theme`}
                  </div>
                </div>
              </div>
              <button
                onClick={() => setEcoMode(!ecoMode)}
                className={`px-2.5 py-1 rounded-md text-[11px] font-semibold border transition ${
                  ecoMode
                    ? "bg-emerald-500/15 text-emerald-700 dark:text-emerald-400 border-emerald-500/30"
                    : "bg-[var(--wos-surface)] text-[var(--wos-muted)] border-[var(--wos-border)]"
                }`}
              >
                {ecoMode ? "Enabled" : "Standard"}
              </button>
            </div>

            <div className="space-y-2.5">
              <button
                onClick={handleClockIn}
                disabled={clockingIn}
                className="w-full flex items-center justify-center gap-2 py-2.5 px-4 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold transition disabled:opacity-60"
              >
                {clockingIn ? <Loader2 size={14} className="animate-spin" /> : <Play size={14} />}
                Clock In & Open Workspace
              </button>
              {isManagerOrAdmin && (
                <Link
                  href="/admin/workforce"
                  className="w-full flex items-center justify-center gap-2 py-2 px-4 rounded-lg bg-[var(--wos-hover)] hover:bg-[var(--wos-input)] border border-[var(--wos-border)] text-xs font-medium text-[var(--wos-muted)] transition"
                >
                  <Crown size={13} className="text-emerald-500" /> Open Admin Command Center
                </Link>
              )}
            </div>
          </div>
        </div>
      </div>
    );
  }

  const navApps: { id: AppId; label: string; icon: any; badge?: number }[] = [
    {
      id: "kanban",
      label: "Task Board",
      icon: Layers,
      badge: tasks.filter((t) => t.status !== "done").length,
    },
    { id: "studio", label: "Work Studio", icon: Code2 },
    { id: "browser", label: "Google", icon: Globe },
    { id: "chat", label: "Team Channels", icon: MessageSquare },
    { id: "attendance", label: "Attendance & EOD", icon: CalendarClock },
    ...(isManagerOrAdmin ? [{ id: "manager" as AppId, label: "Command Center", icon: Crown }] : []),
  ];

  const initials = `${user.firstName?.[0] || ""}${user.lastName?.[0] || ""}`.toUpperCase();

  return (
    <div
      data-wos-theme={resolvedTheme}
      className={`${rootClass} h-screen w-full bg-[var(--wos-bg)] text-[var(--wos-text)] flex flex-col overflow-hidden transition-colors`}
    >
      {/* Random MNC Presence Ping Modal */}
      {session?.presenceCheck?.pending && (
        <div className="fixed inset-0 z-[200] bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-[var(--wos-surface)] border border-emerald-500/35 rounded-xl p-6 max-w-sm w-full space-y-4 shadow-2xl">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-emerald-500/15 border border-emerald-500/30 flex items-center justify-center text-emerald-500 shrink-0">
                <Bell size={18} />
              </div>
              <div>
                <h3 className="text-sm font-semibold">Presence Verification</h3>
                <p className="text-xs text-[var(--wos-muted)]">
                  Manager requested a quick active-shift check.
                </p>
              </div>
            </div>
            <button
              onClick={handlePresenceAck}
              className="w-full py-2.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold transition"
            >
              Confirm I&apos;m Active
            </button>
          </div>
        </div>
      )}

      {/* Top Enterprise Header */}
      <header className="h-12 shrink-0 bg-[var(--wos-surface)] border-b border-[var(--wos-border)] px-3 sm:px-4 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2.5 min-w-0">
          <button
            onClick={() => setSidebarCollapsed(!sidebarCollapsed)}
            className="hidden md:flex p-1.5 rounded-md text-[var(--wos-muted)] hover:text-[var(--wos-text)] hover:bg-[var(--wos-hover)] transition"
            title="Toggle Sidebar"
          >
            {sidebarCollapsed ? <PanelLeftOpen size={15} /> : <PanelLeftClose size={15} />}
          </button>

          <div className="flex items-center gap-2 truncate">
            <span className="font-bold text-sm tracking-tight">
              WEBORY{" "}
              <span className="bg-clip-text text-transparent bg-gradient-to-r from-green-500 to-emerald-600">
                SKILLS
              </span>
            </span>
            <span className="hidden sm:inline text-[var(--wos-subtle)]">/</span>
            <span className="hidden sm:inline text-xs font-medium text-[var(--wos-muted)] truncate">
              {APP_TITLES[activeApp]}
            </span>
            {activeTask && (
              <span className="hidden lg:inline text-[11px] font-mono px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border border-emerald-500/20">
                {activeTask.ticketKey}
              </span>
            )}
          </div>
        </div>

        {/* Right Telemetry + Theme Switcher */}
        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
          <ThemeModeSwitcher
            preference={preference}
            resolvedTheme={resolvedTheme}
            onChange={setPreference}
            compact
          />

          <span
            className={`inline-flex items-center gap-1.5 text-[11px] font-semibold px-2 py-1 rounded-md border ${liveColor}`}
          >
            <span
              className={`w-1.5 h-1.5 rounded-full ${
                liveLabel === "LIVE"
                  ? "bg-emerald-500"
                  : liveLabel === "IDLE"
                  ? "bg-amber-500"
                  : "bg-zinc-400"
              }`}
            />
            {liveLabel}
          </span>

          <div className="hidden md:flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-[var(--wos-input)] border border-[var(--wos-border)] text-xs font-mono tabular-nums">
            <Clock size={12} className="text-emerald-500" />
            <span>{formatHMS(localActiveTick)}</span>
          </div>

          <div className="hidden lg:flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-[var(--wos-input)] border border-[var(--wos-border)] text-xs tabular-nums text-[var(--wos-muted)]">
            <ShieldCheck size={12} className="text-emerald-500" />
            <span>{session?.focusScore ?? 100}%</span>
          </div>

          <button
            onClick={() => {
              setEcoMode(!ecoMode);
              toast.success(!ecoMode ? "Eco Mode enabled (90s sync)" : "Standard Mode enabled (45s sync)");
            }}
            className={`hidden sm:flex items-center gap-1 px-2 py-1 rounded-md text-[11px] font-medium border transition ${
              ecoMode
                ? "bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border-emerald-500/25"
                : "bg-[var(--wos-input)] text-[var(--wos-muted)] border-[var(--wos-border)]"
            }`}
            title="Toggle Eco Sync Mode"
          >
            <Leaf size={12} />
            <span>{ecoMode ? "Eco" : "Std"}</span>
          </button>

          <button
            onClick={handleToggleBreak}
            className={`flex items-center gap-1 px-2.5 py-1 rounded-md text-[11px] font-medium border transition ${
              isBreak
                ? "bg-emerald-600 text-white border-emerald-500"
                : "bg-[var(--wos-input)] hover:bg-[var(--wos-hover)] text-[var(--wos-text)] border-[var(--wos-border)]"
            }`}
          >
            {isBreak ? <Play size={11} /> : <Coffee size={11} />}
            <span>{isBreak ? "Resume" : "Break"}</span>
          </button>

          <button
            onClick={() => setActiveApp("attendance")}
            className="flex items-center gap-1 px-2.5 py-1 rounded-md bg-rose-500/10 hover:bg-rose-500/20 border border-rose-500/25 text-rose-600 dark:text-rose-400 text-[11px] font-medium transition"
          >
            <LogOut size={11} />
            <span className="hidden sm:inline">EOD</span>
          </button>
        </div>
      </header>

      {/* Main Body */}
      <div className="flex-1 flex min-h-0 overflow-hidden">
        <aside
          className={`hidden md:flex flex-col shrink-0 bg-[var(--wos-surface)] border-r border-[var(--wos-border)] transition-all duration-200 ${
            sidebarCollapsed ? "w-16" : "w-56"
          }`}
        >
          <div className="p-3 border-b border-[var(--wos-border)]">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-lg bg-emerald-500/15 border border-emerald-500/30 text-emerald-600 dark:text-emerald-400 text-xs font-bold flex items-center justify-center shrink-0">
                {initials}
              </div>
              {!sidebarCollapsed && (
                <div className="min-w-0">
                  <div className="text-xs font-semibold truncate">
                    {user.firstName} {user.lastName}
                  </div>
                  <div className="text-[10px] text-[var(--wos-muted)] truncate">
                    {user.workProfile?.department || "General"} •{" "}
                    <span className="uppercase">{user.role}</span>
                  </div>
                </div>
              )}
            </div>
          </div>

          <nav className="flex-1 p-2 space-y-1 overflow-y-auto">
            {navApps.map((app) => {
              const Icon = app.icon;
              const isSelected = activeApp === app.id;
              return (
                <button
                  key={app.id}
                  onClick={() => setActiveApp(app.id)}
                  title={sidebarCollapsed ? app.label : undefined}
                  className={`w-full flex items-center justify-between gap-2 px-2.5 py-2 rounded-lg text-xs font-medium transition ${
                    isSelected
                      ? "bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border border-emerald-500/25"
                      : "text-[var(--wos-muted)] hover:text-[var(--wos-text)] hover:bg-[var(--wos-hover)] border border-transparent"
                  }`}
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <Icon size={15} className="shrink-0" />
                    {!sidebarCollapsed && <span className="truncate">{app.label}</span>}
                  </div>
                  {!sidebarCollapsed && app.badge !== undefined && app.badge > 0 && (
                    <span className="text-[10px] font-semibold px-1.5 py-0.5 rounded bg-[var(--wos-input)] border border-[var(--wos-border)] text-[var(--wos-muted)] tabular-nums">
                      {app.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>

          {!sidebarCollapsed && (
            <div className="p-3 border-t border-[var(--wos-border)] text-[11px] text-[var(--wos-subtle)] flex items-center justify-between">
              <span>{user.workProfile?.employeeCode || "WBR-OS"}</span>
              <span className="font-mono">{nowClock}</span>
            </div>
          )}
        </aside>

        <main className="flex-1 overflow-y-auto p-3 sm:p-5 bg-[var(--wos-bg)]">
          {isBreak && (
            <div className="mb-4 px-4 py-2.5 rounded-lg bg-[var(--wos-surface)] border border-[var(--wos-border)] flex items-center justify-between gap-3">
              <div className="flex items-center gap-2 text-xs text-[var(--wos-muted)]">
                <Coffee size={14} className="text-amber-500" />
                <span>Shift paused on break. Click Resume when you are back at your desk.</span>
              </div>
              <button
                onClick={handleToggleBreak}
                className="px-3 py-1 rounded-md bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold"
              >
                Resume
              </button>
            </div>
          )}

          {activeApp === "kanban" && (
            <KanbanBoardApp
              tasks={tasks}
              activeTaskId={activeTask?._id || null}
              departmentFilter={user.workProfile?.department || "General"}
              onUpdateStatus={handleUpdateTaskStatus}
              onOpenTask={(task) => {
                setActiveTask(task);
                setActiveApp("studio");
                flushHeartbeat();
              }}
            />
          )}

          {activeApp === "studio" && (
            <WorkspaceApp
              task={activeTask}
              session={session}
              ecoMode={ecoMode}
              isLight={isLight}
              onTaskUpdated={(updated) => {
                setActiveTask(updated);
                setTasks((prev) => prev.map((t) => (t._id === updated._id ? updated : t)));
              }}
              onSelectTaskPrompt={() => setActiveApp("kanban")}
            />
          )}

          {activeApp === "browser" && <BrowserApp />}

          {activeApp === "chat" && <TeamChatApp user={user} ecoMode={ecoMode} />}

          {activeApp === "attendance" && (
            <AttendanceEODApp
              session={session}
              history={history}
              onClockOutEOD={handleClockOutEOD}
            />
          )}

          {activeApp === "manager" && <ManagerPortalApp role={user.role} embedded />}
        </main>
      </div>

      {/* Mobile Bottom Tab Bar */}
      <nav className="md:hidden shrink-0 bg-[var(--wos-surface)] border-t border-[var(--wos-border)] px-2 py-1.5 flex items-center justify-around">
        {navApps.map((app) => {
          const Icon = app.icon;
          const isSelected = activeApp === app.id;
          return (
            <button
              key={app.id}
              onClick={() => setActiveApp(app.id)}
              className={`flex flex-col items-center gap-0.5 px-2.5 py-1 rounded-lg text-[10px] font-medium transition ${
                isSelected ? "text-emerald-600 dark:text-emerald-400" : "text-[var(--wos-muted)]"
              }`}
            >
              <Icon size={16} />
              <span className="truncate max-w-[64px]">{app.label.split(" ")[0]}</span>
            </button>
          );
        })}
      </nav>
    </div>
  );
}
