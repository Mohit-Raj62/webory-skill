import type { Metadata } from "next";
import { ForSchoolNgpPage } from "@/components/schools/ForSchoolNgpPage";

export const metadata: Metadata = {
  title: {
    absolute: "For Schools — Partner & Launch AI/Coding Lab | NEXT GEN SCHOOL TECHNOLOGY",
  },
  description:
    "Partner with Webory Skills to launch the Next Gen School Technology coding, Python, AI, and innovation lab across Classes 5–12 at your school in 7 days.",
  keywords: [
    "school coding lab partnership India",
    "AI lab setup for CBSE ICSE schools",
    "NEP 2020 school skill partner",
    "Next Gen School Technology for schools",
  ],
  alternates: {
    canonical: "/nextgen-school-technology/for-school",
  },
  openGraph: {
    url: "https://www.weboryskills.in/nextgen-school-technology/for-school",
    title: "For Schools | NEXT GEN SCHOOL TECHNOLOGY",
    description:
      "Launch a zero-install Coding & AI Lab across Classes 5–12 at your school in 7 days.",
  },
};

export default function NextGenSchoolTechForSchoolPage() {
  return <ForSchoolNgpPage />;
}
