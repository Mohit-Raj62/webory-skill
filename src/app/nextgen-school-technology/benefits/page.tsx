import type { Metadata } from "next";
import { BenefitsNgpPage } from "@/components/schools/BenefitsNgpPage";

export const metadata: Metadata = {
  title: {
    absolute: "Benefits | NEXT GEN SCHOOL TECHNOLOGY",
  },
  description:
    "Explore how Next Gen School Technology benefits school students (Classes 5–12), parents, and partner schools across India.",
};

export default function NextGenSchoolTechBenefitsPage() {
  return <BenefitsNgpPage />;
}
