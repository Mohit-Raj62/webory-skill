import type { Metadata } from "next";
import { StudentHubPage } from "@/components/schools/StudentHubPage";

export const metadata: Metadata = {
  title: "Student Practice Hub — Board Practicals, Quizzes & AI Study Buddy",
  description:
    "Free Class 5–12 CBSE/ICSE Python & HTML board practicals, live code runner, starter projects, MCQ quizzes with XP, printable cheat sheets, and hint-first AI Study Buddy.",
  keywords: [
    "Class 10 12 Python practical programs online",
    "CBSE computer science practical lab",
    "HTML CSS coding practice for school students",
    "school coding quiz XP",
    "hint first AI study buddy India",
  ],
  alternates: {
    canonical: "/nextgen-school-technology/student-hub",
  },
  openGraph: {
    url: "https://www.weboryskills.in/nextgen-school-technology/student-hub",
    title: "Student Practice Hub | KENZA SCHOOL OF FUTURE SKILLS",
    description:
      "Run Class 5–12 Python & HTML board practicals live, practice quizzes with XP, and learn with the hint-first AI Study Buddy.",
  },
};

export default function NextGenStudentHubRoute() {
  return <StudentHubPage />;
}
