import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { CATEGORIES, getCategoryBySlug } from "@/lib/notes-data";
import { CategoryNotesClient } from "@/components/notes/CategoryNotesClient";
import { createClient } from "@/utils/supabase/server";

// ─── Static Params ────────────────────────────────────────────

export async function generateStaticParams() {
  return CATEGORIES.map((cat) => ({ category: cat.slug }));
}

// ─── Dynamic Metadata ─────────────────────────────────────────

export async function generateMetadata({
  params,
}: {
  params: Promise<{ category: string }>;
}): Promise<Metadata> {
  const { category } = await params;
  const cat = getCategoryBySlug(category);

  if (!cat) return { title: "Category Not Found | BioArtLab" };

  return {
    title: `${cat.label} Notes | BioArtLab`,
    description: `Curated ${cat.label} notes for researchers and students. ${cat.description}`,
    keywords: [cat.label, "Biology Notes", "BioArtLab", "Life Science Notes"],
    openGraph: {
      title: `${cat.label} Notes | BioArtLab`,
      description: cat.description,
      type: "website",
      siteName: "BioArtLab",
    },
  };
}

// ─── Page ─────────────────────────────────────────────────────

export default async function CategoryPage({
  params,
}: {
  params: Promise<{ category: string }>;
}) {
  const { category } = await params;
  const cat = getCategoryBySlug(category);

  if (!cat) notFound();

  // Fetch published notes from Supabase filtered by category_slug
  const supabase = await createClient();
  const { data: dbNotes } = await supabase
    .from("notes")
    .select("id, slug, title, excerpt, tags, reading_time_min, featured, updated_at, category_slug, publish_status")
    .eq("publish_status", "published")
    .eq("category_slug", category)
    .order("featured", { ascending: false })
    .order("updated_at", { ascending: false });

  const notes = (dbNotes || []).map((n) => ({
    slug: n.slug || n.id,
    title: n.title || "Untitled",
    category: category,
    excerpt: n.excerpt || "Read this note on BioArtLab.",
    tags: n.tags || [],
    readingTimeMin: n.reading_time_min || 5,
    featured: n.featured || false,
    publishedAt: n.updated_at || new Date().toISOString(),
  }));

  return <CategoryNotesClient category={cat} notes={notes} />;
}
