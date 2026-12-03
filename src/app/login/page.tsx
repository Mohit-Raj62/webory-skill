"use client";

import { AuthLayout } from "@/components/auth/AuthLayout";
import { OAuthButtons } from "@/components/auth/OAuthButtons";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { useState, useEffect, Suspense, useRef } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Eye, EyeOff, Lock, Mail, Shield, ArrowRight, Loader2, CheckCircle2 } from "lucide-react";
import { useAuth } from "@/components/auth/session-provider";
import { motion } from "framer-motion";

function LoginContent() {
    const [loginMethod, setLoginMethod] = useState < "password" | "otp" > ("password");
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [otp, setOtp] = useState(["", "", "", "", "", ""]);
    const [timer, setTimer] = useState(0);
    const [showPassword, setShowPassword] = useState(false);
    const [loading, setLoading] = useState(false);
    const [otpSent, setOtpSent] = useState(false);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");
    const [focusedField, setFocusedField] = useState<string | null>(null);
    const [require2FA, setRequire2FA] = useState(false);
    const [tempToken, setTempToken] = useState("");
    const otpRefs = [
        useRef<HTMLInputElement>(null),
        useRef<HTMLInputElement>(null),
        useRef<HTMLInputElement>(null),
        useRef<HTMLInputElement>(null),
        useRef<HTMLInputElement>(null),
        useRef<HTMLInputElement>(null)
    ];

    const router = useRouter();
    const { refreshAuth } = useAuth();
    const searchParams = useSearchParams();

    useEffect(() => {
        const errorParam = searchParams.get("error");
        if (errorParam) {
            const errorMap: { [key: string]: string } = {
                oauth_failed: "Authentication failed. Please try again.",
                oauth_not_configured: "Server configuration error. Please contact support.",
                oauth_token_failed: "Failed to verify account with provider.",
                no_email: "Your account has no email address associated.",
                oauth_callback_failed: "Login failed during callback. Please try again.",
            };
            setError(errorMap[errorParam] || "An error occurred during login.");
        }
    }, [searchParams]);

    const handlePasswordLogin = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        setError("");

        try {
            const res = await fetch("/api/auth/login", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ email, password }),
            });

            const data = await res.json();

            if (!res.ok) {
                throw new Error(data.error || "Login failed");
            }

            if (data.require2FASetup) {
                // Set the token temporarily so the setup page can use it for API calls
                document.cookie = `token=${data.tempToken}; path=/`;
                router.push("/auth/setup-2fa");
                return;
            }

            if (data.require2FA) {
                setRequire2FA(true);
                setTempToken(data.tempToken);
                setSuccess(data.twoFactorMethod === "email" ? "We've sent a code to your email. Please enter it below." : "Please enter your 2FA code or a recovery code to continue.");
                return;
            }

            await refreshAuth();
            router.refresh();

            const redirectTo = searchParams.get("redirect");
            if (data.user.role === "admin" || data.user.role === "superadmin") {
                router.push("/admin");
            } else if (data.user.role === "teacher") {
                router.push("/teacher");
            } else if (redirectTo && redirectTo.startsWith("/") && !redirectTo.startsWith("/work-os")) {
                router.push(redirectTo);
            } else {
                router.push("/profile");
            }
        } catch (err: any) {
            setError(err.message);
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

            if (!res.ok) {
                throw new Error(data.error || "Invalid 2FA code");
            }

            await refreshAuth();
            router.refresh();

            const redirectTo = searchParams.get("redirect");
            if (data.user.role === "admin" || data.user.role === "superadmin") {
                router.push("/admin");
            } else if (data.user.role === "teacher") {
                router.push("/teacher");
            } else if (redirectTo && redirectTo.startsWith("/") && !redirectTo.startsWith("/work-os")) {
                router.push(redirectTo);
            } else {
                router.push("/profile");
            }
        } catch (err: any) {
            setError(err.message);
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

            if (!res.ok) {
                throw new Error(data.error || "Failed to send OTP");
            }

            setOtpSent(true);
            setSuccess("OTP sent to your email! Check your inbox.");
        } catch (err: any) {
            setError(err.message);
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

            if (!res.ok) {
                throw new Error(data.error || "Invalid OTP");
            }

            await refreshAuth();
            router.refresh();

            const redirectTo = searchParams.get("redirect");
            if (data.user.role === "admin" || data.user.role === "superadmin") {
                router.push("/admin");
            } else if (data.user.role === "teacher") {
                router.push("/teacher");
            } else if (redirectTo && redirectTo.startsWith("/") && !redirectTo.startsWith("/work-os")) {
                router.push(redirectTo);
            } else {
                router.push("/profile");
            }
        } catch (err: any) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    const handleOtpChange = (index: number, value: string) => {
        // Only allow numbers
        if (value && !/^\d+$/.test(value)) return;

        const newOtp = [...otp];
        // Handle multi-digit input (paste)
        if (value.length > 1) {
            const pastedValue = value.slice(0, 6).split("");
            for (let i = 0; i < 6; i++) {
                if (pastedValue[i]) newOtp[i] = pastedValue[i];
            }
            setOtp(newOtp);
            // Focus last filled box or next empty one
            const nextIdx = Math.min(newOtp.findIndex(v => v === "") === -1 ? 5 : newOtp.findIndex(v => v === ""), 5);
            otpRefs[nextIdx].current?.focus();
        } else {
            newOtp[index] = value;
            setOtp(newOtp);
            if (value && index < 5) {
                otpRefs[index + 1].current?.focus();
            }
        }
    };

    const handleKeyDown = (index: number, e: React.KeyboardEvent<HTMLInputElement>) => {
        if (e.key === "Backspace" && !otp[index] && index > 0) {
            otpRefs[index - 1].current?.focus();
        } else if (e.key === "ArrowLeft" && index > 0) {
            otpRefs[index - 1].current?.focus();
        } else if (e.key === "ArrowRight" && index < 5) {
            otpRefs[index + 1].current?.focus();
        }
    };

    useEffect(() => {
        let interval: NodeJS.Timeout;
        if (timer > 0) {
            interval = setInterval(() => {
                setTimer((prev) => prev - 1);
            }, 1000);
        }
        return () => clearInterval(interval);
    }, [timer]);

    const startTimer = () => setTimer(60);

    const originalHandleSendOtp = handleSendOtp;
    const wrappedHandleSendOtp = async (e: React.FormEvent) => {
        await originalHandleSendOtp(e);
        if (!error) startTimer();
    };

    const renderOtpInputs = () => (
        <div className="w-full max-w-[340px] mx-auto flex justify-center items-center gap-2 sm:gap-3">
            {[[0, 1, 2], [3, 4, 5]].map((group, groupIdx) => (
                <div key={groupIdx} className="contents">
                    {groupIdx === 1 && (
                        <div className="w-2 sm:w-2.5 h-0.5 bg-white/20 rounded-full shrink-0" />
                    )}
                    <div className="flex flex-1 gap-1.5 sm:gap-2">
                        {group.map((idx) => (
                            <input
                                key={idx}
                                ref={otpRefs[idx]}
                                type="text"
                                inputMode="numeric"
                                maxLength={1}
                                value={otp[idx]}
                                onChange={(e) => handleOtpChange(idx, e.target.value)}
                                onKeyDown={(e) => handleKeyDown(idx, e)}
                                onFocus={() => setFocusedField(`otp-${idx}`)}
                                onBlur={() => setFocusedField(null)}
                                className={`flex-1 min-w-0 max-w-[46px] h-12 sm:h-14 text-lg sm:text-xl font-bold bg-[#06080c] border rounded-xl text-white outline-none transition-all duration-200 text-center selection:bg-blue-500/40 ${
                                    otp[idx]
                                        ? "border-blue-500/70 bg-blue-500/[0.04]"
                                        : focusedField === `otp-${idx}`
                                            ? "border-blue-500 ring-2 ring-blue-500/20"
                                            : "border-white/10 hover:border-white/20"
                                }`}
                            />
                        ))}
                    </div>
                </div>
            ))}
        </div>
    );

    return (
        <AuthLayout mode="login">
            <div>
                <div className="mb-5 sm:mb-6 text-center sm:text-left">
                    <h1 className="text-xl min-[400px]:text-2xl sm:text-3xl font-bold text-white tracking-tight">Welcome back</h1>
                    <p className="text-zinc-400 text-xs sm:text-sm mt-1">Log in to continue your journey with Webory</p>
                </div>

                {/* Login Method Toggle */}
                {!require2FA && (
                    <div className="grid grid-cols-2 gap-1.5 mb-5 sm:mb-6 p-1 bg-[#06080c] rounded-xl border border-white/10">
                        <button
                            type="button"
                            onClick={() => {
                                setLoginMethod("password");
                                setError("");
                                setSuccess("");
                                setOtpSent(false);
                                setOtp(["", "", "", "", "", ""]);
                            }}
                            className={`h-10 sm:h-9 rounded-lg text-xs sm:text-sm font-medium transition-all duration-200 flex items-center justify-center gap-1.5 ${loginMethod === "password"
                                ? "bg-white/[0.08] text-white border border-white/10 shadow-sm"
                                : "text-zinc-400 hover:text-zinc-200"
                                }`}
                        >
                            <Lock size={14} />
                            Password
                        </button>
                        <button
                            type="button"
                            onClick={() => {
                                setLoginMethod("otp");
                                setError("");
                                setSuccess("");
                                setOtpSent(false);
                                setOtp(["", "", "", "", "", ""]);
                            }}
                            className={`h-10 sm:h-9 rounded-lg text-xs sm:text-sm font-medium transition-all duration-200 flex items-center justify-center gap-1.5 ${loginMethod === "otp"
                                ? "bg-white/[0.08] text-white border border-white/10 shadow-sm"
                                : "text-zinc-400 hover:text-zinc-200"
                                }`}
                        >
                            <Shield size={14} />
                            OTP Login
                        </button>
                    </div>
                )}

                {error && (
                    <motion.div
                        initial={{ opacity: 0, y: -6 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="bg-red-500/10 border border-red-500/25 text-red-300 px-4 py-3 rounded-xl mb-5 text-xs sm:text-sm flex items-center gap-2.5"
                    >
                        <Shield size={15} className="text-red-400 shrink-0" />
                        <span>{error}</span>
                    </motion.div>
                )}

                {success && (
                    <motion.div
                        initial={{ opacity: 0, y: -6 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="bg-emerald-500/10 border border-emerald-500/25 text-emerald-300 px-4 py-3 rounded-xl mb-5 text-xs sm:text-sm flex items-center gap-2.5"
                    >
                        <CheckCircle2 size={15} className="text-emerald-400 shrink-0" />
                        <span>{success}</span>
                    </motion.div>
                )}

                {/* Password Login Form */}
                {!require2FA && loginMethod === "password" && (
                    <form onSubmit={handlePasswordLogin} className="space-y-4">
                        <div className="space-y-1.5">
                            <label className="text-xs font-medium text-zinc-300 block">Email Address</label>
                            <div className={`relative transition-all duration-200 rounded-xl bg-[#06080c] border ${focusedField === 'email' ? 'border-blue-500/70 ring-2 ring-blue-500/15' : 'border-white/10 hover:border-white/20'}`}>
                                <div className="absolute left-3.5 top-1/2 -translate-y-1/2 text-zinc-500">
                                    <Mail size={16} />
                                </div>
                                <input
                                    type="email"
                                    required
                                    value={email}
                                    onFocus={() => setFocusedField('email')}
                                    onBlur={() => setFocusedField(null)}
                                    onChange={(e) => setEmail(e.target.value)}
                                    className="w-full h-12 sm:h-11 bg-transparent border-none pl-10 pr-4 text-white placeholder-zinc-600 focus:outline-none focus:ring-0 text-base sm:text-sm"
                                    placeholder="you@example.com"
                                />
                            </div>
                        </div>

                        <div className="space-y-1.5">
                            <div className="flex justify-between items-center">
                                <label className="text-xs font-medium text-zinc-300">Password</label>
                                <Link href="/forgot-password" className="text-xs text-blue-400 hover:text-blue-300 transition-colors">
                                    Forgot password?
                                </Link>
                            </div>
                            <div className={`relative transition-all duration-200 rounded-xl bg-[#06080c] border ${focusedField === 'password' ? 'border-blue-500/70 ring-2 ring-blue-500/15' : 'border-white/10 hover:border-white/20'}`}>
                                <div className="absolute left-3.5 top-1/2 -translate-y-1/2 text-zinc-500">
                                    <Lock size={16} />
                                </div>
                                <input
                                    type={showPassword ? "text" : "password"}
                                    required
                                    value={password}
                                    onFocus={() => setFocusedField('password')}
                                    onBlur={() => setFocusedField(null)}
                                    onChange={(e) => setPassword(e.target.value)}
                                    className="w-full h-12 sm:h-11 bg-transparent border-none pl-10 pr-10 text-white placeholder-zinc-600 focus:outline-none focus:ring-0 text-base sm:text-sm"
                                    placeholder="••••••••"
                                />
                                <button
                                    type="button"
                                    onClick={() => setShowPassword(!showPassword)}
                                    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-zinc-500 hover:text-zinc-300 p-1.5"
                                >
                                    {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                                </button>
                            </div>
                        </div>

                        <div className="pt-1">
                            <Button
                                type="submit"
                                disabled={loading}
                                className="group w-full h-12 sm:h-11 bg-blue-600 hover:bg-blue-500 text-white border border-blue-500/40 shadow-[0_1px_2px_rgba(0,0,0,0.3),inset_0_1px_0_rgba(255,255,255,0.18)] text-sm font-semibold rounded-xl transition-all duration-200 active:scale-[0.99]"
                            >
                                {loading ? (
                                    <span className="flex items-center justify-center gap-2">
                                        <Loader2 className="animate-spin" size={16} /> Logging in...
                                    </span>
                                ) : (
                                    <span className="flex items-center justify-center gap-2">
                                        Log In
                                        <ArrowRight size={15} className="text-blue-100 group-hover:translate-x-0.5 transition-transform duration-200" />
                                    </span>
                                )}
                            </Button>
                        </div>
                    </form>
                )}

                {/* 2FA Verification Form */}
                {require2FA && (
                    <form onSubmit={handleVerify2FA} className="space-y-6">
                        <div className="space-y-6">
                            <div className="text-center">
                                <p className="text-[11px] text-zinc-400 mb-2 uppercase tracking-wider font-semibold">Two-Factor Authentication</p>
                                <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/[0.04] border border-white/10">
                                    <Shield size={13} className="text-blue-400" />
                                    <span className="text-xs text-zinc-200 font-medium">Enter 6-digit Authenticator Code</span>
                                </div>
                            </div>

                            {renderOtpInputs()}

                            <div className="space-y-3 pt-1">
                                <Button
                                    type="submit"
                                    disabled={loading || otp.some(v => !v)}
                                    className="group w-full h-12 sm:h-11 bg-emerald-600 hover:bg-emerald-500 text-white border border-emerald-500/40 shadow-[0_1px_2px_rgba(0,0,0,0.3),inset_0_1px_0_rgba(255,255,255,0.18)] text-sm font-semibold rounded-xl transition-all duration-200 active:scale-[0.99] disabled:opacity-45"
                                >
                                    {loading ? (
                                        <span className="flex items-center justify-center gap-2">
                                            <Loader2 className="animate-spin" size={16} /> Verifying...
                                        </span>
                                    ) : (
                                        <span className="flex items-center justify-center gap-2">
                                            Verify Code <ArrowRight className="group-hover:translate-x-0.5 transition-transform duration-200" size={15} />
                                        </span>
                                    )}
                                </Button>
                                <div className="text-center">
                                    <button type="button" onClick={() => setRequire2FA(false)} className="text-zinc-400 hover:text-zinc-200 text-xs font-medium transition-colors">
                                        Cancel and go back
                                    </button>
                                </div>
                            </div>
                        </div>
                    </form>
                )}

                {/* OTP Login Form */}
                {!require2FA && loginMethod === "otp" && (
                    <div className="space-y-5">
                        {!otpSent ? (
                            <form onSubmit={handleSendOtp} className="space-y-4">
                                <div className="space-y-1.5">
                                    <label className="text-xs font-medium text-zinc-300 block">Email Address</label>
                                    <div className={`relative transition-all duration-200 rounded-xl bg-[#06080c] border ${focusedField === 'email-otp' ? 'border-blue-500/70 ring-2 ring-blue-500/15' : 'border-white/10 hover:border-white/20'}`}>
                                        <div className="absolute left-3.5 top-1/2 -translate-y-1/2 text-zinc-500">
                                            <Mail size={16} />
                                        </div>
                                        <input
                                            type="email"
                                            required
                                            value={email}
                                            onFocus={() => setFocusedField('email-otp')}
                                            onBlur={() => setFocusedField(null)}
                                            onChange={(e) => setEmail(e.target.value)}
                                            className="w-full h-12 sm:h-11 bg-transparent border-none pl-10 pr-4 text-white placeholder-zinc-600 focus:outline-none focus:ring-0 text-base sm:text-sm"
                                            placeholder="you@example.com"
                                        />
                                    </div>
                                </div>

                                <div className="bg-blue-500/[0.06] border border-blue-500/15 rounded-xl p-3.5">
                                    <div className="flex items-start gap-2.5">
                                        <Shield className="text-blue-400 mt-0.5 shrink-0" size={16} />
                                        <div className="text-xs text-zinc-300 leading-relaxed">
                                            <span className="text-white font-medium block mb-0.5">Passwordless Login</span>
                                            We&apos;ll email a 6-digit verification code directly to your inbox.
                                        </div>
                                    </div>
                                </div>

                                <Button
                                    type="submit"
                                    disabled={loading}
                                    onClick={wrappedHandleSendOtp as any}
                                    className="group w-full h-12 sm:h-11 bg-blue-600 hover:bg-blue-500 text-white border border-blue-500/40 shadow-[0_1px_2px_rgba(0,0,0,0.3),inset_0_1px_0_rgba(255,255,255,0.18)] text-sm font-semibold rounded-xl transition-all duration-200 active:scale-[0.99]"
                                >
                                    {loading ? (
                                        <span className="flex items-center justify-center gap-2">
                                            <Loader2 className="animate-spin" size={16} /> Sending...
                                        </span>
                                    ) : (
                                        <span className="flex items-center justify-center gap-2">
                                            Send OTP <ArrowRight className="text-blue-100 group-hover:translate-x-0.5 transition-transform duration-200" size={15} />
                                        </span>
                                    )}
                                </Button>
                            </form>
                        ) : (
                            <form onSubmit={handleVerifyOtp} className="space-y-6">
                                <div className="space-y-6">
                                    <div className="text-center">
                                        <p className="text-[11px] text-zinc-400 mb-2 uppercase tracking-wider font-semibold">Verification Code</p>
                                        <div className="inline-flex max-w-full items-center gap-2 px-3 py-1.5 rounded-full bg-white/[0.04] border border-white/10">
                                            <Mail size={12} className="text-blue-400 shrink-0" />
                                            <span className="text-xs text-zinc-200 font-medium truncate">{email}</span>
                                        </div>
                                    </div>

                                    {renderOtpInputs()}

                                    <div className="space-y-3 pt-1">
                                        <Button
                                            type="submit"
                                            disabled={loading || otp.some(v => !v)}
                                            className="group w-full h-12 sm:h-11 bg-blue-600 hover:bg-blue-500 text-white border border-blue-500/40 shadow-[0_1px_2px_rgba(0,0,0,0.3),inset_0_1px_0_rgba(255,255,255,0.18)] text-sm font-semibold rounded-xl transition-all duration-200 active:scale-[0.99] disabled:opacity-45"
                                        >
                                            {loading ? (
                                                <span className="flex items-center justify-center gap-2">
                                                    <Loader2 className="animate-spin" size={16} /> Verifying...
                                                </span>
                                            ) : (
                                                <span className="flex items-center justify-center gap-2">
                                                    Verify & Login <ArrowRight className="text-blue-100 group-hover:translate-x-0.5 transition-transform duration-200" size={15} />
                                                </span>
                                            )}
                                        </Button>

                                        <div className="flex flex-wrap items-center justify-center gap-x-4 gap-y-2 py-1 text-xs">
                                            <button
                                                type="button"
                                                disabled={timer > 0 || loading}
                                                onClick={(e) => {
                                                    handleSendOtp(e);
                                                    startTimer();
                                                }}
                                                className="font-medium text-blue-400 hover:text-blue-300 disabled:text-zinc-600 transition-colors"
                                            >
                                                Resend OTP {timer > 0 && <span className="text-zinc-500">({timer}s)</span>}
                                            </button>
                                            <span className="text-zinc-700">•</span>
                                            <button
                                                type="button"
                                                onClick={() => {
                                                    setOtpSent(false);
                                                    setOtp(["", "", "", "", "", ""]);
                                                    setError("");
                                                    setSuccess("");
                                                }}
                                                className="font-medium text-zinc-400 hover:text-zinc-200 transition-colors"
                                            >
                                                Change Email
                                            </button>
                                        </div>
                                    </div>
                                </div>
                            </form>
                        )}
                    </div>
                )}

                <OAuthButtons />

                <div className="text-center">
                    <p className="text-zinc-400 text-sm">
                        Don&apos;t have an account?{" "}
                        <Link href="/signup" className="text-blue-400 hover:text-blue-300 font-medium transition-colors hover:underline">
                            Create one now
                        </Link>
                    </p>
                </div>
            </div>
        </AuthLayout>
    );
}

export default function LoginPage() {
    return (
        <Suspense fallback={<div className="min-h-screen bg-[#050505] flex items-center justify-center text-white"><Loader2 className="animate-spin" /></div>}>
            <LoginContent />
        </Suspense>
    );
}
