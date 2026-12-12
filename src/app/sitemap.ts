import { MetadataRoute } from "next";
import dbConnect from "@/lib/db";
import Course from "@/models/Course";
import Internship from "@/models/Internship";
import { getMergedPublishedBlogs } from "@/lib/blog-queries";

export const dynamic = "force-dynamic";

const BASE_URL = "https://www.weboryskills.in";

function safeDate(value: unknown, fallback: Date): Date {
  if (!value) return fallback;
  const parsed = value instanceof Date ? value : new Date(String(value));
  return Number.isNaN(parsed.getTime()) ? fallback : parsed;
}

function buildDynamicUrl(prefix: string, slugOrId: unknown): string | null {
  if (!slugOrId) return null;
  const raw = String(slugOrId).trim();
  if (!raw) return null;
  // Encode spaces and reserved XML/URI characters so every <loc> passes Google Search Console validation
  return `${BASE_URL}${prefix}/${encodeURIComponent(raw)}`;
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const now = new Date();

  let courses: any[] = [];
  let internships: any[] = [];
  let blogs: any[] = [];

  try {
    await dbConnect();
    [courses, internships, blogs] = await Promise.all([
      Course.find({ isAvailable: { $ne: false } })
        .select("_id title slug updatedAt")
        .lean(),
      Internship.find({ isActive: { $ne: false } })
        .select("_id title slug updatedAt")
        .lean(),
      getMergedPublishedBlogs(),
    ]);
  } catch (err) {
    console.error("Sitemap dynamic fetch error:", err);
  }

  const courseUrls: MetadataRoute.Sitemap = courses
    .map((course) => {
      const url = buildDynamicUrl("/courses", course.slug || course._id);
      if (!url) return null;
      return {
        url,
        lastModified: safeDate(course.updatedAt, now),
        changeFrequency: "weekly" as const,
        priority: 0.8,
      };
    })
    .filter((entry): entry is NonNullable<typeof entry> => entry !== null);

  const internshipUrls: MetadataRoute.Sitemap = internships
    .map((internship) => {
      const url = buildDynamicUrl("/internships", internship.slug || internship._id);
      if (!url) return null;
      return {
        url,
        lastModified: safeDate(internship.updatedAt, now),
        changeFrequency: "weekly" as const,
        priority: 0.8,
      };
    })
    .filter((entry): entry is NonNullable<typeof entry> => entry !== null);

  const blogUrls: MetadataRoute.Sitemap = blogs
    .map((post) => {
      const url = buildDynamicUrl("/blog", post.slug);
      if (!url) return null;
      return {
        url,
        lastModified: safeDate(post.publishedAt, now),
        changeFrequency: "monthly" as const,
        priority: 0.75,
      };
    })
    .filter((entry): entry is NonNullable<typeof entry> => entry !== null);

  const entries: MetadataRoute.Sitemap = [
    {
      url: BASE_URL,
      lastModified: now,
      changeFrequency: "daily",
      priority: 1,
    },
    {
      url: `${BASE_URL}/courses`,
      lastModified: now,
      changeFrequency: "daily",
      priority: 0.9,
    },
    {
      url: `${BASE_URL}/internships`,
      lastModified: now,
      changeFrequency: "daily",
      priority: 0.9,
    },
    {
      url: `${BASE_URL}/mentorship`,
      lastModified: now,
      changeFrequency: "weekly",
      priority: 0.8,
    },
    {
      url: `${BASE_URL}/blog`,
      lastModified: now,
      changeFrequency: "daily",
      priority: 0.85,
    },
    {
      url: `${BASE_URL}/about`,
      lastModified: now,
      changeFrequency: "monthly",
      priority: 0.5,
    },
    {
      url: `${BASE_URL}/contact`,
      lastModified: now,
      changeFrequency: "monthly",
      priority: 0.5,
    },
    {
      url: `${BASE_URL}/nextgen-school-technology`,
      lastModified: now,
      changeFrequency: "weekly",
      priority: 0.95,
    },
    {
      url: `${BASE_URL}/nextgen-school-technology/student-hub`,
      lastModified: now,
      changeFrequency: "weekly",
      priority: 0.9,
    },
    {
      url: `${BASE_URL}/nextgen-school-technology/program`,
      lastModified: now,
      changeFrequency: "weekly",
      priority: 0.85,
    },
    {
      url: `${BASE_URL}/nextgen-school-technology/for-school`,
      lastModified: now,
      changeFrequency: "weekly",
      priority: 0.85,
    },
    {
      url: `${BASE_URL}/nextgen-school-technology/benefits`,
      lastModified: now,
      changeFrequency: "monthly",
      priority: 0.8,
    },
    {
      url: `${BASE_URL}/nextgen-school-technology/about`,
      lastModified: now,
      changeFrequency: "monthly",
      priority: 0.8,
    },
    {
      url: `${BASE_URL}/nextgen-school-technology/faq`,
      lastModified: now,
      changeFrequency: "monthly",
      priority: 0.75,
    },
    {
      url: `${BASE_URL}/nextgen-school-technology/privacy`,
      lastModified: now,
      changeFrequency: "yearly",
      priority: 0.4,
    },
    {
      url: `${BASE_URL}/nextgen-school-technology/terms`,
      lastModified: now,
      changeFrequency: "yearly",
      priority: 0.4,
    },
    ...courseUrls,
    ...internshipUrls,
    ...blogUrls,
  ];

  // Deduplicate URLs so Google Search Console never flags duplicate <loc> entries
  const seen = new Set<string>();
  return entries.filter((item) => {
    if (seen.has(item.url)) return false;
    seen.add(item.url);
    return true;
  });
}
