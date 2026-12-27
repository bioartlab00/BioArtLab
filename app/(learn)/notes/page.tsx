import type { Metadata } from "next";
import { NotesDirectoryClient } from "@/components/notes/NotesDirectoryClient";
import { SAMPLE_NOTES, CATEGORIES } from "@/lib/notes-data";
import { createClient } from "@/utils/supabase/server";

export const metadata: Metadata = {
  title: "Biology Note Directory | BioArtLab",
  description:
    "Browse 200+ curated biology notes across 12 disciplines — Cell Biology, Genetics, Biochemistry, Botany, Ecology, Physiology and more. Written for researchers and students.",
  keywords: [
    "Biology Notes",
    "Cell Biology Notes",
    "Genetics Notes",
    "Biochemistry Study Notes",
    "Life Science Notes Online",
    "BioArtLab Notes",
    "Free Biology Notes",
  ],
  openGraph: {
    title: "Biology Note Directory | BioArtLab",
    description:
      "200+ curated biology notes across 12 disciplines — free for researchers and students.",
    url: "https://bioartlabs.com/notes",
    type: "website",
    images: [{ url: "/Logo/BioArtlab.png", width: 1200, height: 630, alt: "BioArtLab Notes" }],
  },
  twitter: {
    card: "summary_large_image",
    images: ["/Logo/BioArtlab.png"],
  },
  alternates: {
    canonical: "/notes",
  },
};

// JSON-LD: ItemList of notes for rich snippets
const jsonLd = {
  "@context": "https://schema.org",
  "@type": "ItemList",
  name: "BioArtLab Biology Notes",
  description:
    "A curated directory of biology notes across 12 life science disciplines.",
  numberOfItems: SAMPLE_NOTES.length,
  itemListElement: SAMPLE_NOTES.map((note, i) => ({
    "@type": "ListItem",
    position: i + 1,
    name: note.title,
    url: `https://bioartlabs.com/notes/${note.category}/${note.slug}`,
    description: note.excerpt,
  })),
};

export default async function NotesPage() {
  const supabase = await createClient();
  
  // Fetch only published notes to get accurate counts per category
  const { data: notes } = await supabase
    .from("notes")
    .select("category_slug")
    .eq("publish_status", "published");

  const categoryCounts: Record<string, number> = {};
  if (notes) {
    notes.forEach((note) => {
      const cat = note.category_slug || "general";
      categoryCounts[cat] = (categoryCounts[cat] || 0) + 1;
    });
  }

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <main className="flex flex-col min-h-screen">
        <NotesDirectoryClient categoryCounts={categoryCounts} />
      </main>
    </>
  );
}
