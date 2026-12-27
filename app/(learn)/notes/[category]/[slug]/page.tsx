import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getCategoryBySlug } from "@/lib/notes-data";
import { NoteReader } from "@/components/notes/NoteReader";
import { createClient } from "@/utils/supabase/server";
import { createClient as createSupabaseClient } from "@supabase/supabase-js";

// ─── Dynamic Metadata ─────────────────────────────────────────

export async function generateMetadata({
  params,
}: {
  params: Promise<{ category: string; slug: string }>;
}): Promise<Metadata> {
  const { category, slug } = await params;

  const supabase = await createClient();
  // Try slug column first (for seeded/public notes), then fall back to UUID id
  let note = null;
  const { data: bySlug } = await supabase
    .from("notes")
    .select("*")
    .eq("slug", slug)
    .maybeSingle();

  if (bySlug) {
    note = bySlug;
  } else {
    // slug might actually be a UUID (user-created notes use id as slug)
    const isUuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(slug);
    if (isUuid) {
      const { data: byId } = await supabase.from("notes").select("*").eq("id", slug).maybeSingle();
      note = byId;
    }
  }

  if (!note) {
    return { title: "Note Not Found | BioArtLab" };
  }

  const cat = getCategoryBySlug(category);

  return {
    title: `${note.title} | BioArtLab Notes`,
    description: note.excerpt || "Read this note on BioArtLab.",
    keywords: [
      ...(note.tags || []),
      cat?.label ?? category,
      "Biology Notes",
      "BioArtLab",
      "Life Science Notes",
    ],
    openGraph: {
      title: note.title,
      description: note.excerpt || "Read this note on BioArtLab.",
      type: "article",
      siteName: "BioArtLab",
    },
    twitter: {
      card: "summary",
      title: note.title,
      description: note.excerpt || "Read this note on BioArtLab.",
    },
  };
}

// ─── Page Component ───────────────────────────────────────────

export default async function NoteDetailPage({
  params,
}: {
  params: Promise<{ category: string; slug: string }>;
}) {
  const { category, slug } = await params;

  // Fetch the live note from Supabase by slug (or fall back to UUID id)
  const supabase = await createClient();
  let rawNote = null;

  const { data: bySlug } = await supabase.from("notes").select("*").eq("slug", slug).maybeSingle();
  if (bySlug) {
    rawNote = bySlug;
  } else {
    const isUuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(slug);
    if (isUuid) {
      const { data: byId } = await supabase.from("notes").select("*").eq("id", slug).maybeSingle();
      rawNote = byId;
    }
  }

  if (!rawNote) {
    notFound();
  }

  const noteSlug = rawNote.slug || rawNote.id;
  const noteCategory = rawNote.category_slug || category;

  // Fetch author name using admin API
  let authorName = "BioArtLab Author";
  if (rawNote.user_id) {
    try {
      const adminClient = createSupabaseClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.SUPABASE_SERVICE_ROLE_KEY!);
      const { data } = await adminClient.auth.admin.getUserById(rawNote.user_id);
      if (data?.user) {
        authorName = data.user.user_metadata?.full_name || data.user.user_metadata?.name || "BioArtLab Author";
      }
    } catch (e) {
      console.error("Failed to fetch author", e);
    }
  }

  // JSON-LD structured data for the article
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: rawNote.title,
    description: rawNote.excerpt || "Read this note on BioArtLab.",
    keywords: (rawNote.tags || []).join(", "),
    datePublished: rawNote.updated_at,
    publisher: {
      "@type": "Organization",
      name: "BioArtLab",
      url: "https://bioartlabs.com",
    },
    mainEntityOfPage: {
      "@type": "WebPage",
      "@id": `https://bioartlabs.com/notes/${noteCategory}/${noteSlug}`,
    },
  };

  // Format the note for the client component
  const initialNote = {
    id: rawNote.id,
    title: rawNote.title,
    category: noteCategory,
    tags: rawNote.tags || [],
    excerpt: rawNote.excerpt || "Read this note on BioArtLab.",
    content: rawNote.content,
    wordCount: rawNote.word_count || 100,
    readingTimeMin: rawNote.reading_time_min || Math.max(1, Math.ceil((rawNote.word_count || 100) / 200)),
    publishedAt: rawNote.updated_at,
    slug: noteSlug,
    featured: rawNote.featured || false,
    authorName,
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <NoteReader initialNote={initialNote} slug={noteSlug} category={noteCategory} />
    </>
  );
}
