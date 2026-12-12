import type { Metadata } from "next";
import { StudentHubPage } from "@/components/schools/StudentHubPage";

export const metadata: Metadata = {
  title: "Student Practice Hub",
  description:
    "Board practicals, starter coding projects, Class 5–12 quizzes with XP, printable cheat sheets, student creations, and hint-first AI Study Buddy.",
};

export default function NextGenStudentHubRoute() {
  return <StudentHubPage />;
}
