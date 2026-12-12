import type { Metadata } from "next";

export const metadata: Metadata = {
  title: {
    default:
      "NEXT GEN SCHOOL TECHNOLOGY | Coding & AI Lab for Schools (Class 5–12) | Webory Skills",
    template: "%s | NEXT GEN SCHOOL TECHNOLOGY",
  },
  description:
    "Technology Built for Better Learning. Next Gen School Technology — an NEP 2020 aligned Coding, Python, Web & AI Lab by Webory Skills for Class 5–12 school students in India.",
  keywords: [
    "Next Gen School Technology",
    "school coding platform India",
    "Class 5 to 12 coding curriculum",
    "NEP 2020 coding AI lab",
    "CBSE computer practical Python HTML",
    "ICSE school coding lab",
    "AI literacy for school students",
    "Student Practice Hub",
    "Webory Skills schools",
  ],
  alternates: {
    canonical: "/nextgen-school-technology",
  },
  openGraph: {
    type: "website",
    locale: "en_IN",
    url: "https://www.weboryskills.in/nextgen-school-technology",
    siteName: "NEXT GEN SCHOOL TECHNOLOGY — Webory Skills",
    title: "NEXT GEN SCHOOL TECHNOLOGY | Coding & AI Lab for Class 5–12 Schools",
    description:
      "NEP 2020 & CBSE/ICSE aligned coding, Python, web creation, AI literacy, and interactive practice labs for Class 5–12 school students.",
    images: [
      {
        url: "/images/ngp/hero-students.jpg",
        width: 1200,
        height: 630,
        alt: "Next Gen School Technology — School Coding and AI Lab by Webory Skills",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "NEXT GEN SCHOOL TECHNOLOGY | Coding & AI Lab for Schools",
    description:
      "Empowering Class 5–12 school students with browser-based Python, HTML, AI Study Buddy, and board practical labs.",
    images: ["/images/ngp/hero-students.jpg"],
  },
  icons: {
    icon: "/images/ngp/ngp-icon.png",
    apple: "/images/ngp/ngp-icon.png",
  },
};

export default function NextGenSchoolTechnologyLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const orgJsonLd = {
    "@context": "https://schema.org",
    "@type": "EducationalOrganization",
    name: "NEXT GEN SCHOOL TECHNOLOGY",
    alternateName: "Next Gen School Technology by Webory Skills",
    url: "https://www.weboryskills.in/nextgen-school-technology",
    logo: "https://www.weboryskills.in/images/ngp/ngp-icon.png",
    image: "https://www.weboryskills.in/images/ngp/hero-students.jpg",
    description:
      "NEP 2020 aligned Coding, Python, Web Development, and AI Literacy platform for Class 5–12 schools in India, built by Webory Skills.",
    areaServed: "IN",
    parentOrganization: {
      "@type": "Organization",
      name: "Webory Skills",
      url: "https://www.weboryskills.in",
    },
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(orgJsonLd) }}
      />
      {children}
    </>
  );
}
