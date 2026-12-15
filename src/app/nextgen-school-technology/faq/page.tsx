import type { Metadata } from "next";
import { NgpPolicyPage } from "@/components/schools/NgpPolicyPage";

export const metadata: Metadata = {
  title: "School & Parent FAQs",
  description:
    "Frequently asked questions for schools, teachers, parents, and Class 5–12 students using Kenza School of Future Skills.",
  alternates: {
    canonical: "/nextgen-school-technology/faq",
  },
  openGraph: {
    url: "https://www.weboryskills.in/nextgen-school-technology/faq",
    title: "School & Parent FAQs | KENZA SCHOOL OF FUTURE SKILLS",
    description:
      "Answers about CBSE/ICSE/NEP 2020 alignment, browser coding labs, child safety, and school partnerships.",
  },
};

export default function NextGenFaqPage() {
  const faqJsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: [
      {
        "@type": "Question",
        name: "What is KENZA SCHOOL OF FUTURE SKILLS?",
        acceptedAnswer: {
          "@type": "Answer",
          text: "KENZA SCHOOL OF FUTURE SKILLS is a dedicated K-12 school initiative by Webory Skills built for Class 5 to Class 12 students, combining practical coding, Python, web creation, AI literacy, and hands-on projects.",
        },
      },
      {
        "@type": "Question",
        name: "How does a school launch this inside existing computer periods?",
        acceptedAnswer: {
          "@type": "Answer",
          text: "Schools can launch within 7 days using zero-install cloud labs. It fits smoothly into 1 to 2 weekly computer or skill periods with ready lesson plans and teacher guides.",
        },
      },
      {
        "@type": "Question",
        name: "Does it support CBSE, ICSE, and State Board schools?",
        acceptedAnswer: {
          "@type": "Answer",
          text: "Yes. Modules align directly with NEP 2020 experiential learning mandates as well as CBSE Skill/AI (402/417), ICSE Computer Applications, and State Board ICT practicals.",
        },
      },
      {
        "@type": "Question",
        name: "Do students need high-end laptops or software installation?",
        acceptedAnswer: {
          "@type": "Answer",
          text: "No. Everything runs inside browser-based cloud sandboxes on standard school lab desktops, Chromebooks, or home devices without installing heavy IDEs.",
        },
      },
      {
        "@type": "Question",
        name: "How is student online safety guaranteed?",
        acceptedAnswer: {
          "@type": "Answer",
          text: "The environment is 100% ad-free with zero external tracking, zero social feed distractions, and a hint-first AI Study Buddy built specifically for school learners.",
        },
      },
      {
        "@type": "Question",
        name: "Are student certificates verifiable by parents and schools?",
        acceptedAnswer: {
          "@type": "Answer",
          text: "Yes. Every project milestone and program completion unlocks a QR-verifiable certificate hosted on Webory Skills.",
        },
      },
    ],
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }}
      />
      <NgpPolicyPage mode="faq" />
    </>
  );
}
