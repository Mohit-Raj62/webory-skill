import type { Metadata } from "next";
import { NextGenGeniusPage } from "@/components/schools/NextGenGeniusPage";

export const metadata: Metadata = {
  title: {
    absolute: "NEXT GEN SCHOOL TECHNOLOGY | A School Technology Initiative by Webory Skills",
  },
  description:
    "Learn Smart. Think Big. Build the Future. Next Gen School Technology empowers Class 5–12 school students with coding, AI literacy, interactive labs, and verified certificates.",
};

export default function NextGenSchoolTechnologyPage() {
  return <NextGenGeniusPage />;
}
