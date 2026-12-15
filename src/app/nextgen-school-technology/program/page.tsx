import type { Metadata } from "next";
import { ProgramNgpPage } from "@/components/schools/ProgramNgpPage";

export const metadata: Metadata = {
  title: {
    absolute: "Program & Curriculum (Class 5–12) | KENZA SCHOOL OF FUTURE SKILLS",
  },
  description:
    "Explore grade-wise coding, Python, HTML/Web Development, and AI modules for Classes 5–12 aligned with CBSE, ICSE, and NEP 2020 inside Kenza School of Future Skills.",
  keywords: [
    "Class 5 to 12 coding curriculum",
    "CBSE Python curriculum school",
    "NEP 2020 computer syllabus India",
    "school AI curriculum Class 8 9 10 11 12",
  ],
  alternates: {
    canonical: "/nextgen-school-technology/program",
  },
  openGraph: {
    url: "https://www.weboryskills.in/nextgen-school-technology/program",
    title: "Program & Curriculum (Class 5–12) | KENZA SCHOOL OF FUTURE SKILLS",
    description:
      "Structured Class 5–12 Coding, Python, Web, and AI Literacy curriculum for Indian schools.",
  },
};

export default function NextGenSchoolTechProgramPage() {
  return <ProgramNgpPage />;
}
