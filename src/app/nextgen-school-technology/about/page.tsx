import type { Metadata } from "next";
import { AboutNgpPage } from "@/components/schools/AboutNgpPage";

export const metadata: Metadata = {
  title: {
    absolute: "About | NEXT GEN SCHOOL TECHNOLOGY",
  },
  description:
    "Learn what Next Gen School Technology does and does not do — a child-safe, NEP 2020 aligned school technology initiative by Webory Skills for Class 5–12 students.",
  alternates: {
    canonical: "/nextgen-school-technology/about",
  },
  openGraph: {
    url: "https://www.weboryskills.in/nextgen-school-technology/about",
    title: "About | NEXT GEN SCHOOL TECHNOLOGY",
    description:
      "How Next Gen School Technology bridges school education and real-world coding & AI skills for Classes 5–12.",
  },
};

export default function NextGenSchoolTechAboutPage() {
  return <AboutNgpPage />;
}
