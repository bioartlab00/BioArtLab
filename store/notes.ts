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
  { id: "n1", title: "Mendelian Inheritance", category: "genetics", tags: [], coverEmoji: "🧬", published: true, folderId: "f1", createdAt: new Date().toISOString(), updatedAt: new Date().toISOString(), wordCount: 200, content: "{}" },
  { id: "n2", title: "Gene Expression", category: "genetics", tags: [], coverEmoji: "🧬", published: false, folderId: "f1", createdAt: new Date().toISOString(), updatedAt: new Date().toISOString(), wordCount: 150, content: "{}" },
  { id: "n3", title: "Cellular Respiration", category: "cell-biology", tags: [], coverEmoji: "🔬", published: true, folderId: "f2", createdAt: new Date().toISOString(), updatedAt: new Date().toISOString(), wordCount: 300, content: "{}" },
  { id: "n4", title: "Antibiotic Resistance", category: "microbiology", tags: [], coverEmoji: "🦠", published: false, folderId: "f3", createdAt: new Date().toISOString(), updatedAt: new Date().toISOString(), wordCount: 250, content: "{}" },
  { id: "n5", title: "Photosynthesis Process", category: "botany", tags: [], coverEmoji: "🌿", published: true, folderId: "f4", createdAt: new Date().toISOString(), updatedAt: new Date().toISOString(), wordCount: 180, content: "{}" },
  { id: "n6", title: "Cardiovascular System", category: "anatomy", tags: [], coverEmoji: "🫀", published: true, folderId: "f5", createdAt: new Date().toISOString(), updatedAt: new Date().toISOString(), wordCount: 400, content: "{}" },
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
      name: "bioartlab-notes-v3",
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
