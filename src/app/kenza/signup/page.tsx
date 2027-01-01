"use client";

import { useState, Suspense } from "react";
import { formatPhoneWithStdCode } from "@/lib/phone";
import { PhoneInput } from "@/components/ui/phone-input";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { SchoolAuthShell } from "@/components/schools/SchoolAuthShell";
import {
  User,
  Mail,
  Phone,
  Lock,
  Eye,
  EyeOff,
  Hash,
  ArrowRight,
  Loader2,
} from "lucide-react";

function SchoolSignupInner() {
  const searchParams = useSearchParams();
  const refCode = searchParams.get("ref") || "";
  const router = useRouter();

  const [formData, setFormData] = useState({
    firstName: "",
    lastName: "",
    email: "",
    phone: "+91 ",
    password: "",
    referralCode: refCode,
    legalAccepted: false,
    marketingAccepted: false,
  });
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSignup = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    const emailLower = formData.email.trim().toLowerCase();
    if (!emailLower.endsWith("@gmail.com")) {
      setError("Student email must be a valid @gmail.com address.");
      return;
    }

    setLoading(true);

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

      router.push("/kenza/login?signup=success");
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Could not create account");
    } finally {
      setLoading(false);
    }
  };

  return (
    <SchoolAuthShell mode="signup">
      <div className="space-y-5">
        <div>
          <span className="text-[11px] font-extrabold uppercase tracking-wider text-[#145C43] dark:text-[#8CD4B8]">
            Webory Connected Student Registration
          </span>
          <h1 className="text-2xl sm:text-3xl font-black text-[#253B35] dark:text-white tracking-tight mt-1">
            Create Your Kenza Account
          </h1>
          <p className="text-xs sm:text-sm text-[#4E635D] dark:text-[#A9C2B8] mt-1">
            One unified Webory Skills account for courses, cloud coding labs, and school certificates.
          </p>
        </div>

        {error && (
          <div className="rounded-xl border border-rose-300 dark:border-rose-800 bg-rose-50 dark:bg-rose-950/40 px-4 py-3 text-xs sm:text-sm font-medium text-rose-700 dark:text-rose-300">
            {error}
          </div>
        )}

        <form onSubmit={handleSignup} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label className="block text-xs font-bold text-[#253B35] dark:text-[#E2ECE7] mb-1.5">
                First Name *
              </label>
              <div className="relative">
                <User className="w-4 h-4 text-[#7D918B] absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  name="firstName"
                  required
                  value={formData.firstName}
                  onChange={handleChange}
                  placeholder="First name"
                  className="w-full pl-10 pr-3.5 py-2.5 rounded-xl border border-[#DCE5E0] dark:border-[#1E3B31] bg-[#F3F6F4] dark:bg-[#0A1712] text-sm text-[#253B35] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#145C43]"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-[#253B35] dark:text-[#E2ECE7] mb-1.5">
                Last Name *
              </label>
              <div className="relative">
                <User className="w-4 h-4 text-[#7D918B] absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  name="lastName"
                  required
                  value={formData.lastName}
                  onChange={handleChange}
                  placeholder="Last name"
                  className="w-full pl-10 pr-3.5 py-2.5 rounded-xl border border-[#DCE5E0] dark:border-[#1E3B31] bg-[#F3F6F4] dark:bg-[#0A1712] text-sm text-[#253B35] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#145C43]"
                />
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label className="block text-xs font-bold text-[#253B35] dark:text-[#E2ECE7] mb-1.5">
                Email Address *
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-[#7D918B] absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="email"
                  name="email"
                  required
                  pattern="^[a-zA-Z0-9._%+-]+@gmail\.com$"
                  title="Please enter a valid @gmail.com email address"
                  value={formData.email}
                  onChange={handleChange}
                  placeholder="student@gmail.com"
                  className="w-full pl-10 pr-3.5 py-2.5 rounded-xl border border-[#DCE5E0] dark:border-[#1E3B31] bg-[#F3F6F4] dark:bg-[#0A1712] text-sm text-[#253B35] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#145C43]"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-[#253B35] dark:text-[#E2ECE7] mb-1.5">
                Phone / Parent Phone *
              </label>
              <PhoneInput
                value={formData.phone}
                onChange={(val) => setFormData((prev) => ({ ...prev, phone: val }))}
                selectClassName="py-2.5 px-2.5 rounded-xl border border-[#DCE5E0] dark:border-[#1E3B31] bg-[#F3F6F4] dark:bg-[#0A1712] text-xs sm:text-sm text-[#253B35] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#145C43] shrink-0"
                inputClassName="w-full px-3.5 py-2.5 rounded-xl border border-[#DCE5E0] dark:border-[#1E3B31] bg-[#F3F6F4] dark:bg-[#0A1712] text-sm text-[#253B35] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#145C43]"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label className="block text-xs font-bold text-[#253B35] dark:text-[#E2ECE7] mb-1.5">
                Create Password *
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-[#7D918B] absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type={showPassword ? "text" : "password"}
                  name="password"
                  required
                  value={formData.password}
                  onChange={handleChange}
                  placeholder="Create password"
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

            <div>
              <label className="block text-xs font-bold text-[#253B35] dark:text-[#E2ECE7] mb-1.5">
                Referral / School Code{" "}
                <span className="font-normal text-[#7D918B]">(Optional)</span>
              </label>
              <div className="relative">
                <Hash className="w-4 h-4 text-[#7D918B] absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  name="referralCode"
                  value={formData.referralCode}
                  readOnly={!!refCode}
                  onChange={handleChange}
                  placeholder="Enter code"
                  className="w-full pl-10 pr-3.5 py-2.5 rounded-xl border border-[#DCE5E0] dark:border-[#1E3B31] bg-[#F3F6F4] dark:bg-[#0A1712] text-sm text-[#253B35] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#145C43]"
                />
              </div>
            </div>
          </div>

          {/* Mandatory Consents (Synced with /api/auth/signup) */}
          <div className="space-y-2.5 pt-1">
            <label className="flex items-start gap-2.5 cursor-pointer text-xs text-[#4E635D] dark:text-[#A9C2B8]">
              <input
                type="checkbox"
                checked={formData.legalAccepted}
                onChange={(e) =>
                  setFormData((prev) => ({ ...prev, legalAccepted: e.target.checked }))
                }
                className="mt-0.5 accent-[#145C43] w-4 h-4 rounded shrink-0"
              />
              <span>
                I agree to the{" "}
                <Link href="/terms" className="font-bold text-[#145C43] dark:text-[#8CD4B8] hover:underline">
                  Terms
                </Link>{" "}
                and{" "}
                <Link href="/privacy" className="font-bold text-[#145C43] dark:text-[#8CD4B8] hover:underline">
                  Privacy Policy
                </Link>
                . <span className="text-rose-500">*</span>
              </span>
            </label>

            <label className="flex items-start gap-2.5 cursor-pointer text-xs text-[#4E635D] dark:text-[#A9C2B8]">
              <input
                type="checkbox"
                checked={formData.marketingAccepted}
                onChange={(e) =>
                  setFormData((prev) => ({
                    ...prev,
                    marketingAccepted: e.target.checked,
                  }))
                }
                className="mt-0.5 accent-[#145C43] w-4 h-4 rounded shrink-0"
              />
              <span>
                I&apos;d like to receive Kenza &amp; Webory Skills course updates and announcements.{" "}
                <span className="text-rose-500">*</span>
              </span>
            </label>
          </div>

          <button
            type="submit"
            disabled={loading || !formData.legalAccepted || !formData.marketingAccepted}
            className="w-full py-3 rounded-xl bg-[#145C43] hover:bg-[#0F4633] disabled:opacity-50 text-white font-bold text-sm inline-flex items-center justify-center gap-2 transition-colors"
          >
            {loading ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" /> Creating Account...
              </>
            ) : (
              <>
                Create Student Account <ArrowRight className="w-4 h-4" />
              </>
            )}
          </button>
        </form>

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

        <p className="text-center text-xs sm:text-sm text-[#4E635D] dark:text-[#A9C2B8]">
          Already registered with Webory Skills?{" "}
          <Link
            href="/kenza/login"
            className="font-extrabold text-[#145C43] dark:text-[#8CD4B8] hover:underline"
          >
            Sign In
          </Link>
        </p>
      </div>
    </SchoolAuthShell>
  );
}

export default function SchoolSignupPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-[#F3F6F4]" />}>
      <SchoolSignupInner />
    </Suspense>
  );
}
