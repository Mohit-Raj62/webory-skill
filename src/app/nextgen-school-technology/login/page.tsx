"use client";

import { useState, useEffect, useRef, Suspense } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useAuth } from "@/components/auth/session-provider";
import { SchoolAuthShell } from "@/components/schools/SchoolAuthShell";
import {
  Mail,
  Lock,
  Eye,
  EyeOff,
  Shield,
  ArrowRight,
  Loader2,
  CheckCircle2,
} from "lucide-react";

function SchoolLoginInner() {
  const [loginMethod, setLoginMethod] = useState<"password" | "otp">("password");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [otp, setOtp] = useState(["", "", "", "", "", ""]);
  const [timer, setTimer] = useState(0);
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [otpSent, setOtpSent] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [require2FA, setRequire2FA] = useState(false);
  const [tempToken, setTempToken] = useState("");

  const otpRefs = [
    useRef<HTMLInputElement>(null),
    useRef<HTMLInputElement>(null),
    useRef<HTMLInputElement>(null),
    useRef<HTMLInputElement>(null),
    useRef<HTMLInputElement>(null),
    useRef<HTMLInputElement>(null),
  ];

  const router = useRouter();
  const { refreshAuth } = useAuth();
  const searchParams = useSearchParams();

  useEffect(() => {
    if (searchParams.get("signup") === "success") {
      setSuccess("Account created successfully! Sign in below to enter your Webory & Next Gen portal.");
    }
    const err = searchParams.get("error");
    if (err) {
      const errorMap: Record<string, string> = {
        oauth_failed: "Authentication failed. Please try again.",
        oauth_not_configured: "Server configuration error. Please contact support.",
        oauth_token_failed: "Failed to verify account with provider.",
        no_email: "Your account has no email address associated.",
        oauth_callback_failed: "Login failed during callback. Please try again.",
      };
      setError(errorMap[err] || "An error occurred during login.");
    }
  }, [searchParams]);

  useEffect(() => {
    if (timer <= 0) return;
    const t = setTimeout(() => setTimer((v) => v - 1), 1000);
    return () => clearTimeout(t);
  }, [timer]);

  const routeAfterLogin = (role?: string) => {
    const redirectTo =
      searchParams.get("redirect") || searchParams.get("callbackUrl");
    if (role === "admin" || role === "superadmin") {
      router.push("/admin");
    } else if (role === "teacher") {
      router.push("/teacher");
    } else if (
      redirectTo &&
      redirectTo.startsWith("/") &&
      !redirectTo.startsWith("/work-os")
    ) {
      router.push(redirectTo);
    } else {
      router.push("/dashboard");
    }
  };

  const handlePasswordLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    setSuccess("");

    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Login failed");

      if (data.require2FASetup) {
        document.cookie = `token=${data.tempToken}; path=/`;
        router.push("/auth/setup-2fa");
        return;
      }

      if (data.require2FA) {
        setRequire2FA(true);
        setTempToken(data.tempToken);
        setSuccess(
          data.twoFactorMethod === "email"
            ? "We've sent a verification code to your email."
            : "Enter your 6-digit 2FA code to continue."
        );
        return;
      }

      await refreshAuth();
      router.refresh();
      routeAfterLogin(data.user?.role);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Login failed");
    } finally {
      setLoading(false);
    }
  };

  const handleVerify2FA = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    const codeString = otp.join("");
    if (codeString.length !== 6) {
      setError("Please enter the full 6-digit code.");
      setLoading(false);
      return;
    }
    try {
      const res = await fetch("/api/auth/login/verify-2fa", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ tempToken, code: codeString }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Invalid 2FA code");

      await refreshAuth();
      router.refresh();
      routeAfterLogin(data.user?.role);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Verification failed");
    } finally {
      setLoading(false);
    }
  };

  const handleSendOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    setSuccess("");
    try {
      const res = await fetch("/api/auth/send-otp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to send OTP");

      setOtpSent(true);
      setTimer(60);
      setSuccess("OTP sent to your email! Please check your inbox.");
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Could not send OTP");
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    const otpString = otp.join("");
    if (otpString.length !== 6) {
      setError("Please enter the full 6-digit code.");
      setLoading(false);
      return;
    }
    try {
      const res = await fetch("/api/auth/verify-otp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, otp: otpString }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Invalid OTP");

      await refreshAuth();
      router.refresh();
      routeAfterLogin(data.user?.role);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "OTP verification failed");
    } finally {
      setLoading(false);
    }
  };

  const handleOtpChange = (index: number, value: string) => {
    if (value && !/^\d+$/.test(value)) return;
    const next = [...otp];
    if (value.length > 1) {
      const chars = value.slice(0, 6).split("");
      for (let i = 0; i < 6; i++) {
        if (chars[i]) next[i] = chars[i];
      }
      setOtp(next);
      const emptyIdx = next.findIndex((v) => v === "");
      otpRefs[emptyIdx === -1 ? 5 : emptyIdx].current?.focus();
    } else {
      next[index] = value;
      setOtp(next);
      if (value && index < 5) otpRefs[index + 1].current?.focus();
    }
  };

  const handleOtpKeyDown = (index: number, e: React.KeyboardEvent) => {
    if (e.key === "Backspace" && !otp[index] && index > 0) {
      otpRefs[index - 1].current?.focus();
    }
  };

  return (
    <SchoolAuthShell mode="login">
      <div className="space-y-5">
        <div>
          <span className="text-[11px] font-extrabold uppercase tracking-wider text-[#145C43] dark:text-[#8CD4B8]">
            Webory Connected Student Portal
          </span>
          <h1 className="text-2xl sm:text-3xl font-black text-[#253B35] dark:text-white tracking-tight mt-1">
            Sign in to Next Gen
          </h1>
          <p className="text-xs sm:text-sm text-[#4E635D] dark:text-[#A9C2B8] mt-1">
            Use your Webory Skills account to access courses, labs, and certificates.
          </p>
        </div>

        {error && (
          <div className="rounded-xl border border-rose-300 dark:border-rose-800 bg-rose-50 dark:bg-rose-950/40 px-4 py-3 text-xs sm:text-sm font-medium text-rose-700 dark:text-rose-300">
            {error}
          </div>
        )}

        {success && (
          <div className="rounded-xl border border-[#145C43]/30 bg-[#F3F6F4] dark:bg-[#10261E] px-4 py-3 text-xs sm:text-sm font-semibold text-[#145C43] dark:text-[#8CD4B8] flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            <span>{success}</span>
          </div>
        )}

        {require2FA ? (
          <form onSubmit={handleVerify2FA} className="space-y-4">
            <div className="flex items-center gap-2 text-sm font-bold text-[#253B35] dark:text-white">
              <Shield className="w-4 h-4 text-[#145C43] dark:text-[#8CD4B8]" />
              Two-Factor Verification
            </div>
            <div className="grid grid-cols-6 gap-2">
              {otp.map((digit, i) => (
                <input
                  key={i}
                  ref={otpRefs[i]}
                  type="text"
                  inputMode="numeric"
                  maxLength={6}
                  value={digit}
                  onChange={(e) => handleOtpChange(i, e.target.value)}
                  onKeyDown={(e) => handleOtpKeyDown(i, e)}
                  className="h-12 text-center font-bold text-lg rounded-xl border border-[#DCE5E0] dark:border-[#1E3B31] bg-[#F3F6F4] dark:bg-[#0A1712] text-[#253B35] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#145C43]"
                />
              ))}
            </div>
            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 rounded-xl bg-[#145C43] hover:bg-[#0F4633] disabled:opacity-60 text-white font-bold text-sm flex items-center justify-center gap-2"
            >
              {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : "Verify & Continue"}
            </button>
          </form>
        ) : (
          <>
            {/* Method Tabs */}
            <div className="grid grid-cols-2 gap-1.5 p-1 rounded-xl bg-[#F3F6F4] dark:bg-[#0A1712] border border-[#DCE5E0] dark:border-[#1E3B31]">
              <button
                type="button"
                onClick={() => {
                  setLoginMethod("password");
                  setError("");
                }}
                className={`py-2 rounded-lg text-xs font-bold transition-colors ${
                  loginMethod === "password"
                    ? "bg-[#145C43] text-white"
                    : "text-[#4E635D] dark:text-[#A9C2B8]"
                }`}
              >
                Password Login
              </button>
              <button
                type="button"
                onClick={() => {
                  setLoginMethod("otp");
                  setError("");
                }}
                className={`py-2 rounded-lg text-xs font-bold transition-colors ${
                  loginMethod === "otp"
                    ? "bg-[#145C43] text-white"
                    : "text-[#4E635D] dark:text-[#A9C2B8]"
                }`}
              >
                Email OTP Login
              </button>
            </div>

            {loginMethod === "password" ? (
              <form onSubmit={handlePasswordLogin} className="space-y-4">
                <div>
                  <label className="block text-xs font-bold text-[#253B35] dark:text-[#E2ECE7] mb-1.5">
                    Email Address
                  </label>
                  <div className="relative">
                    <Mail className="w-4 h-4 text-[#7D918B] absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="student@example.com"
                      className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-[#DCE5E0] dark:border-[#1E3B31] bg-[#F3F6F4] dark:bg-[#0A1712] text-sm text-[#253B35] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#145C43]"
                    />
                  </div>
                </div>

                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <label className="block text-xs font-bold text-[#253B35] dark:text-[#E2ECE7]">
                      Password
                    </label>
                    <Link
                      href="/forgot-password"
                      className="text-xs font-semibold text-[#145C43] dark:text-[#8CD4B8] hover:underline"
                    >
                      Forgot password?
                    </Link>
                  </div>
                  <div className="relative">
                    <Lock className="w-4 h-4 text-[#7D918B] absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      type={showPassword ? "text" : "password"}
                      required
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="Enter your password"
                      className="w-full pl-10 pr-10 py-2.5 rounded-xl border border-[#DCE5E0] dark:border-[#1E3B31] bg-[#F3F6F4] dark:bg-[#0A1712] text-sm text-[#253B35] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#145C43]"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((v) => !v)}
                      aria-label="Toggle password visibility"
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-[#7D918B] hover:text-[#253B35]"
                    >
                      {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full py-3 rounded-xl bg-[#145C43] hover:bg-[#0F4633] disabled:opacity-60 text-white font-bold text-sm inline-flex items-center justify-center gap-2 transition-colors"
                >
                  {loading ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" /> Signing In...
                    </>
                  ) : (
                    <>
                      Sign In <ArrowRight className="w-4 h-4" />
                    </>
                  )}
                </button>
              </form>
            ) : !otpSent ? (
              <form onSubmit={handleSendOtp} className="space-y-4">
                <div>
                  <label className="block text-xs font-bold text-[#253B35] dark:text-[#E2ECE7] mb-1.5">
                    Registered Email Address
                  </label>
                  <div className="relative">
                    <Mail className="w-4 h-4 text-[#7D918B] absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="student@example.com"
                      className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-[#DCE5E0] dark:border-[#1E3B31] bg-[#F3F6F4] dark:bg-[#0A1712] text-sm text-[#253B35] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#145C43]"
                    />
                  </div>
                </div>
                <button
                  type="submit"
                  disabled={loading}
                  className="w-full py-3 rounded-xl bg-[#145C43] hover:bg-[#0F4633] disabled:opacity-60 text-white font-bold text-sm inline-flex items-center justify-center gap-2 transition-colors"
                >
                  {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : "Send Login OTP"}
                </button>
              </form>
            ) : (
              <form onSubmit={handleVerifyOtp} className="space-y-4">
                <div className="grid grid-cols-6 gap-2">
                  {otp.map((digit, i) => (
                    <input
                      key={i}
                      ref={otpRefs[i]}
                      type="text"
                      inputMode="numeric"
                      maxLength={6}
                      value={digit}
                      onChange={(e) => handleOtpChange(i, e.target.value)}
                      onKeyDown={(e) => handleOtpKeyDown(i, e)}
                      className="h-12 text-center font-bold text-lg rounded-xl border border-[#DCE5E0] dark:border-[#1E3B31] bg-[#F3F6F4] dark:bg-[#0A1712] text-[#253B35] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#145C43]"
                    />
                  ))}
                </div>
                <button
                  type="submit"
                  disabled={loading}
                  className="w-full py-3 rounded-xl bg-[#145C43] hover:bg-[#0F4633] disabled:opacity-60 text-white font-bold text-sm inline-flex items-center justify-center gap-2 transition-colors"
                >
                  {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : "Verify OTP & Sign In"}
                </button>
                <div className="flex items-center justify-between text-xs text-[#4E635D] dark:text-[#A9C2B8]">
                  <button
                    type="button"
                    onClick={() => setOtpSent(false)}
                    className="hover:underline font-semibold"
                  >
                    Change email
                  </button>
                  <span>{timer > 0 ? `Resend in ${timer}s` : "Ready to resend"}</span>
                </div>
              </form>
            )}

            {/* OAuth Connected to Webory Auth */}
            <div className="flex items-center gap-3 pt-1">
              <div className="h-px flex-1 bg-[#DCE5E0] dark:bg-[#1E3B31]" />
              <span className="text-[11px] uppercase tracking-wider font-bold text-[#7D918B]">
                Or continue with
              </span>
              <div className="h-px flex-1 bg-[#DCE5E0] dark:bg-[#1E3B31]" />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => (window.location.href = "/api/auth/google")}
                className="flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl border border-[#DCE5E0] dark:border-[#1E3B31] bg-[#FFFFFF] dark:bg-[#0A1712] hover:border-[#145C43] text-sm font-bold text-[#253B35] dark:text-white transition-colors"
              >
                Google
              </button>
              <button
                type="button"
                onClick={() => (window.location.href = "/api/auth/github")}
                className="flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl bg-[#253B35] hover:bg-[#1B2C27] text-sm font-bold text-white transition-colors"
              >
                GitHub
              </button>
            </div>
          </>
        )}

        <p className="text-center text-xs sm:text-sm text-[#4E635D] dark:text-[#A9C2B8] pt-1">
          New to Webory Skills &amp; Next Gen?{" "}
          <Link
            href="/nextgen-school-technology/signup"
            className="font-extrabold text-[#145C43] dark:text-[#8CD4B8] hover:underline"
          >
            Create Student Account
          </Link>
        </p>
      </div>
    </SchoolAuthShell>
  );
}

export default function SchoolLoginPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-[#F3F6F4]" />}>
      <SchoolLoginInner />
    </Suspense>
  );
}
