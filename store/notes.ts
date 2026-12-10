
import { create } from "zustand";
import { persist } from "zustand/middleware";
import { CATEGORIES } from "@/lib/notes-data";
import type { BioCategory } from "@/lib/types";

// ─── Types ───────────────────────────────────────────────────
export interface UserNote {
  id: string;
  slug?: string;
  title: string;
  content: string;          // TipTap JSON string
  category: BioCategory | "general";
  tags: string[];
  coverEmoji: string;
  createdAt: string;        // ISO
  updatedAt: string;        // ISO
  wordCount: number;
  readingTimeMin?: number;
  publishStatus: "draft" | "in_review" | "published";
  folderId: string | null;
}

// ─── Store Interface ──────────────────────────────────────────
interface NotesStore {
  notes: UserNote[];
  isLoaded: boolean;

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
  immunology: "🛡️",
  general: "📓",
};

// ─── Seed notes ───────────────────────────────────────────────
const SEED: UserNote[] = [
  { id: "n1", title: "Mendelian Inheritance", category: "genetics", tags: [], coverEmoji: "🧬", publishStatus: "published", folderId: "f1", createdAt: new Date().toISOString(), updatedAt: new Date().toISOString(), wordCount: 200, content: "{}" },
  { id: "n2", title: "Gene Expression", category: "genetics", tags: [], coverEmoji: "🧬", publishStatus: "draft", folderId: "f1", createdAt: new Date().toISOString(), updatedAt: new Date().toISOString(), wordCount: 150, content: "{}" },
  { id: "n3", title: "Cellular Respiration", category: "cell-biology", tags: [], coverEmoji: "🔬", publishStatus: "published", folderId: "f2", createdAt: new Date().toISOString(), updatedAt: new Date().toISOString(), wordCount: 300, content: "{}" },
  { id: "n4", title: "Antibiotic Resistance", category: "microbiology", tags: [], coverEmoji: "🦠", publishStatus: "draft", folderId: "f3", createdAt: new Date().toISOString(), updatedAt: new Date().toISOString(), wordCount: 250, content: "{}" },
  { id: "n5", title: "Photosynthesis Process", category: "botany", tags: [], coverEmoji: "🌿", publishStatus: "published", folderId: "f4", createdAt: new Date().toISOString(), updatedAt: new Date().toISOString(), wordCount: 180, content: "{}" },
  { id: "n6", title: "Cardiovascular System", category: "anatomy", tags: [], coverEmoji: "🫀", publishStatus: "published", folderId: "f5", createdAt: new Date().toISOString(), updatedAt: new Date().toISOString(), wordCount: 400, content: "{}" },
];

import { createClient } from "@/utils/supabase/client";

// ─── Store ───────────────────────────────────────────────────
export const useNotesStore = create<NotesStore>()(
  (set, get) => ({
    notes: [],
    isLoaded: false,

    createNote: (partial = {}) => {
      const id = crypto.randomUUID();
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
        publishStatus: "draft",
        folderId: null,
      };
      const merged = Object.assign({}, base, partial);
      merged.coverEmoji = CATEGORY_EMOJI[merged.category] ?? "📓";

      set(s => ({ notes: [merged, ...s.notes] }));

      // Sync to Supabase asynchronously
      (async () => {
        const supabase = createClient();
        const { data: { user } } = await supabase.auth.getUser();
        if (!user) return;

        // Lookup category UUID
        const { data: catData } = await supabase.from('categories').select('id').eq('slug', merged.category).maybeSingle();
        const category_id = catData ? catData.id : null;

        await supabase.from('notes').insert({
          id, // Use client-generated UUID
          user_id: user.id,
          folder_id: merged.folderId,
          title: merged.title,
          content: typeof merged.content === 'string' ? JSON.parse(merged.content) : merged.content,
          category_id,
          category_slug: merged.category,
          tags: merged.tags,
          cover_emoji: merged.coverEmoji,
          word_count: merged.wordCount,
          publish_status: merged.publishStatus,
        });
      })();

      return id;
    },

    updateNote: (id, patch) => {
      let finalEmoji = patch.coverEmoji;
      set(s => ({
        notes: s.notes.map(n => {
          if (n.id === id) {
            const calculatedEmoji = CATEGORY_EMOJI[patch.category ?? n.category] ?? n.coverEmoji;
            finalEmoji = patch.coverEmoji ?? calculatedEmoji;
            return { ...n, ...patch, updatedAt: new Date().toISOString(), coverEmoji: finalEmoji };
          }
          return n;
        }),
      }));

      // Sync to Supabase
      (async () => {
        const supabase = createClient();
        const updateData: any = {};
        if (patch.title !== undefined) updateData.title = patch.title;
        if (patch.content !== undefined) {
          try {
            updateData.content = typeof patch.content === 'string' && patch.content.trim() !== '' ? JSON.parse(patch.content) : patch.content;
          } catch (e) {
            updateData.content = patch.content;
          }
        }
        if (patch.tags !== undefined) updateData.tags = patch.tags;
        if (patch.wordCount !== undefined) updateData.word_count = patch.wordCount;
        if (patch.publishStatus !== undefined) updateData.publish_status = patch.publishStatus;
        if (patch.folderId !== undefined) updateData.folder_id = patch.folderId;
        if (finalEmoji !== undefined) updateData.cover_emoji = finalEmoji;

        if (patch.category !== undefined) {
          updateData.category_slug = patch.category;
          const { data: catData } = await supabase.from('categories').select('id').eq('slug', patch.category).maybeSingle();
          if (catData) updateData.category_id = catData.id;
        }

        if (Object.keys(updateData).length > 0) {
          await supabase.from('notes').update(updateData).eq('id', id);
        }
      })();
    },

    deleteNote: (id) => {
      set(s => ({ notes: s.notes.filter(n => n.id !== id) }));
      (async () => {
        const supabase = createClient();
        await supabase.from('notes').delete().eq('id', id);
      })();
    },

    getNote: (id) => get().notes.find(n => n.id === id),
  })
);

export const fetchNotes = async () => {
  const supabase = createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    useNotesStore.setState({ notes: [], isLoaded: true });
    return;
  }

  const { data, error } = await supabase
    .from('notes')
    .select('id, slug, title, category_slug, tags, cover_emoji, created_at, updated_at, word_count, reading_time_min, publish_status, folder_id')
    .eq('user_id', user.id)
    .order('updated_at', { ascending: false });

  if (data) {
    const notes: UserNote[] = data.map((n: any) => ({
      id: n.id,
      slug: n.slug,
      title: n.title,
      content: "",
      category: n.category_slug || "general",
      tags: n.tags || [],
      coverEmoji: n.cover_emoji || "📓",
      createdAt: n.created_at,
      updatedAt: n.updated_at,
      wordCount: n.word_count || 0,
      readingTimeMin: n.reading_time_min || (n.word_count ? Math.max(1, Math.ceil(n.word_count / 200)) : 1),
      publishStatus: n.publish_status || "draft",
      folderId: n.folder_id,
    }));
    useNotesStore.setState({ notes, isLoaded: true });
  } else {
    useNotesStore.setState({ isLoaded: true });
  }
};

// ─── Helpers ─────────────────────────────────────────────────
export const ALL_NOTE_CATEGORIES: { value: BioCategory | "general", label: string, emoji: string }[] = [
  { value: "general", label: "General", emoji: "📓" },
  ...CATEGORIES.map(c => ({ value: c.slug, label: c.label, emoji: c.emoji })),
];

export function countWords(html: string): number {
  const text = html.replace(/<[^>]+>/g, " ").trim();
  return text ? text.split(/\s+/).filter(Boolean).length : 0;
}
