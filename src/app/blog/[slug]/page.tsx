import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getPublishedBlogBySlug } from "@/lib/blog-queries";
import { BlogDetailClient } from "@/components/blog/BlogDetailClient";

export const dynamic = "force-dynamic";

interface BlogPostPageProps {
    params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: BlogPostPageProps): Promise<Metadata> {
    const { slug } = await params;
    const { blog } = await getPublishedBlogBySlug(slug);

    if (!blog) {
        return {
            title: "Post Not Found | Webory Skills Blog",
            description: "The requested Webory Skills article could not be found.",
        };
    }

    const authorName = `${blog.author.firstName} ${blog.author.lastName}`.trim();
    const ogImage = blog.coverImage || "/og-image.png";

    return {
        title: `${blog.title} | Webory Skills`,
        description: blog.excerpt,
        keywords: [...blog.tags, "Webory Skills", blog.category],
        authors: [{ name: authorName }],
        creator: authorName,
        publisher: "Webory Skills",
        alternates: {
            canonical: `/blog/${blog.slug}`,
        },
        openGraph: {
            title: blog.title,
            description: blog.excerpt,
            url: `/blog/${blog.slug}`,
            siteName: "Webory Skills",
            type: "article",
            publishedTime: blog.publishedAt,
            authors: [authorName],
            tags: blog.tags,
            images: [
                {
                    url: ogImage,
                    width: 1200,
                    height: 630,
                    alt: blog.title,
                },
            ],
            locale: "en_IN",
        },
        twitter: {
            card: "summary_large_image",
            title: blog.title,
            description: blog.excerpt,
            images: [ogImage],
        },
    };
}

export default async function BlogPostPage({ params }: BlogPostPageProps) {
    const { slug } = await params;
    const { blog, related } = await getPublishedBlogBySlug(slug);

    if (!blog) {
        notFound();
    }

    const authorName = `${blog.author.firstName} ${blog.author.lastName}`.trim();
    const graphItems: Record<string, unknown>[] = [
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
                    name: "Blog",
                    item: "https://www.weboryskills.in/blog",
                },
                {
                    "@type": "ListItem",
                    position: 3,
                    name: blog.title,
                    item: `https://www.weboryskills.in/blog/${blog.slug}`,
                },
            ],
        },
        {
            "@type": "BlogPosting",
            "@id": `https://www.weboryskills.in/blog/${blog.slug}#article`,
            headline: blog.title,
            description: blog.excerpt,
            url: `https://www.weboryskills.in/blog/${blog.slug}`,
            mainEntityOfPage: `https://www.weboryskills.in/blog/${blog.slug}`,
            image: blog.coverImage || "https://www.weboryskills.in/og-image.png",
            datePublished: blog.publishedAt,
            dateModified: blog.publishedAt,
            articleSection: blog.category,
            keywords: blog.tags.join(", "),
            inLanguage: "en-IN",
            author: {
                "@type": "Person",
                name: authorName,
            },
            publisher: {
                "@type": "EducationalOrganization",
                "@id": "https://www.weboryskills.in/#organization",
                name: "Webory Skills",
                url: "https://www.weboryskills.in",
                logo: {
                    "@type": "ImageObject",
                    url: "https://www.weboryskills.in/assets/webory-official-seal.png",
                },
            },
        },
    ];

    if (blog.faqs && blog.faqs.length > 0) {
        graphItems.push({
            "@type": "FAQPage",
            "@id": `https://www.weboryskills.in/blog/${blog.slug}#faq`,
            mainEntity: blog.faqs.map((faq) => ({
                "@type": "Question",
                name: faq.q,
                acceptedAnswer: {
                    "@type": "Answer",
                    text: faq.a,
                },
            })),
        });
    }

    const articleSchemaJsonLd = {
        "@context": "https://schema.org",
        "@graph": graphItems,
    };

    return (
        <>
            <script
                type="application/ld+json"
                dangerouslySetInnerHTML={{ __html: JSON.stringify(articleSchemaJsonLd) }}
            />
            <BlogDetailClient blog={blog} related={related} />
        </>
    );
}
