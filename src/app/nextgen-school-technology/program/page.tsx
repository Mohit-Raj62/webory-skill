import type { Metadata } from "next";
import { ProgramNgpPage } from "@/components/schools/ProgramNgpPage";

export const metadata: Metadata = {
  title: {
    absolute: "Program & Curriculum | NEXT GEN SCHOOL TECHNOLOGY",
  },
  description:
    "Explore grade-wise coding, Python, Web Development, and AI modules for Classes 5–12 inside Next Gen School Technology by Webory Skills.",
};

export default function NextGenSchoolTechProgramPage() {
  return <ProgramNgpPage />;
}
