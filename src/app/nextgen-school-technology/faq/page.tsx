import type { Metadata } from "next";
import { NgpPolicyPage } from "@/components/schools/NgpPolicyPage";

export const metadata: Metadata = {
  title: "School & Parent FAQs",
  description:
    "Frequently asked questions for schools, teachers, parents, and Class 5–12 students using Next Gen School Technology.",
};

export default function NextGenFaqPage() {
  return <NgpPolicyPage mode="faq" />;
}
