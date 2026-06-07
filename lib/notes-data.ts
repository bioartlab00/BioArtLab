import type { CategoryMeta, NoteMeta } from "./types";

// =============================================================
// Biology Categories — all 11 domains
// =============================================================
export const CATEGORIES: CategoryMeta[] = [
  {
    slug: "cell-biology",
    label: "Cell Biology",
    emoji: "🔬",
    description: "Cell structure, organelles, membrane dynamics, and the cell cycle.",
    color: "bg-green-100",
  },
  {
    slug: "genetics",
    label: "Genetics",
    emoji: "🧬",
    description: "DNA, inheritance, gene expression, CRISPR, and genomics.",
    color: "bg-rose-50",
  },
  {
    slug: "botany",
    label: "Botany",
    emoji: "🌿",
    description: "Plant anatomy, photosynthesis, reproduction, and ecology.",
    color: "bg-green-50",
  },
  {
    slug: "microbiology",
    label: "Microbiology",
    emoji: "🦠",
    description: "Bacteria, viruses, fungi, and microbial ecology.",
    color: "bg-amber-100",
  },
  {
    slug: "ecology",
    label: "Ecology",
    emoji: "🌍",
    description: "Ecosystems, food webs, population dynamics, and conservation.",
    color: "bg-green-50",
  },
  {
    slug: "zoology",
    label: "Zoology",
    emoji: "🐾",
    description: "Animal diversity, behaviour, physiology, and taxonomy.",
    color: "bg-rose-50",
  },
  {
    slug: "biochemistry",
    label: "Biochemistry",
    emoji: "⚗️",
    description: "Metabolic pathways, enzymes, proteins, and molecular biology.",
    color: "bg-amber-100",
  },
  {
    slug: "physiology",
    label: "Physiology",
    emoji: "🫀",
    description: "Organ systems, homeostasis, neurophysiology, and endocrinology.",
    color: "bg-rose-50",
  },
  {
    slug: "anatomy",
    label: "Anatomy",
    emoji: "🦴",
    description: "Human and comparative anatomy — structure, form, and function.",
    color: "bg-green-100",
  },
  {
    slug: "evolutionary-biology",
    label: "Evolutionary Biology",
    emoji: "🦕",
    description: "Natural selection, phylogenetics, speciation, and macroevolution.",
    color: "bg-green-50",
  },
  {
    slug: "bioinformatics",
    label: "Bioinformatics",
    emoji: "💻",
    description: "Sequence analysis, structural biology, and computational genomics.",
    color: "bg-rose-50",
  },
];

export function getCategoryBySlug(slug: string): CategoryMeta | undefined {
  return CATEGORIES.find((c) => c.slug === slug);
}

// =============================================================
// Sample Notes — Phase 1 seed data (will move to MDX files)
// =============================================================
export const SAMPLE_NOTES: NoteMeta[] = [
  {
    slug: "cell-membrane-structure",
    title: "Cell Membrane: Fluid Mosaic Model",
    category: "cell-biology",
    excerpt:
      "An in-depth look at the phospholipid bilayer, membrane proteins, and how the fluid mosaic model explains membrane dynamics.",
    readingTimeMin: 8,
    publishedAt: "2026-05-20",
    tags: ["membrane", "phospholipid", "fluid mosaic", "proteins"],
    featured: true,
  },
  {
    slug: "mitosis-vs-meiosis",
    title: "Mitosis vs Meiosis: A Visual Comparison",
    category: "cell-biology",
    excerpt:
      "Side-by-side breakdown of mitosis and meiosis — phases, differences, and biological significance with labelled diagrams.",
    readingTimeMin: 10,
    publishedAt: "2026-05-22",
    tags: ["mitosis", "meiosis", "cell division", "chromosomes"],
  },
  {
    slug: "dna-replication",
    title: "DNA Replication: Mechanisms & Enzymes",
    category: "genetics",
    excerpt:
      "Semi-conservative replication, helicase, primase, DNA polymerase III, and the proofreading machinery explained.",
    readingTimeMin: 12,
    publishedAt: "2026-05-18",
    tags: ["DNA", "replication", "polymerase", "helicase"],
    featured: true,
  },
  {
    slug: "mendelian-genetics",
    title: "Mendelian Genetics: Laws & Punnett Squares",
    category: "genetics",
    excerpt:
      "Dominance, segregation, and independent assortment — Mendel's pea plant experiments decoded with interactive Punnett squares.",
    readingTimeMin: 9,
    publishedAt: "2026-05-24",
    tags: ["Mendel", "inheritance", "Punnett square", "alleles"],
  },
  {
    slug: "photosynthesis-light-reactions",
    title: "Photosynthesis: Light Reactions & the Z-Scheme",
    category: "botany",
    excerpt:
      "From photon absorption to ATP and NADPH production — the full light-dependent stage with thylakoid membrane diagrams.",
    readingTimeMin: 11,
    publishedAt: "2026-05-15",
    tags: ["photosynthesis", "chloroplast", "Z-scheme", "ATP"],
    featured: true,
  },
  {
    slug: "bacterial-cell-structure",
    title: "Bacterial Cell Structure & Classification",
    category: "microbiology",
    excerpt:
      "Prokaryotic anatomy — cell wall, capsule, flagella, and how Gram staining reveals gram-positive vs gram-negative bacteria.",
    readingTimeMin: 7,
    publishedAt: "2026-05-28",
    tags: ["bacteria", "gram stain", "prokaryote", "cell wall"],
  },
  {
    slug: "glycolysis-pathway",
    title: "Glycolysis: Step-by-Step Pathway",
    category: "biochemistry",
    excerpt:
      "All 10 enzymatic steps of glycolysis, ATP investment vs payoff phase, and net energy yield — with a full pathway diagram.",
    readingTimeMin: 13,
    publishedAt: "2026-05-10",
    tags: ["glycolysis", "glucose", "pyruvate", "ATP", "enzymes"],
    featured: true,
  },
  {
    slug: "natural-selection-mechanisms",
    title: "Natural Selection: Types & Mechanisms",
    category: "evolutionary-biology",
    excerpt:
      "Directional, stabilizing, and disruptive selection explained with population genetics, fitness, and real-world examples.",
    readingTimeMin: 10,
    publishedAt: "2026-05-30",
    tags: ["natural selection", "evolution", "fitness", "adaptation"],
  },
];

export function getNotesByCategory(category: string): NoteMeta[] {
  return SAMPLE_NOTES.filter((n) => n.category === category);
}

export function getFeaturedNotes(limit = 4): NoteMeta[] {
  return SAMPLE_NOTES.filter((n) => n.featured).slice(0, limit);
}
