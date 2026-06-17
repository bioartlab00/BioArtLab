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
    id: "seed-1",
    title: "Osmosis Lab – Observations & Analysis",
    category: "cell-biology",
    tags: ["osmosis", "practical", "potato-cells"],
    coverEmoji: "🔬",
    published: false,
    folderId: "f1",
    createdAt: new Date(Date.now() - 2 * 3600000).toISOString(),
    updatedAt: new Date(Date.now() - 3600000).toISOString(),
    wordCount: 189,
    content: JSON.stringify({
      type: "doc",
      content: [
        { type: "heading", attrs: { level: 1 }, content: [{ type: "text", text: "Osmosis Lab – Observations" }] },
        { type: "paragraph", content: [{ type: "text", text: "Objective: Investigate the effect of different sucrose concentrations on potato cell mass." }] },
        { type: "heading", attrs: { level: 2 }, content: [{ type: "text", text: "Method" }] },
        { type: "bulletList", content: [
          { type: "listItem", content: [{ type: "paragraph", content: [{ type: "text", text: "Cut potato cylinders to 3cm, record initial mass" }] }] },
          { type: "listItem", content: [{ type: "paragraph", content: [{ type: "text", text: "Submerge in 0%, 0.2M, 0.4M, 0.6M, 0.8M, 1.0M sucrose for 24h" }] }] },
          { type: "listItem", content: [{ type: "paragraph", content: [{ type: "text", text: "Blot dry, record final mass, calculate % change" }] }] },
        ]},
        { type: "heading", attrs: { level: 2 }, content: [{ type: "text", text: "Key Conclusion" }] },
        { type: "paragraph", content: [{ type: "text", text: "Water potential of potato ≈ −0.48 MPa. Cells gain mass in hypotonic solutions and lose mass in hypertonic solutions due to osmosis." }] },
      ],
    }),
  },
  {
    id: "seed-2",
    title: "DNA Replication – Exam Notes",
    category: "genetics",
    tags: ["DNA", "replication", "exam", "helicase"],
    coverEmoji: "🧬",
    published: false,
    folderId: "f2",
    createdAt: new Date(Date.now() - 3 * 86400000).toISOString(),
    updatedAt: new Date(Date.now() - 86400000).toISOString(),
    wordCount: 120,
    content: JSON.stringify({
      type: "doc",
      content: [
        { type: "heading", attrs: { level: 1 }, content: [{ type: "text", text: "DNA Replication – Quick Notes" }] },
        { type: "paragraph", content: [{ type: "text", text: "Semi-conservative: each daughter cell gets one original strand + one new strand." }] },
        { type: "heading", attrs: { level: 2 }, content: [{ type: "text", text: "Key Enzymes" }] },
        { type: "bulletList", content: [
          { type: "listItem", content: [{ type: "paragraph", content: [{ type: "text", text: "Helicase — unwinds double helix at replication fork" }] }] },
          { type: "listItem", content: [{ type: "paragraph", content: [{ type: "text", text: "Primase — synthesises RNA primer (5′→3′)" }] }] },
          { type: "listItem", content: [{ type: "paragraph", content: [{ type: "text", text: "DNA Pol III — extends strand 5′→3′ adding dNTPs" }] }] },
          { type: "listItem", content: [{ type: "paragraph", content: [{ type: "text", text: "DNA Pol I — replaces RNA primer with DNA" }] }] },
          { type: "listItem", content: [{ type: "paragraph", content: [{ type: "text", text: "Ligase — joins Okazaki fragments on lagging strand" }] }] },
        ]},
      ],
    }),
  },
  {
    id: "seed-3",
    title: "Krebs Cycle – Summary Sheet",
    category: "biochemistry",
    tags: ["krebs-cycle", "aerobic", "ATP", "exam"],
    coverEmoji: "⚗️",
    published: false,
    folderId: "f3",
    createdAt: new Date(Date.now() - 5 * 86400000).toISOString(),
    updatedAt: new Date(Date.now() - 2 * 86400000).toISOString(),
    wordCount: 98,
    content: JSON.stringify({
      type: "doc",
      content: [
        { type: "heading", attrs: { level: 1 }, content: [{ type: "text", text: "Krebs Cycle – Exam Summary" }] },
        { type: "paragraph", content: [{ type: "text", text: "Occurs in mitochondrial matrix. Per turn of cycle (per acetyl-CoA):" }] },
        { type: "bulletList", content: [
          { type: "listItem", content: [{ type: "paragraph", content: [{ type: "text", text: "3 NADH, 1 FADH₂, 1 ATP (substrate-level phosphorylation)" }] }] },
          { type: "listItem", content: [{ type: "paragraph", content: [{ type: "text", text: "2 CO₂ released" }] }] },
          { type: "listItem", content: [{ type: "paragraph", content: [{ type: "text", text: "Starts with oxaloacetate (4C) + acetyl-CoA (2C) → citrate (6C)" }] }] },
        ]},
        { type: "paragraph", content: [{ type: "text", text: "2 turns per glucose (2 pyruvate → 2 acetyl-CoA via pyruvate decarboxylation)." }] },
      ],
    }),
  },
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
      name: "bioartlab-notes-v1",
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
