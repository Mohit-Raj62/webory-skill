import type { Metadata } from "next";
import { NextGenGeniusPage } from "@/components/schools/NextGenGeniusPage";

export const metadata: Metadata = {
  title: {
    absolute:
      "KENZA SCHOOL OF FUTURE SKILLS | Coding & AI Lab for Class 5–12 Schools | Webory Skills",
  },
  description:
    "Learn Smart. Think Big. Build the Future. Kenza School of Future Skills empowers Class 5–12 school students in India with CBSE/ICSE & NEP 2020 aligned coding, Python, HTML, AI Study Buddy, and verified certificates.",
  alternates: {
    canonical: "/nextgen-school-technology",
  },
  openGraph: {
    url: "https://www.weboryskills.in/nextgen-school-technology",
    title: "KENZA SCHOOL OF FUTURE SKILLS | Coding & AI Lab for Schools (Class 5–12)",
    description:
      "Browser-based Python & HTML labs, Class 5–12 Board Practicals, AI Study Buddy, and school tech programs by Webory Skills.",
    images: ["/images/ngp/hero-students.jpg"],
  },
};

export default function NextGenSchoolTechnologyPage() {
  const pageJsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Course",
        name: "Kenza School of Future Skills — Class 5–12 Coding & AI Lab",
        description:
          "Structured coding, Python, Web Development, Logic Flowcharts, and AI Literacy curriculum designed for CBSE, ICSE, and State Board schools under NEP 2020.",
        provider: {
          "@type": "Organization",
          name: "Webory Skills",
          url: "https://www.weboryskills.in",
        },
        educationalLevel: "Class 5 to Class 12 (K-12)",
        inLanguage: "en-IN",
        url: "https://www.weboryskills.in/nextgen-school-technology",
      },
      {
        "@type": "FAQPage",
        mainEntity: [
          {
            "@type": "Question",
            name: "Do students need expensive laptops?",
            acceptedAnswer: {
              "@type": "Answer",
              text: "No. Our cloud lab runs in any standard browser on school PCs, laptops, or tablets.",
            },
          },
          {
            "@type": "Question",
            name: "Is it aligned with CBSE, ICSE, and NEP 2020?",
            acceptedAnswer: {
              "@type": "Answer",
              text: "Yes. Modules reinforce Class 5–12 Computer, IT, and AI practicals.",
            },
          },
          {
            "@type": "Question",
            name: "Is the AI Study Buddy safe for kids?",
            acceptedAnswer: {
              "@type": "Answer",
              text: "Yes—100% ad-free with hint-first guidance instead of direct copy-paste.",
            },
          },
          {
            "@type": "Question",
            name: "How do schools join?",
            acceptedAnswer: {
              "@type": "Answer",
              text: "Submit the form on the left to schedule a campus demo and 7-day batch setup.",
            },
          },
        ],
      },
    ],
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(pageJsonLd) }}
      />
      <NextGenGeniusPage />
    </>
  );
}
