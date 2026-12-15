import type { Metadata } from "next";
import { NgpPolicyPage } from "@/components/schools/NgpPolicyPage";

export const metadata: Metadata = {
  title: "School Partnership & Program Terms",
  description:
    "Terms and guidelines for partner schools, educators, parents, and students in Kenza School of Future Skills.",
  alternates: {
    canonical: "/nextgen-school-technology/terms",
  },
};

export default function NextGenTermsPage() {
  return <NgpPolicyPage mode="terms" />;
}
