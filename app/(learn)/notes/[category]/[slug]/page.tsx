import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { CATEGORIES, SAMPLE_NOTES, getCategoryBySlug } from "@/lib/notes-data";
import { NoteReader } from "@/components/notes/NoteReader";

// ─── Static Params ────────────────────────────────────────────
// Pre-generate all known note pages at build time

export async function generateStaticParams() {
  return SAMPLE_NOTES.map((note) => ({
    category: note.category,
    slug: note.slug,
  }));
}

// ─── Dynamic Metadata ─────────────────────────────────────────

export async function generateMetadata({
  params,
}: {
  params: Promise<{ category: string; slug: string }>;
}): Promise<Metadata> {
  const { category, slug } = await params;
  const note = SAMPLE_NOTES.find(
    (n) => n.category === category && n.slug === slug
  );

  if (!note) {
    return {
      title: "Note Not Found | BioArtLab",
    };
  }

  const cat = getCategoryBySlug(category);

  return {
    title: `${note.title} | BioArtLab Notes`,
    description: note.excerpt,
    keywords: [
      ...note.tags,
      cat?.label ?? category,
      "Biology Notes",
      "BioArtLab",
      "Life Science Notes",
    ],
    openGraph: {
      title: note.title,
      description: note.excerpt,
      type: "article",
      siteName: "BioArtLab",
    },
    twitter: {
      card: "summary",
      title: note.title,
      description: note.excerpt,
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

  // Try to find the note in the statically generated sample notes
  const initialNote = SAMPLE_NOTES.find(
    (n) => n.category === category && n.slug === slug
  ) || null;

  // JSON-LD structured data for the article (only for sample notes)
  const jsonLd = initialNote ? {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: initialNote.title,
    description: initialNote.excerpt,
    keywords: initialNote.tags.join(", "),
    datePublished: initialNote.publishedAt,
    publisher: {
      "@type": "Organization",
      name: "BioArtLab",
      url: "https://bioartlab.com",
    },
    mainEntityOfPage: {
      "@type": "WebPage",
      "@id": `https://bioartlab.com/notes/${initialNote.category}/${initialNote.slug}`,
    },
  } : null;

  return (
    <>
      {jsonLd && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
      )}
      <NoteReader initialNote={initialNote} slug={slug} category={category} />
    </>
  );
}
