import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { CATEGORIES, getCategoryBySlug } from "@/lib/notes-data";
import { CategoryNotesClient } from "@/components/notes/CategoryNotesClient";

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

  return <CategoryNotesClient category={cat} />;
}
