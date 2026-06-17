"use client";

import { useState, useMemo } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import {
  Plus, Search, Trash2, Edit3, Clock, BookOpen,
  Filter, Tag, Sparkles, StickyNote,
} from "lucide-react";
import { useNotesStore, ALL_NOTE_CATEGORIES } from "@/store/notes";
import type { UserNote } from "@/store/notes";

// ─────────────────────────────────────────────────────────────
// Animation variants
// ─────────────────────────────────────────────────────────────
const fadeUp = { hidden: { opacity: 0, y: 16 }, show: { opacity: 1, y: 0, transition: { duration: 0.4 } } };
const stagger = { hidden: {}, show: { transition: { staggerChildren: 0.06 } } };

// ─────────────────────────────────────────────────────────────
// Note Card
// ─────────────────────────────────────────────────────────────
function NoteCard({ note, onDelete }: { note: UserNote; onDelete: () => void }) {
  const catMeta = ALL_NOTE_CATEGORIES.find(c => c.value === note.category);
  const updated = new Date(note.updatedAt);
  const relTime = (() => {
    const diff = (Date.now() - updated.getTime()) / 1000;
    if (diff < 60) return "just now";
    if (diff < 3600) return `${Math.floor(diff / 60)}m ago`;
    if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`;
    return `${Math.floor(diff / 86400)}d ago`;
  })();

  // Extract plain-text preview from TipTap JSON
  const preview = useMemo(() => {
    try {
      const doc = JSON.parse(note.content);
      const texts: string[] = [];
      const walk = (node: any) => {
        if (node.text) texts.push(node.text);
        node.content?.forEach(walk);
      };
      doc.content?.forEach(walk);
      return texts.join(" ").slice(0, 140);
    } catch { return ""; }
  }, [note.content]);

  return (
    <motion.div variants={fadeUp}
      className="group relative flex flex-col gap-3 p-5 rounded-2xl border transition-all duration-200 hover:shadow-lg hover:-translate-y-0.5 cursor-pointer"
      style={{ background: "var(--bg-surface)", borderColor: "var(--border-subtle)" }}
      onClick={() => {/* handled by Link wrapper */}}>

      {/* Header */}
      <div className="flex items-start justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0">
          <span className="text-2xl flex-shrink-0">{note.coverEmoji}</span>
          <div className="min-w-0">
            <Link href={`/notes/create?id=${note.id}`}
              className="block text-sm font-bold leading-tight truncate hover:text-[var(--green-700)] transition-colors"
              style={{ color: "var(--text-primary)" }}
              onClick={e => e.stopPropagation()}>
              {note.title}
            </Link>
            <span className="text-[10px]" style={{ color: "var(--text-muted)" }}>
              {catMeta?.label ?? "General"}
            </span>
          </div>
        </div>
        {/* Actions */}
        <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity flex-shrink-0">
          <Link href={`/notes/create?id=${note.id}`}
            onClick={e => e.stopPropagation()}
            className="flex items-center justify-center w-7 h-7 rounded-lg transition-all hover:bg-[var(--bg-sunken)]"
            style={{ color: "var(--text-muted)" }}>
            <Edit3 size={13} />
          </Link>
          <button onClick={e => { e.stopPropagation(); onDelete(); }}
            className="flex items-center justify-center w-7 h-7 rounded-lg transition-all hover:bg-red-50 hover:text-red-500"
            style={{ color: "var(--text-muted)" }}>
            <Trash2 size={13} />
          </button>
        </div>
      </div>

      {/* Preview */}
      {preview && (
        <p className="text-xs leading-relaxed line-clamp-3" style={{ color: "var(--text-muted)" }}>
          {preview}
        </p>
      )}

      {/* Tags */}
      {note.tags.length > 0 && (
        <div className="flex flex-wrap gap-1">
          {note.tags.slice(0, 4).map(t => (
            <span key={t} className="text-[9px] font-semibold px-1.5 py-0.5 rounded-full"
              style={{ background: "var(--green-100)", color: "var(--green-800)" }}>
              #{t}
            </span>
          ))}
          {note.tags.length > 4 && <span className="text-[9px]" style={{ color: "var(--text-muted)" }}>+{note.tags.length - 4}</span>}
        </div>
      )}

      {/* Footer */}
      <div className="flex items-center justify-between mt-auto">
        <div className="flex items-center gap-1 text-[10px]" style={{ color: "var(--text-muted)" }}>
          <Clock size={10} /> {relTime}
        </div>
        {note.wordCount > 0 && (
          <span className="text-[10px]" style={{ color: "var(--text-muted)" }}>
            {note.wordCount} words
          </span>
        )}
      </div>
    </motion.div>
  );
}

// ─────────────────────────────────────────────────────────────
// Empty state
// ─────────────────────────────────────────────────────────────
function EmptyState({ onNew }: { onNew: () => void }) {
  return (
    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
      className="flex flex-col items-center justify-center gap-6 py-24 text-center">
      <div className="w-20 h-20 rounded-3xl flex items-center justify-center text-4xl shadow-lg"
        style={{ background: "var(--bg-surface)", border: "1px solid var(--border-subtle)" }}>
        📓
      </div>
      <div>
        <h3 className="text-lg font-bold mb-1" style={{ color: "var(--text-primary)" }}>No notes yet</h3>
        <p className="text-sm" style={{ color: "var(--text-muted)" }}>
          Create your first research note — add text, images, and embed your figures.
        </p>
      </div>
      <button onClick={onNew}
        className="flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold transition-all hover:opacity-90 active:scale-95"
        style={{ background: "var(--green-800)", color: "white" }}>
        <Plus size={16} /> New Note
      </button>
    </motion.div>
  );
}

// ─────────────────────────────────────────────────────────────
// Main Client Component
// ─────────────────────────────────────────────────────────────
export function NotesHomeClient() {
  const router = useRouter();
  const { notes, createNote, deleteNote } = useNotesStore();
  const [search, setSearch] = useState("");
  const [filterCat, setFilterCat] = useState<string>("all");
  const [showFilter, setShowFilter] = useState(false);

  const newNote = () => {
    const id = createNote({ category: filterCat !== "all" ? filterCat as any : "general" });
    router.push(`/notes/create?id=${id}`);
  };

  const filtered = useMemo(() => {
    let list = [...notes].sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime());
    if (filterCat !== "all") list = list.filter(n => n.category === filterCat);
    if (search.trim()) {
      const q = search.toLowerCase();
      list = list.filter(n =>
        n.title.toLowerCase().includes(q) ||
        n.tags.some(t => t.includes(q)) ||
        (n.content.toLowerCase().includes(q))
      );
    }
    return list;
  }, [notes, search, filterCat]);

  const stats = {
    total: notes.length,
    words: notes.reduce((s, n) => s + n.wordCount, 0),
  };

  return (
    <div className="min-h-screen" style={{ background: "var(--bg-base)" }}>
      {/* ── Hero ─────────────────────────────────────────────── */}
      <div className="relative overflow-hidden border-b" style={{ background: "var(--bg-surface)", borderColor: "var(--border-subtle)" }}>
        {/* Decorative blobs */}
        <div className="absolute top-0 right-0 w-80 h-80 rounded-full opacity-[0.04] pointer-events-none"
          style={{ background: "radial-gradient(circle, var(--green-600), transparent)", transform: "translate(40%, -40%)" }} />
        <div className="absolute bottom-0 left-0 w-60 h-60 rounded-full opacity-[0.03] pointer-events-none"
          style={{ background: "radial-gradient(circle, #4A6CF7, transparent)", transform: "translate(-40%, 40%)" }} />

        <div className="max-w-5xl mx-auto px-6 py-12">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="flex flex-col gap-4">
            <div className="flex items-center gap-2">
              <span className="text-3xl">📓</span>
              <span className="text-xs font-bold uppercase tracking-widest px-2 py-0.5 rounded-full"
                style={{ background: "var(--green-100)", color: "var(--green-800)" }}>
                Research Notes
              </span>
            </div>
            <div className="flex items-end justify-between gap-4">
              <div>
                <h1 className="text-3xl font-extrabold mb-1" style={{ color: "var(--text-primary)" }}>
                  Your Research Notes
                </h1>
                <p className="text-sm" style={{ color: "var(--text-muted)" }}>
                  {stats.total} notes · {stats.words.toLocaleString()} words written
                </p>
              </div>
              <button onClick={newNote}
                className="flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-bold transition-all hover:opacity-90 active:scale-95 flex-shrink-0"
                style={{ background: "var(--green-800)", color: "white" }}>
                <Plus size={16} /> New Note
              </button>
            </div>
          </motion.div>
        </div>
      </div>

      {/* ── Filters + Search ─────────────────────────────────── */}
      <div className="max-w-5xl mx-auto px-6 py-5 flex flex-col gap-3">
        <div className="flex items-center gap-3">
          {/* Search */}
          <div className="flex-1 flex items-center gap-2 px-3 py-2.5 rounded-xl border"
            style={{ background: "var(--bg-surface)", borderColor: "var(--border-subtle)" }}>
            <Search size={14} style={{ color: "var(--text-muted)" }} />
            <input value={search} onChange={e => setSearch(e.target.value)}
              placeholder="Search notes, tags, content…"
              className="flex-1 bg-transparent text-sm outline-none"
              style={{ color: "var(--text-primary)" }} />
          </div>

          {/* Category filter */}
          <div className="relative">
            <button onClick={() => setShowFilter(v => !v)}
              className="flex items-center gap-1.5 px-3 py-2.5 rounded-xl border text-xs font-semibold transition-all hover:bg-[var(--bg-sunken)]"
              style={{ background: "var(--bg-surface)", borderColor: "var(--border-subtle)", color: "var(--text-secondary)" }}>
              <Filter size={13} />
              {filterCat === "all" ? "All categories" : ALL_NOTE_CATEGORIES.find(c => c.value === filterCat)?.label}
            </button>
            <AnimatePresence>
              {showFilter && (
                <motion.div initial={{ opacity: 0, y: -4 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -4 }}
                  className="absolute top-11 right-0 rounded-2xl border shadow-xl z-20 py-1.5 overflow-y-auto"
                  style={{ background: "var(--bg-surface)", borderColor: "var(--border-subtle)", width: 200, maxHeight: 320 }}>
                  <button onClick={() => { setFilterCat("all"); setShowFilter(false); }}
                    className="w-full flex items-center gap-2 px-3 py-2 text-xs hover:bg-[var(--bg-sunken)] transition-colors"
                    style={{ fontWeight: filterCat === "all" ? 700 : 400, color: "var(--text-primary)" }}>
                    📋 All categories
                  </button>
                  {ALL_NOTE_CATEGORIES.map(c => (
                    <button key={c.value} onClick={() => { setFilterCat(c.value); setShowFilter(false); }}
                      className="w-full flex items-center gap-2 px-3 py-2 text-xs hover:bg-[var(--bg-sunken)] transition-colors"
                      style={{ fontWeight: filterCat === c.value ? 700 : 400, color: "var(--text-primary)" }}>
                      {c.emoji} {c.label}
                    </button>
                  ))}
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>

        {/* Quick-create category pills */}
        <div className="flex flex-wrap gap-2">
          {ALL_NOTE_CATEGORIES.slice(0, 7).map(c => (
            <button key={c.value}
              onClick={() => { const id = createNote({ category: c.value as any }); router.push(`/notes/create?id=${id}`); }}
              className="flex items-center gap-1 px-2.5 py-1 rounded-full border text-[10px] font-semibold transition-all hover:bg-[var(--green-50)] hover:border-[var(--green-400)]"
              style={{ background: "var(--bg-surface)", borderColor: "var(--border-subtle)", color: "var(--text-secondary)" }}>
              {c.emoji} {c.label}
            </button>
          ))}
          <button onClick={newNote}
            className="flex items-center gap-1 px-2.5 py-1 rounded-full border text-[10px] font-semibold transition-all"
            style={{ background: "var(--green-800)", borderColor: "var(--green-800)", color: "white" }}>
            <Plus size={10} /> New
          </button>
        </div>
      </div>

      {/* ── Notes grid ───────────────────────────────────────── */}
      <div className="max-w-5xl mx-auto px-6 pb-16">
        {filtered.length === 0 ? (
          <EmptyState onNew={newNote} />
        ) : (
          <motion.div variants={stagger} initial="hidden" animate="show"
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {filtered.map(note => (
              <NoteCard key={note.id} note={note}
                onDelete={() => { if (confirm("Delete this note?")) deleteNote(note.id); }} />
            ))}
          </motion.div>
        )}
      </div>
    </div>
  );
}
