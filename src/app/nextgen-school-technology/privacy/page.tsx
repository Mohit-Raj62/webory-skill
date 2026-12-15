import type { Metadata } from "next";
import { NgpPolicyPage } from "@/components/schools/NgpPolicyPage";

export const metadata: Metadata = {
  title: "Student Privacy & Safety Policy",
  description:
    "Child-safe, ad-free student data and privacy policy for Kenza School of Future Skills (Class 5–12).",
  alternates: {
    canonical: "/nextgen-school-technology/privacy",
  },
};

export default function NextGenPrivacyPage() {
  return <NgpPolicyPage mode="privacy" />;
}
