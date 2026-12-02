"use client";

import { Button } from "@/components/ui/button";
import Link from "next/link";
import { useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Eye, EyeOff, Lock, Mail, User, Loader2, Phone, Hash, ArrowRight } from "lucide-react";
import { motion } from "framer-motion";
import { OAuthButtons } from "@/components/auth/OAuthButtons";

export function SignupForm() {
    const searchParams = useSearchParams();
    const refCode = searchParams.get("ref") || "";

    const [formData, setFormData] = useState({
        firstName: "",
        lastName: "",
        email: "",
        phone: "",
        password: "",
        confirmPassword: "",
        referralCode: refCode,
        legalAccepted: false,
        marketingAccepted: false,
    });
    const [showPassword, setShowPassword] = useState(false);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");
    const [focusedField, setFocusedField] = useState<string | null>(null);
    
    const router = useRouter();

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleSignup = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        setError("");

        try {
            const res = await fetch("/api/auth/signup", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    ...formData,
                    termsAccepted: formData.legalAccepted,
                    privacyAccepted: formData.legalAccepted,
                }),
            });

            const data = await res.json();

            if (!res.ok) {
                throw new Error(data.error || "Signup failed");
            }

            router.push("/login?signup=success");
        } catch (err: any) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div>
            <div className="mb-5 sm:mb-6 text-center sm:text-left">
                <h1 className="text-xl min-[400px]:text-2xl sm:text-3xl font-bold text-white tracking-tight">Create your account</h1>
                <p className="text-zinc-400 text-xs sm:text-sm mt-1">Start learning and unlock verified tech internships</p>
            </div>

            {error && (
                <motion.div
                    initial={{ opacity: 0, y: -6 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="bg-red-500/10 border border-red-500/25 text-red-300 px-4 py-3 rounded-xl mb-5 text-xs sm:text-sm flex items-center gap-2.5"
                >
                    <div className="w-1.5 h-1.5 rounded-full bg-red-400 shrink-0" />
                    <span>{error}</span>
                </motion.div>
            )}

            <form onSubmit={handleSignup} className="space-y-4">
                <div className="grid grid-cols-1 min-[420px]:grid-cols-2 gap-3.5">
                    <div className="space-y-1.5">
                        <label className="text-xs font-medium text-zinc-300 block">First Name</label>
                        <div className={`relative transition-all duration-200 rounded-xl bg-[#06080c] border ${focusedField === 'firstName' ? 'border-blue-500/70 ring-2 ring-blue-500/15' : 'border-white/10 hover:border-white/20'}`}>
                            <div className="absolute left-3.5 top-1/2 -translate-y-1/2 text-zinc-500">
                                <User size={16} />
                            </div>
                            <input
                                type="text"
                                name="firstName"
                                required
                                value={formData.firstName}
                                onFocus={() => setFocusedField('firstName')}
                                onBlur={() => setFocusedField(null)}
                                onChange={handleChange}
                                className="w-full h-12 sm:h-11 bg-transparent border-none pl-10 pr-3.5 text-white placeholder-zinc-600 focus:outline-none focus:ring-0 text-base sm:text-sm"
                                placeholder="First name"
                            />
                        </div>
                    </div>
                    <div className="space-y-1.5">
                        <label className="text-xs font-medium text-zinc-300 block">Last Name</label>
                        <div className={`relative transition-all duration-200 rounded-xl bg-[#06080c] border ${focusedField === 'lastName' ? 'border-blue-500/70 ring-2 ring-blue-500/15' : 'border-white/10 hover:border-white/20'}`}>
                            <div className="absolute left-3.5 top-1/2 -translate-y-1/2 text-zinc-500">
                                <User size={16} />
                            </div>
                            <input
                                type="text"
                                name="lastName"
                                required
                                value={formData.lastName}
                                onFocus={() => setFocusedField('lastName')}
                                onBlur={() => setFocusedField(null)}
                                onChange={handleChange}
                                className="w-full h-12 sm:h-11 bg-transparent border-none pl-10 pr-3.5 text-white placeholder-zinc-600 focus:outline-none focus:ring-0 text-base sm:text-sm"
                                placeholder="Last name"
                            />
                        </div>
                    </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                    <div className="space-y-1.5">
                        <label className="text-xs font-medium text-zinc-300 block">Email Address</label>
                        <div className={`relative transition-all duration-200 rounded-xl bg-[#06080c] border ${focusedField === 'email' ? 'border-blue-500/70 ring-2 ring-blue-500/15' : 'border-white/10 hover:border-white/20'}`}>
                            <div className="absolute left-3.5 top-1/2 -translate-y-1/2 text-zinc-500">
                                <Mail size={16} />
                            </div>
                            <input
                                type="email"
                                name="email"
                                required
                                value={formData.email}
                                onFocus={() => setFocusedField('email')}
                                onBlur={() => setFocusedField(null)}
                                onChange={handleChange}
                                className="w-full h-12 sm:h-11 bg-transparent border-none pl-10 pr-3.5 text-white placeholder-zinc-600 focus:outline-none focus:ring-0 text-base sm:text-sm"
                                placeholder="you@example.com"
                            />
                        </div>
                    </div>

                    <div className="space-y-1.5">
                        <label className="text-xs font-medium text-zinc-300 block">Phone Number</label>
                        <div className={`relative transition-all duration-200 rounded-xl bg-[#06080c] border ${focusedField === 'phone' ? 'border-blue-500/70 ring-2 ring-blue-500/15' : 'border-white/10 hover:border-white/20'}`}>
                            <div className="absolute left-3.5 top-1/2 -translate-y-1/2 text-zinc-500">
                                <Phone size={16} />
                            </div>
                            <input
                                type="tel"
                                name="phone"
                                required
                                value={formData.phone}
                                onFocus={() => setFocusedField('phone')}
                                onBlur={() => setFocusedField(null)}
                                onChange={handleChange}
                                className="w-full h-12 sm:h-11 bg-transparent border-none pl-10 pr-3.5 text-white placeholder-zinc-600 focus:outline-none focus:ring-0 text-base sm:text-sm"
                                placeholder="+91 98765 43210"
                            />
                        </div>
                    </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                    <div className="space-y-1.5">
                        <label className="text-xs font-medium text-zinc-300 block">Password</label>
                        <div className={`relative transition-all duration-200 rounded-xl bg-[#06080c] border ${focusedField === 'password' ? 'border-blue-500/70 ring-2 ring-blue-500/15' : 'border-white/10 hover:border-white/20'}`}>
                            <div className="absolute left-3.5 top-1/2 -translate-y-1/2 text-zinc-500">
                                <Lock size={16} />
                            </div>
                            <input
                                type={showPassword ? "text" : "password"}
                                name="password"
                                required
                                value={formData.password}
                                onFocus={() => setFocusedField('password')}
                                onBlur={() => setFocusedField(null)}
                                onChange={handleChange}
                                className="w-full h-12 sm:h-11 bg-transparent border-none pl-10 pr-10 text-white placeholder-zinc-600 focus:outline-none focus:ring-0 text-base sm:text-sm"
                                placeholder="Create password"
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

                    <div className="space-y-1.5">
                        <label className="text-xs font-medium text-zinc-300 block">Referral Code <span className="text-zinc-500 font-normal">(Optional)</span></label>
                        <div className={`relative transition-all duration-200 rounded-xl bg-[#06080c] border ${focusedField === 'referralCode' ? 'border-blue-500/70 ring-2 ring-blue-500/15' : 'border-white/10 hover:border-white/20'} ${refCode ? 'opacity-70' : ''}`}>
                            <div className="absolute left-3.5 top-1/2 -translate-y-1/2 text-zinc-500">
                                <Hash size={16} />
                            </div>
                            <input
                                type="text"
                                name="referralCode"
                                placeholder="Enter code"
                                className={`w-full h-12 sm:h-11 bg-transparent border-none pl-10 pr-3.5 text-white placeholder-zinc-600 focus:outline-none focus:ring-0 text-base sm:text-sm ${refCode ? 'cursor-not-allowed' : ''}`}
                                value={formData.referralCode}
                                readOnly={!!refCode}
                                onFocus={() => setFocusedField('referralCode')}
                                onBlur={() => setFocusedField(null)}
                                onChange={(e) => setFormData({ ...formData, referralCode: e.target.value })}
                            />
                        </div>
                    </div>
                </div>

                <div className="space-y-3 sm:space-y-2.5 pt-1 pb-2">
                    <label className="flex items-start gap-2.5 cursor-pointer group">
                        <div className="relative flex items-center justify-center mt-0.5 shrink-0">
                            <input
                                type="checkbox"
                                className="peer sr-only"
                                checked={formData.legalAccepted}
                                onChange={(e) => setFormData({ ...formData, legalAccepted: e.target.checked })}
                            />
                            <div className="w-5 h-5 sm:w-4 sm:h-4 rounded border border-white/20 bg-[#06080c] peer-checked:bg-blue-600 peer-checked:border-blue-600 transition-all flex items-center justify-center">
                                <svg className={`w-3.5 h-3.5 sm:w-3 sm:h-3 text-white pointer-events-none ${formData.legalAccepted ? 'opacity-100' : 'opacity-0'} transition-opacity`} viewBox="0 0 14 14" fill="none">
                                    <path d="M3 8L6 11L11 3.5" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" stroke="currentColor" />
                                </svg>
                            </div>
                        </div>
                        <span className="text-xs text-zinc-400 group-hover:text-zinc-300 transition-colors leading-relaxed">
                            I agree to the <Link href="/terms" className="text-blue-400 hover:underline">Terms</Link> and <Link href="/privacy" className="text-blue-400 hover:underline">Privacy Policy</Link>. <span className="text-red-400">*</span>
                        </span>
                    </label>

                    <label className="flex items-start gap-2.5 cursor-pointer group">
                        <div className="relative flex items-center justify-center mt-0.5 shrink-0">
                            <input
                                type="checkbox"
                                className="peer sr-only"
                                checked={formData.marketingAccepted}
                                onChange={(e) => setFormData({ ...formData, marketingAccepted: e.target.checked })}
                            />
                            <div className="w-5 h-5 sm:w-4 sm:h-4 rounded border border-white/20 bg-[#06080c] peer-checked:bg-blue-600 peer-checked:border-blue-600 transition-all flex items-center justify-center">
                                <svg className={`w-3.5 h-3.5 sm:w-3 sm:h-3 text-white pointer-events-none ${formData.marketingAccepted ? 'opacity-100' : 'opacity-0'} transition-opacity`} viewBox="0 0 14 14" fill="none">
                                    <path d="M3 8L6 11L11 3.5" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" stroke="currentColor" />
                                </svg>
                            </div>
                        </div>
                        <span className="text-xs text-zinc-400 group-hover:text-zinc-300 transition-colors leading-relaxed">
                            I&apos;d like to receive course updates and announcements. <span className="text-red-400">*</span>
                        </span>
                    </label>
                </div>

                <Button
                    type="submit"
                    disabled={loading || !formData.legalAccepted || !formData.marketingAccepted}
                    className="group w-full h-12 sm:h-11 bg-blue-600 hover:bg-blue-500 text-white border border-blue-500/40 shadow-[0_1px_2px_rgba(0,0,0,0.3),inset_0_1px_0_rgba(255,255,255,0.18)] text-sm font-semibold rounded-xl transition-all duration-200 active:scale-[0.99] disabled:opacity-45 disabled:cursor-not-allowed"
                >
                    {loading ? (
                        <span className="flex items-center justify-center gap-2">
                            <Loader2 className="animate-spin" size={16} /> Creating Account...
                        </span>
                    ) : (
                        <span className="flex items-center justify-center gap-2">
                            Sign Up
                            <ArrowRight size={15} className="text-blue-100 group-hover:translate-x-0.5 transition-transform duration-200" />
                        </span>
                    )}
                </Button>
            </form>

            <OAuthButtons />

            <div className="text-center text-zinc-400 text-sm">
                Already have an account?{" "}
                <Link href="/login" className="text-blue-400 hover:text-blue-300 font-medium transition-colors hover:underline">
                    Log in
                </Link>
            </div>
        </div>
    );
}
