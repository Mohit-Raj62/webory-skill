import type { Metadata } from "next";
import { after } from "next/server";
import { getMergedPublishedBlogs } from "@/lib/blog-queries";
import { BlogListClient } from "@/components/blog/BlogListClient";
import { runAutoBlogIfDue } from "@/lib/ai-blog-generator";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
    title: "Webory Skills Blog | Engineering Roadmaps, Internships & Career Guides",
    description:
        "Read official tech guides by Webory Skills: Full-Stack MERN & Next.js roadmaps, verified internship NOC guides, QR certificate verification, system design, and software engineering career tips in India.",
    keywords: [
        "Webory Skills blog",
        "Webory Skills",
        "Full Stack MERN roadmap India",
        "College internship NOC guide",
        "tech internships India",
        "QR verified internship certificate",
        "engineering career advice India",
        "Mohit Sinha Webory Skills",
    ],
    authors: [{ name: "Mohit Sinha", url: "https://www.linkedin.com/in/mohit0sinha" }],
    creator: "Webory Skills",
    publisher: "Webory Skills",
    alternates: {
        canonical: "/blog",
    },
    openGraph: {
        title: "Webory Skills Blog | Engineering & Career Journal",
        description:
            "Practical engineering roadmaps, internship guides, and career insights from Webory Skills (Govt. MSME Recognized EdTech).",
        url: "/blog",
        siteName: "Webory Skills",
        images: [
            {
                url: "/og-image.png",
                width: 1200,
                height: 630,
                alt: "Webory Skills Engineering & Career Blog",
            },
        ],
        locale: "en_IN",
        type: "website",
    },
    twitter: {
        card: "summary_large_image",
        title: "Webory Skills Blog | Engineering Roadmaps & Guides",
        description:
            "Practical full-stack development, internship NOC, and engineering career insights by Webory Skills.",
        images: ["/og-image.png"],
    },
};

export default async function BlogPage() {
    after(async () => {
        await runAutoBlogIfDue();
    });
    const blogs = await getMergedPublishedBlogs();
    const categories = Array.from(new Set(blogs.map((b) => b.category)));

    const blogIndexJsonLd = {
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
                        name: "Webory Skills Blog",
                        item: "https://www.weboryskills.in/blog",
                    },
                ],
            },
            {
                "@type": "Blog",
                "@id": "https://www.weboryskills.in/blog#blog",
                name: "Webory Skills Engineering & Career Blog",
                description:
                    "Official engineering roadmaps, internship documentation guides, and career resources published by Webory Skills.",
                url: "https://www.weboryskills.in/blog",
                inLanguage: "en-IN",
                publisher: {
                    "@type": "EducationalOrganization",
                    "@id": "https://www.weboryskills.in/#organization",
                    name: "Webory Skills",
                    url: "https://www.weboryskills.in",
                },
                blogPost: blogs.slice(0, 10).map((post) => ({
                    "@type": "BlogPosting",
                    headline: post.title,
                    description: post.excerpt,
                    url: `https://www.weboryskills.in/blog/${post.slug}`,
                    datePublished: post.publishedAt,
                    author: {
                        "@type": "Person",
                        name: `${post.author.firstName} ${post.author.lastName}`.trim(),
                    },
                })),
            },
        ],
    };

    return (
        <>
            <script
                type="application/ld+json"
                dangerouslySetInnerHTML={{ __html: JSON.stringify(blogIndexJsonLd) }}
            />
            <BlogListClient initialBlogs={blogs} categories={categories} />
        </>
    );
}
