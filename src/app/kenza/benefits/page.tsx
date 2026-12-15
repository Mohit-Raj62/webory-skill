import type { Metadata } from "next";
import { BenefitsNgpPage } from "@/components/schools/BenefitsNgpPage";

export const metadata: Metadata = {
  title: {
    absolute: "Benefits for Students, Parents & Schools | KENZA SCHOOL OF FUTURE SKILLS",
  },
  description:
    "Explore how Kenza School of Future Skills benefits Class 5–12 students, parents, and partner schools across India with practical labs and verified certificates.",
  alternates: {
    canonical: "/kenza/benefits",
  },
  openGraph: {
    url: "https://www.weboryskills.in/kenza/benefits",
    title: "Benefits | KENZA SCHOOL OF FUTURE SKILLS",
    description:
      "Practical outcomes for Class 5–12 students, parents, and partner schools across India.",
  },
};

export default function NextGenSchoolTechBenefitsPage() {
  return <BenefitsNgpPage />;
}
