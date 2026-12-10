import type { Metadata } from "next";
import { AboutNgpPage } from "@/components/schools/AboutNgpPage";

export const metadata: Metadata = {
  title: {
    absolute: "About | NEXT GEN SCHOOL TECHNOLOGY",
  },
  description:
    "Learn what Next Gen School Technology does and does not do — a school technology initiative by Webory Skills for Class 5–12 students.",
};

export default function NextGenSchoolTechAboutPage() {
  return <AboutNgpPage />;
}
