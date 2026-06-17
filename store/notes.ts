// =============================================================
// BioArtLab — User Notes Store (Zustand)
// All notes are stored locally (Phase 1). Phase 2 → Supabase.
// =============================================================
import { create } from "zustand";
import { persist } from "zustand/middleware";
import { CATEGORIES } from "@/lib/notes-data";
import type { BioCategory } from "@/lib/types";

// ─── Types ───────────────────────────────────────────────────
export interface UserNote {
  id: string;
  title: string;
  content: string;          // TipTap JSON string
  category: BioCategory | "general";
  tags: string[];
  coverEmoji: string;
  createdAt: string;        // ISO
  updatedAt: string;        // ISO
  wordCount: number;
  published: boolean;       // true = visible on public notes feed
  folderId: string | null;
}

// ─── Store Interface ──────────────────────────────────────────
interface NotesStore {
  notes: UserNote[];

  createNote: (partial?: Partial<UserNote>) => string;   // returns new note id
  updateNote: (id: string, patch: Partial<UserNote>) => void;
  deleteNote: (id: string) => void;
  getNote: (id: string) => UserNote | undefined;
}

// ─── Cover emojis by category ────────────────────────────────
const CATEGORY_EMOJI: Record<string, string> = {
  "cell-biology": "🔬",
  genetics: "🧬",
  botany: "🌿",
  microbiology: "🦠",
  ecology: "🌍",
  zoology: "🐾",
  biochemistry: "⚗️",
  physiology: "🫀",
  anatomy: "🫁",
  "evolutionary-biology": "🦕",
  bioinformatics: "💻",
  general: "📓",
};

// ─── Seed notes ───────────────────────────────────────────────
const SEED: UserNote[] = [
  {
    id: "demo-note-1",
    title: "Mitochondrial Function & Cellular Respiration",
    category: "cell-biology",
    tags: ["mitochondria", "respiration", "ATP", "krebs-cycle"],
    coverEmoji: "🔬",
    published: true,
    folderId: "f1",
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    wordCount: 150,
    content: JSON.stringify({
      type: "doc",
      content: [
        { type: "heading", attrs: { level: 1 }, content: [{ type: "text", text: "Mitochondrial Function" }] },
        { type: "paragraph", content: [{ type: "text", text: "The mitochondria are double-membrane-bound organelles found in most eukaryotic organisms. They generate most of the cell's supply of adenosine triphosphate (ATP), used as a source of chemical energy." }] },
        {
          type: "callout",
          attrs: { label: "KEY INSIGHT" },
          content: [{ type: "paragraph", content: [{ type: "text", text: "Mitochondria have their own independent genome that shows substantial similarity to bacterial genomes, supporting the endosymbiotic theory." }] }]
        },
        { type: "heading", attrs: { level: 2 }, content: [{ type: "text", text: "Stages of Respiration" }] },
        {
          type: "bulletList",
          content: [
            { type: "listItem", content: [{ type: "paragraph", content: [{ type: "text", text: "Glycolysis (in cytoplasm)" }] }] },
            { type: "listItem", content: [{ type: "paragraph", content: [{ type: "text", text: "Krebs Cycle / Citric Acid Cycle (in matrix)" }] }] },
            { type: "listItem", content: [{ type: "paragraph", content: [{ type: "text", text: "Electron Transport Chain (on inner membrane)" }] }] },
          ]
        },
        {
          type: "keyTerms",
          attrs: {
            terms: [
              { term: "ATP", definition: "Adenosine triphosphate, the primary energy currency of the cell." },
              { term: "Cristae", definition: "Folds of the inner mitochondrial membrane that increase surface area." }
            ]
          }
        },
        {
          type: "summary",
          content: [{ type: "paragraph", content: [{ type: "text", text: "In summary, mitochondria are the powerhouses of the cell, orchestrating cellular respiration through a highly organized membrane structure." }] }]
        }
      ],
    }),
  }
];

// ─── Store ───────────────────────────────────────────────────
export const useNotesStore = create<NotesStore>()(
  persist(
    (set, get) => ({
      notes: SEED,

      createNote: (partial = {}) => {
        const id = `note-${crypto.randomUUID()}`;
        const now = new Date().toISOString();
        const base: UserNote = {
          id,
          title: "Untitled Note",
          category: "general",
          tags: [],
          coverEmoji: CATEGORY_EMOJI["general"],
          content: JSON.stringify({ type: "doc", content: [{ type: "paragraph" }] }),
          createdAt: now,
          updatedAt: now,
          wordCount: 0,
          published: false,
          folderId: null,
        };
        const merged = Object.assign({}, base, partial);
        merged.coverEmoji = CATEGORY_EMOJI[merged.category] ?? "📓";
        set(s => ({ notes: [merged, ...s.notes] }));
        return id;
      },

      updateNote: (id, patch) =>
        set(s => ({
          notes: s.notes.map(n =>
            n.id === id
              ? { ...n, ...patch, updatedAt: new Date().toISOString(), coverEmoji: CATEGORY_EMOJI[patch.category ?? n.category] ?? n.coverEmoji }
              : n
          ),
        })),

      deleteNote: (id) => set(s => ({ notes: s.notes.filter(n => n.id !== id) })),

      getNote: (id) => get().notes.find(n => n.id === id),
    }),
    {
      name: "bioartlab-notes-v2",
      partialize: (s) => ({ notes: s.notes }),
    }
  )
);

// ─── Helpers ─────────────────────────────────────────────────
export const ALL_NOTE_CATEGORIES = [
  { value: "general",             label: "General",             emoji: "📓" },
  ...CATEGORIES.map(c => ({ value: c.slug, label: c.label, emoji: c.emoji })),
] as const;

export function countWords(html: string): number {
  const text = html.replace(/<[^>]+>/g, " ").trim();
  return text ? text.split(/\s+/).filter(Boolean).length : 0;
}
