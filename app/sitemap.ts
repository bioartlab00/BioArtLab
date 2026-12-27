import type { MetadataRoute } from "next";
import { CATEGORIES, SAMPLE_NOTES } from "@/lib/notes-data";
import { createClient } from "@/utils/supabase/server";

const BASE_URL = "https://bioartlabs.com";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const now = new Date();

  const staticRoutes: MetadataRoute.Sitemap = [
    {
      url: `${BASE_URL}/`,
      lastModified: now,
      changeFrequency: "daily",
      priority: 1.0,
    },
    {
      url: `${BASE_URL}/studio/new`,
      lastModified: now,
      changeFrequency: "weekly",
      priority: 0.95,
    },
    {
      url: `${BASE_URL}/explore`,
      lastModified: now,
      changeFrequency: "weekly",
      priority: 0.9,
    },
    {
      url: `${BASE_URL}/features`,
      lastModified: now,
      changeFrequency: "weekly",
      priority: 0.9,
    },
    {
      url: `${BASE_URL}/notes`,
      lastModified: now,
      changeFrequency: "daily",
      priority: 0.9,
    },
    {
      url: `${BASE_URL}/jobs`,
      lastModified: now,
      changeFrequency: "daily",
      priority: 0.8,
    },
    {
      url: `${BASE_URL}/about`,
      lastModified: now,
      changeFrequency: "monthly",
      priority: 0.5,
    },
    {
      url: `${BASE_URL}/privacy`,
      lastModified: now,
      changeFrequency: "yearly",
      priority: 0.3,
    },
    {
      url: `${BASE_URL}/terms`,
      lastModified: now,
      changeFrequency: "yearly",
      priority: 0.3,
    },
  ];

  const categoryRoutes: MetadataRoute.Sitemap = CATEGORIES.map((cat) => ({
    url: `${BASE_URL}/notes/${cat.slug}`,
    lastModified: now,
    changeFrequency: "weekly",
    priority: 0.8,
  }));

  const sampleNoteRoutes: MetadataRoute.Sitemap = SAMPLE_NOTES.map((note) => ({
    url: `${BASE_URL}/notes/${note.category}/${note.slug}`,
    lastModified: new Date(note.publishedAt),
    changeFrequency: "monthly",
    priority: 0.7,
  }));

  let publishedDbRoutes: MetadataRoute.Sitemap = [];
  try {
    const supabase = await createClient();
    const { data } = await supabase
      .from("notes")
      .select("id, slug, category_slug, updated_at")
      .eq("publish_status", "published")
      .limit(500);

    if (data && Array.isArray(data)) {
      const seen = new Set(sampleNoteRoutes.map((r) => r.url));
      publishedDbRoutes = data
        .map((n: any) => {
          const cat = n.category_slug || "general";
          const slug = n.slug || n.id;
          const url = `${BASE_URL}/notes/${cat}/${slug}`;
          if (seen.has(url)) return null;
          seen.add(url);
          return {
            url,
            lastModified: n.updated_at ? new Date(n.updated_at) : now,
            changeFrequency: "weekly" as const,
            priority: 0.75,
          };
        })
        .filter(Boolean) as MetadataRoute.Sitemap;
    }
  } catch {
    // Graceful fallback when DB is unreachable during static build
  }

  return [...staticRoutes, ...categoryRoutes, ...sampleNoteRoutes, ...publishedDbRoutes];
}
