import type { Metadata } from "next";
import { MentorshipClient } from "@/components/mentorship/MentorshipClient";
import { MENTORSHIP_PLANS, MENTORSHIP_FAQS } from "@/lib/data/mentorship";

export const metadata: Metadata = {
    title: "1:1 Engineering Mentorship & Career Coaching | Webory Skills",
    description:
        "Get personalized 1:1 software engineering mentorship in India starting at ₹999/month. Live code reviews, DSA & system design mock interviews, and placement guidance by Webory Skills (MSME UDYAM-BR-26-0208472).",
    keywords: [
        "1:1 software engineering mentorship India",
        "coding mentor India",
        "Webory Skills mentorship",
        "full stack MERN mentor",
        "system design mock interview India",
        "BTech BCA placement preparation mentor",
        "GitHub code review mentorship",
        "affordable coding mentorship online",
    ],
    authors: [{ name: "Mohit Sinha", url: "https://www.linkedin.com/in/mohit0sinha" }],
    creator: "Webory Skills",
    publisher: "Webory Skills",
    alternates: {
        canonical: "/mentorship",
    },
    openGraph: {
        title: "1:1 Engineering Mentorship & Career Coaching | Webory Skills",
        description:
            "Work 1:1 with practicing software engineers on live projects, GitHub PR reviews, DSA, system design, and interview readiness.",
        url: "/mentorship",
        siteName: "Webory Skills",
        images: [
            {
                url: "/og-image.png",
                width: 1200,
                height: 630,
                alt: "Webory Skills 1:1 Engineering Mentorship",
            },
        ],
        locale: "en_IN",
        type: "website",
    },
    twitter: {
        card: "summary_large_image",
        title: "1:1 Engineering Mentorship | Webory Skills",
        description:
            "Personalized 1:1 coding mentorship, PR reviews, and mock interviews for engineering students and developers in India.",
        images: ["/og-image.png"],
    },
};

const mentorshipSchemaJsonLd = {
    "@context": "https://schema.org",
    "@graph": [
        {
            "@type": "BreadcrumbList",
            itemListElement: [
                {
                    "@type": "ListItem",
                    position: 1,
                    name: "Home",
                    item: "https://www.weboryskills.in",
                },
                {
                    "@type": "ListItem",
                    position: 2,
                    name: "1:1 Engineering Mentorship",
                    item: "https://www.weboryskills.in/mentorship",
                },
            ],
        },
        {
            "@type": "Service",
            "@id": "https://www.weboryskills.in/mentorship#service",
            name: "Webory Skills 1:1 Engineering Mentorship Program",
            serviceType: "Software Engineering Mentorship & Career Coaching",
            description:
                "Monthly 1:1 software engineering mentorship featuring live 45-minute video calls, GitHub pull request reviews, custom skill roadmaps, and DSA/System Design mock interviews for students and developers across India.",
            url: "https://www.weboryskills.in/mentorship",
            provider: {
                "@type": "EducationalOrganization",
                "@id": "https://www.weboryskills.in/#organization",
                name: "Webory Skills",
                url: "https://www.weboryskills.in",
                address: {
                    "@type": "PostalAddress",
                    addressLocality: "Patna",
                    addressRegion: "Bihar",
                    addressCountry: "IN",
                },
            },
            areaServed: {
                "@type": "Country",
                name: "India",
            },
            availableChannel: {
                "@type": "ServiceChannel",
                serviceUrl: "https://www.weboryskills.in/mentorship",
                availableLanguage: ["English", "Hindi"],
            },
            hasOfferCatalog: {
                "@type": "OfferCatalog",
                name: "Mentorship Plans",
                itemListElement: MENTORSHIP_PLANS.map((plan) => ({
                    "@type": "Offer",
                    name: `${plan.name} Mentorship Plan`,
                    description: `${plan.cadence}. ${plan.tagline}`,
                    price: plan.price,
                    priceCurrency: "INR",
                    availability: "https://schema.org/InStock",
                    url: "https://www.weboryskills.in/mentorship#plans",
                })),
            },
        },
        {
            "@type": "FAQPage",
            "@id": "https://www.weboryskills.in/mentorship#faq",
            mainEntity: MENTORSHIP_FAQS.map((item) => ({
                "@type": "Question",
                name: item.q,
                acceptedAnswer: {
                    "@type": "Answer",
                    text: item.a,
                },
            })),
        },
    ],
};

export default function MentorshipPage() {
    return (
        <>
            <script
                type="application/ld+json"
                dangerouslySetInnerHTML={{ __html: JSON.stringify(mentorshipSchemaJsonLd) }}
            />
            <MentorshipClient />
        </>
    );
}
