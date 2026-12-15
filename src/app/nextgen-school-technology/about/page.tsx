import type { Metadata } from "next";
import { AboutNgpPage } from "@/components/schools/AboutNgpPage";

export const metadata: Metadata = {
  title: {
    absolute: "About | KENZA SCHOOL OF FUTURE SKILLS",
  },
  description:
    "Learn what Kenza School of Future Skills does and does not do — a child-safe, NEP 2020 aligned school initiative invented by Webory Skills for Class 5–12 students.",
  alternates: {
    canonical: "/nextgen-school-technology/about",
  },
  openGraph: {
    url: "https://www.weboryskills.in/nextgen-school-technology/about",
    title: "About | KENZA SCHOOL OF FUTURE SKILLS",
    description:
      "How Kenza School of Future Skills bridges school education and real-world coding & AI skills for Classes 5–12.",
  },
};

export default function NextGenSchoolTechAboutPage() {
  return <AboutNgpPage />;
}
