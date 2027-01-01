"use client";

import { useState } from "react";
import { formatPhoneWithStdCode } from "@/lib/phone";
import { PhoneInput } from "@/components/ui/phone-input";
import { Send, CheckCircle2, School, GraduationCap, Loader2 } from "lucide-react";
import { toast } from "sonner";

type InquiryRole = "school" | "student";

export function SchoolPartnerForm() {
  const [role, setRole] = useState<InquiryRole>("school");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("+91 ");
  const [schoolOrClass, setSchoolOrClass] = useState("");
  const [city, setCity] = useState("");
  const [notes, setNotes] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !email.trim() || !schoolOrClass.trim()) {
      toast.error("Please fill in your Name, Email, and School/Class details.");
      return;
    }

    setSubmitting(true);
    try {
      const subject =
        role === "school"
          ? `[Kenza School Partnership] ${schoolOrClass} (${city || "India"})`
          : `[Kenza Student Enrollment] ${name} - ${schoolOrClass}`;

      const message = [
        `Initiative: KENZA SCHOOL OF FUTURE SKILLS`,
        `Applicant Type: ${role === "school" ? "School / Principal / Teacher" : "Student / Parent"}`,
        `Name: ${name}`,
        `Phone / WhatsApp: ${phone || "Not provided"}`,
        `${role === "school" ? "School Name & Student Strength" : "Class / Grade & School"}: ${schoolOrClass}`,
        `City / State: ${city || "Not provided"}`,
        `Message: ${notes || "Interested in Kenza School of Future Skills."}`,
      ].join("\n");

      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: name.trim(),
          email: email.trim(),
          subject,
          message,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Could not submit your request");
      }

      setSubmitted(true);
      toast.success("Enquiry received! Our Kenza coordinator will contact you soon.");
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Something went wrong";
      toast.error(msg);
    } finally {
      setSubmitting(false);
    }
  };

  if (submitted) {
    return (
      <div className="rounded-3xl border border-[#145C43]/30 dark:border-[#1E3B31] bg-[#FFFFFF] dark:bg-[#0D1E18] p-8 text-center space-y-4 shadow-sm">
        <div className="w-14 h-14 rounded-2xl bg-[#F3F6F4] dark:bg-[#10261E] text-[#145C43] dark:text-[#8CD4B8] flex items-center justify-center mx-auto">
          <CheckCircle2 className="w-8 h-8" />
        </div>
        <h3 className="text-2xl font-extrabold text-[#253B35] dark:text-white">
          Thank You for Connecting with Kenza
        </h3>
        <p className="text-sm sm:text-base text-[#4E635D] dark:text-[#A9C2B8] max-w-md mx-auto">
          We have received your request, <strong>{name}</strong>. Our school partnership team will share the brochure, curriculum details, and demo schedule shortly.
        </p>
        <button
          type="button"
          onClick={() => {
            setSubmitted(false);
            setNotes("");
          }}
          className="px-5 py-2.5 rounded-xl bg-[#145C43] hover:bg-[#0F4633] text-white text-sm font-bold transition-colors"
        >
          Submit Another Enquiry
        </button>
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="rounded-3xl border border-[#DCE5E0] dark:border-[#1E3B31] bg-[#FFFFFF] dark:bg-[#0D1E18] p-6 sm:p-8 shadow-sm space-y-5"
    >
      {/* Role Switcher */}
      <div className="grid grid-cols-2 gap-2 p-1.5 rounded-2xl bg-[#F3F6F4] dark:bg-[#0A1712] border border-[#DCE5E0] dark:border-[#1E3B31]">
        <button
          type="button"
          onClick={() => setRole("school")}
          className={`flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl text-xs sm:text-sm font-bold transition-all ${
            role === "school"
              ? "bg-[#145C43] text-white shadow-sm"
              : "text-[#4E635D] dark:text-[#A9C2B8] hover:text-[#145C43]"
          }`}
        >
          <School className="w-4 h-4" />
          School / Principal
        </button>
        <button
          type="button"
          onClick={() => setRole("student")}
          className={`flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl text-xs sm:text-sm font-bold transition-all ${
            role === "student"
              ? "bg-[#145C43] text-white shadow-sm"
              : "text-[#4E635D] dark:text-[#A9C2B8] hover:text-[#145C43]"
          }`}
        >
          <GraduationCap className="w-4 h-4" />
          Parent / Student
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className="block text-xs font-bold text-[#253B35] dark:text-[#E2ECE7] mb-1.5">
            {role === "school" ? "Principal / Coordinator Name *" : "Parent / Student Name *"}
          </label>
          <input
            type="text"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder={role === "school" ? "e.g., Dr. Sunita Verma" : "e.g., Riya Sharma"}
            className="w-full px-3.5 py-2.5 rounded-xl border border-[#DCE5E0] dark:border-[#1E3B31] bg-[#F3F6F4] dark:bg-[#0A1712] text-base sm:text-sm text-[#253B35] dark:text-white placeholder:text-[#7D918B] focus:outline-none focus:ring-2 focus:ring-[#145C43]"
          />
        </div>
        <div>
          <label className="block text-xs font-bold text-[#253B35] dark:text-[#E2ECE7] mb-1.5">
            Email Address *
          </label>
          <input
            type="email"
            required
            pattern="^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.(in|com)$"
            title="Please enter a valid school email ending with .in or .com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="office@school.edu.in"
            className="w-full px-3.5 py-2.5 rounded-xl border border-[#DCE5E0] dark:border-[#1E3B31] bg-[#F3F6F4] dark:bg-[#0A1712] text-base sm:text-sm text-[#253B35] dark:text-white placeholder:text-[#7D918B] focus:outline-none focus:ring-2 focus:ring-[#145C43]"
          />
        </div>
        <div>
          <label className="block text-xs font-bold text-[#253B35] dark:text-[#E2ECE7] mb-1.5">
            Phone / WhatsApp *
          </label>
          <PhoneInput
            value={phone}
            onChange={setPhone}
            selectClassName="py-2.5 px-2.5 rounded-xl border border-[#DCE5E0] dark:border-[#1E3B31] bg-[#F3F6F4] dark:bg-[#0A1712] text-xs sm:text-sm text-[#253B35] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#145C43] shrink-0"
            inputClassName="w-full px-3.5 py-2.5 rounded-xl border border-[#DCE5E0] dark:border-[#1E3B31] bg-[#F3F6F4] dark:bg-[#0A1712] text-base sm:text-sm text-[#253B35] dark:text-white placeholder:text-[#7D918B] focus:outline-none focus:ring-2 focus:ring-[#145C43]"
          />
        </div>
        <div>
          <label className="block text-xs font-bold text-[#253B35] dark:text-[#E2ECE7] mb-1.5">
            City / State
          </label>
          <input
            type="text"
            value={city}
            onChange={(e) => setCity(e.target.value)}
            placeholder="e.g., Patna, Bihar"
            className="w-full px-3.5 py-2.5 rounded-xl border border-[#DCE5E0] dark:border-[#1E3B31] bg-[#F3F6F4] dark:bg-[#0A1712] text-base sm:text-sm text-[#253B35] dark:text-white placeholder:text-[#7D918B] focus:outline-none focus:ring-2 focus:ring-[#145C43]"
          />
        </div>
      </div>

      <div>
        <label className="block text-xs font-bold text-[#253B35] dark:text-[#E2ECE7] mb-1.5">
          {role === "school"
            ? "School Name & Approx. Student Count (Class 5–12) *"
            : "Student Class (5–12) & School Name *"}
        </label>
        <input
          type="text"
          required
          value={schoolOrClass}
          onChange={(e) => setSchoolOrClass(e.target.value)}
          placeholder={
            role === "school"
              ? "e.g., Greenfield Public School — 450 students"
              : "e.g., Class 8, Greenfield Public School"
          }
          className="w-full px-3.5 py-2.5 rounded-xl border border-[#DCE5E0] dark:border-[#1E3B31] bg-[#F3F6F4] dark:bg-[#0A1712] text-sm text-[#253B35] dark:text-white placeholder:text-[#7D918B] focus:outline-none focus:ring-2 focus:ring-[#145C43]"
        />
      </div>

      <div>
        <label className="block text-xs font-bold text-[#253B35] dark:text-[#E2ECE7] mb-1.5">
          Program Requirements / Questions
        </label>
        <textarea
          rows={3}
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          placeholder={
            role === "school"
              ? "Looking for annual Coding & AI curriculum, teacher workshops, or campus demo..."
              : "Interested in Python basics, AI projects, or student batch registration..."
          }
          className="w-full px-3.5 py-2.5 rounded-xl border border-[#DCE5E0] dark:border-[#1E3B31] bg-[#F3F6F4] dark:bg-[#0A1712] text-base sm:text-sm text-[#253B35] dark:text-white placeholder:text-[#7D918B] focus:outline-none focus:ring-2 focus:ring-[#145C43] resize-none"
        />
      </div>

      <button
        type="submit"
        disabled={submitting}
        className="w-full inline-flex items-center justify-center gap-2 py-3.5 px-6 rounded-xl bg-[#145C43] hover:bg-[#0F4633] disabled:opacity-60 text-white font-bold text-sm sm:text-base transition-colors"
      >
        {submitting ? (
          <>
            <Loader2 className="w-4 h-4 animate-spin" />
            Sending Enquiry...
          </>
        ) : (
          <>
            <Send className="w-4 h-4" />
            {role === "school" ? "Schedule School Consultation" : "Request Student Access"}
          </>
        )}
      </button>
    </form>
  );
}
