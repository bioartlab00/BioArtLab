import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { CATEGORIES, getCategoryBySlug } from "@/lib/notes-data";
import { CategoryNotesClient } from "@/components/notes/CategoryNotesClient";
import { createClient } from "@/utils/supabase/server";
import { createClient as createAdminClient } from "@supabase/supabase-js";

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
    alternates: {
      canonical: `/notes/${cat.slug}`,
    },
    openGraph: {
      title: `${cat.label} Notes | BioArtLab`,
      description: cat.description,
      url: `https://bioartlabs.com/notes/${cat.slug}`,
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
    .select("id, slug, title, excerpt, tags, reading_time_min, featured, updated_at, category_slug, publish_status, user_id")
    .eq("publish_status", "published")
    .eq("category_slug", category)
    .order("featured", { ascending: false })
    .order("updated_at", { ascending: false });

  const adminClient = createAdminClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.SUPABASE_SERVICE_ROLE_KEY!);
  const userIds = Array.from(new Set((dbNotes || []).map((n) => n.user_id).filter(Boolean)));
  const userMap: Record<string, string> = {};
  
  await Promise.all(
    userIds.map(async (id) => {
      const { data } = await adminClient.auth.admin.getUserById(id as string);
      if (data?.user) {
        userMap[id as string] = 
          data.user.user_metadata?.full_name || 
          data.user.user_metadata?.name || 
          "BioArtLab Author";
      }
    })
  );

  const notes = (dbNotes || []).map((n) => ({
    slug: n.slug || n.id,
    title: n.title || "Untitled",
    category: category,
    excerpt: n.excerpt || "Read this note on BioArtLab.",
    tags: n.tags || [],
    readingTimeMin: n.reading_time_min || 5,
    featured: n.featured || false,
    publishedAt: n.updated_at || new Date().toISOString(),
    authorName: userMap[n.user_id] || "BioArtLab Author",
  }));

  return <CategoryNotesClient category={cat} notes={notes} />;
}
