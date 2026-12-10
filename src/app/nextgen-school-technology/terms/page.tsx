import type { Metadata } from "next";
import { NgpPolicyPage } from "@/components/schools/NgpPolicyPage";

export const metadata: Metadata = {
  title: "School Partnership & Program Terms",
  description:
    "Terms and guidelines for partner schools, educators, parents, and students in Next Gen School Technology.",
};

export default function NextGenTermsPage() {
  return <NgpPolicyPage mode="terms" />;
}
