import type { Metadata } from "next";
import { ForSchoolNgpPage } from "@/components/schools/ForSchoolNgpPage";

export const metadata: Metadata = {
  title: {
    absolute: "For Schools | NEXT GEN SCHOOL TECHNOLOGY",
  },
  description:
    "Partner with Webory Skills to launch the Next Gen School Technology coding, AI, and innovation lab across Classes 5–12 at your school.",
};

export default function NextGenSchoolTechForSchoolPage() {
  return <ForSchoolNgpPage />;
}
