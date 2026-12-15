import type { Metadata } from "next";

export const metadata: Metadata = {
  title: {
    default:
      "KENZA SCHOOL OF FUTURE SKILLS | Coding & AI Lab for Schools (Class 5–12) | Webory Skills",
    template: "%s | KENZA SCHOOL OF FUTURE SKILLS",
  },
  description:
    "Technology Built for Better Learning. Kenza School of Future Skills — an NEP 2020 aligned Coding, Python, Web & AI Lab invented by Webory Skills for Class 5–12 school students in India.",
  keywords: [
    "Kenza School of Future Skills",
    "Kenza coding platform India",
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
    siteName: "KENZA SCHOOL OF FUTURE SKILLS — Webory Skills",
    title: "KENZA SCHOOL OF FUTURE SKILLS | Coding & AI Lab for Class 5–12 Schools",
    description:
      "NEP 2020 & CBSE/ICSE aligned coding, Python, web creation, AI literacy, and interactive practice labs for Class 5–12 school students.",
    images: [
      {
        url: "/images/ngp/hero-students.jpg",
        width: 1200,
        height: 630,
        alt: "Kenza School of Future Skills — School Coding and AI Lab by Webory Skills",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "KENZA SCHOOL OF FUTURE SKILLS | Coding & AI Lab for Schools",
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
    name: "KENZA SCHOOL OF FUTURE SKILLS",
    alternateName: "Kenza School of Future Skills by Webory Skills",
    url: "https://www.weboryskills.in/nextgen-school-technology",
    logo: "https://www.weboryskills.in/images/ngp/ngp-icon.png",
    image: "https://www.weboryskills.in/images/ngp/hero-students.jpg",
    description:
      "NEP 2020 aligned Coding, Python, Web Development, and AI Literacy platform for Class 5–12 schools in India, invented by Webory Skills.",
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
