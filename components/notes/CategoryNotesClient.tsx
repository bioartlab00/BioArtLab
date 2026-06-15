"use client";

import { useState, useMemo } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowLeft, Search, Clock, ArrowUpRight, Sparkles, BookOpen } from "lucide-react";
import { CATEGORIES, SAMPLE_NOTES } from "@/lib/notes-data";
import type { NoteMeta, CategoryMeta } from "@/lib/types";

const fadeUp = {
  hidden: { opacity: 0, y: 20 },
  show: { opacity: 1, y: 0, transition: { duration: 0.45, ease: "easeOut" as const } },
};

const stagger = {
  hidden: {},
  show: { transition: { staggerChildren: 0.08 } },
};

function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
}

const CAT_STYLES: Record<string, { bg: string; accent: string; border: string; glow: string; lightBg: string }> = {
  "cell-biology": { bg: "#1B4332", accent: "#52B788", border: "#2D6A4F", glow: "#52B78840", lightBg: "#E8F5ED" },
  genetics: { bg: "#6D1130", accent: "#F2B8CB", border: "#A0294C", glow: "#C96A8A40", lightBg: "#FDE8F0" },
  botany: { bg: "#1A3D21", accent: "#4A9E58", border: "#276339", glow: "#4A9E5840", lightBg: "#EDF7EE" },
  microbiology: { bg: "#78350F", accent: "#FDE68A", border: "#92400E", glow: "#E9C46A40", lightBg: "#FEF3D6" },
  ecology: { bg: "#0C3450", accent: "#90CAF9", border: "#1D5F85", glow: "#42A5F540", lightBg: "#E8F4FD" },
  zoology: { bg: "#4A0D6A", accent: "#CE93D8", border: "#6A1D94", glow: "#AB47BC40", lightBg: "#F5E8FD" },
  biochemistry: { bg: "#7F2000", accent: "#FFCC80", border: "#BF360C", glow: "#FFA72640", lightBg: "#FFF3E0" },
  physiology: { bg: "#620030", accent: "#F48FB1", border: "#880E4F", glow: "#EC407A40", lightBg: "#FCE4EC" },
  anatomy: { bg: "#062862", accent: "#90CAF9", border: "#0D47A1", glow: "#1E88E540", lightBg: "#E3F2FD" },
  "evolutionary-biology": { bg: "#0E3A12", accent: "#A5D6A7", border: "#1B5E20", glow: "#43A04740", lightBg: "#E8F5E9" },
  bioinformatics: { bg: "#2D0A5E", accent: "#B39DDB", border: "#4A148C", glow: "#7E57C240", lightBg: "#EDE7F6" },
};

// ─── Note Card ────────────────────────────────────────────────

function NoteCard({ note, catStyle }: { note: NoteMeta; catStyle: typeof CAT_STYLES[string] }) {
  const cat = CATEGORIES.find((c) => c.slug === note.category);
  return (
    <motion.article variants={fadeUp}>
      <Link
        href={`/notes/${note.category}/${note.slug}`}
        className="group flex flex-col h-full p-6 rounded-2xl border transition-all duration-200"
        style={{ background: "var(--bg-surface)", borderColor: "var(--border-subtle)" }}
        onMouseEnter={(e) => {
          e.currentTarget.style.borderColor = catStyle.accent;
          e.currentTarget.style.transform = "translateY(-3px)";
          e.currentTarget.style.boxShadow = `0 8px 30px ${catStyle.glow}`;
        }}
        onMouseLeave={(e) => {
          e.currentTarget.style.borderColor = "var(--border-subtle)";
          e.currentTarget.style.transform = "";
          e.currentTarget.style.boxShadow = "";
        }}
      >
        {/* Top row */}
        <div className="flex items-start justify-between gap-3 mb-4">
          <div
            className="w-11 h-11 rounded-xl flex items-center justify-center text-2xl flex-shrink-0"
            style={{ background: catStyle.lightBg }}
          >
            {cat?.emoji ?? "📄"}
          </div>
          {note.featured && (
            <span
              className="text-xs font-bold px-2.5 py-1 rounded-full flex items-center gap-1"
              style={{ background: "var(--amber-100)", color: "#92400E" }}
            >
              <Sparkles size={10} /> Featured
            </span>
          )}
        </div>

        {/* Title */}
        <h3
          className="font-heading font-bold leading-snug mb-2 group-hover:transition-colors"
          style={{ fontSize: "1rem", color: "var(--text-primary)" }}
        >
          {note.title}
        </h3>

        {/* Excerpt */}
        <p
          className="text-body flex-1 line-clamp-2 mb-4"
          style={{ fontSize: "0.875rem", color: "var(--text-secondary)" }}
        >
          {note.excerpt}
        </p>

        {/* Tags */}
        <div className="flex flex-wrap gap-1.5 mb-4">
          {note.tags.slice(0, 3).map((tag) => (
            <span
              key={tag}
              className="text-xs px-2.5 py-0.5 rounded-full border"
              style={{ borderColor: "var(--border-subtle)", color: "var(--text-muted)", background: "var(--bg-panel)" }}
            >
              {tag}
            </span>
          ))}
        </div>

        {/* Footer */}
        <div
          className="flex items-center justify-between pt-4 border-t"
          style={{ borderColor: "var(--border-subtle)" }}
        >
          <div className="flex items-center gap-1.5 text-xs" style={{ color: "var(--text-muted)" }}>
            <Clock size={12} />
            <span>{note.readingTimeMin} min read</span>
            <span className="mx-1">·</span>
            <span>{formatDate(note.publishedAt)}</span>
          </div>
          <ArrowUpRight
            size={15}
            className="opacity-0 group-hover:opacity-100 transition-opacity"
            style={{ color: catStyle.accent }}
          />
        </div>
      </Link>
    </motion.article>
  );
}

// ─── Main Component ───────────────────────────────────────────

interface CategoryNotesClientProps {
  category: CategoryMeta;
}

export function CategoryNotesClient({ category }: CategoryNotesClientProps) {
  const [query, setQuery] = useState("");
  const catStyle = CAT_STYLES[category.slug] ?? CAT_STYLES["cell-biology"];
  const allCatNotes = SAMPLE_NOTES.filter((n) => n.category === category.slug);

  const filtered = useMemo(() =>
    allCatNotes.filter((n) =>
      query.trim() === "" ||
      n.title.toLowerCase().includes(query.toLowerCase()) ||
      n.excerpt.toLowerCase().includes(query.toLowerCase()) ||
      n.tags.some((t) => t.toLowerCase().includes(query.toLowerCase()))
    ), [allCatNotes, query]
  );

  return (
    <div style={{ background: "var(--bg-base)", minHeight: "100vh" }}>

      {/* ── Hero banner ── */}
      <section
        className="relative overflow-hidden pt-24 md:pt-32  pb-14"
        style={{ background: catStyle.bg }}
      >
        {/* Dot pattern */}
        <div
          className="absolute inset-0 pointer-events-none"
          style={{
            backgroundImage: `radial-gradient(${catStyle.accent}20 1px, transparent 1px)`,
            backgroundSize: "28px 28px",
          }}
        />

        <div className="container-base relative z-10 max-w-5xl mx-auto">
          {/* Breadcrumb */}
          <nav className="flex items-center gap-2 text-sm mb-8" style={{ color: `${catStyle.accent}99` }}>
            <Link href="/" className="hover:opacity-100 transition-opacity opacity-70">Home</Link>
            <span className="opacity-50">/</span>
            <Link href="/notes" className="hover:opacity-100 transition-opacity opacity-70">Notes</Link>
            <span className="opacity-50">/</span>
            <span style={{ color: catStyle.accent }}>{category.label}</span>
          </nav>

          <motion.div
            variants={stagger}
            initial="hidden"
            animate="show"
            className="flex flex-col gap-4"
          >
            {/* Back */}
            <motion.div variants={fadeUp}>
              <Link
                href="/notes"
                className="inline-flex items-center gap-2 text-sm font-semibold mb-2 group"
                style={{ color: `${catStyle.accent}BB` }}
              >
                <ArrowLeft size={14} className="group-hover:-translate-x-1 transition-transform" />
                All disciplines
              </Link>
            </motion.div>

            {/* Emoji + Title */}
            <motion.div variants={fadeUp} className="flex items-center gap-5">
              <div
                className="w-20 h-20 rounded-3xl flex items-center justify-center text-4xl flex-shrink-0 shadow-lg"
                style={{ background: "rgba(255,255,255,0.12)", border: `1px solid ${catStyle.accent}30` }}
              >
                {category.emoji}
              </div>
              <div>
                <h1
                  className="font-heading font-extrabold leading-tight"
                  style={{ fontSize: "clamp(1.75rem, 4vw, 2.75rem)", color: catStyle.accent, letterSpacing: "-0.025em" }}
                >
                  {category.label}
                </h1>
                <p style={{ fontSize: "1rem", color: `${catStyle.accent}AA`, marginTop: "0.35rem" }}>
                  {category.description}
                </p>
              </div>
            </motion.div>

            {/* Search */}
            <motion.div variants={fadeUp} className="w-full max-w-md mt-2">
              <div className="relative">
                <Search size={15} className="absolute left-4 top-1/2 -translate-y-1/2" style={{ color: `${catStyle.accent}88` }} />
                <input
                  type="search"
                  placeholder="Search notes in this category…"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl text-sm outline-none transition-all"
                  style={{
                    background: "rgba(255,255,255,0.1)",
                    border: `1px solid ${catStyle.accent}40`,
                    color: catStyle.accent,
                  }}
                />
              </div>
            </motion.div>
          </motion.div>
        </div>
      </section>

      {/* ── Notes Grid ── */}
      <section style={{ paddingBlock: "var(--space-12)" }}>
        <div className="container-base max-w-5xl mx-auto">

          <div className="flex items-center justify-between mb-8">
            <p style={{ fontSize: "0.9rem", color: "var(--text-muted)" }}>
              <BookOpen size={14} className="inline mr-1.5" style={{ color: "var(--green-600)" }} />
              {filtered.length} note{filtered.length !== 1 ? "s" : ""}
              {query ? ` matching "${query}"` : " in this category"}
            </p>
            {query && (
              <button
                className="text-sm font-medium transition-colors"
                style={{ color: "var(--green-800)" }}
                onClick={() => setQuery("")}
              >
                Clear
              </button>
            )}
          </div>

          {filtered.length === 0 ? (
            <div className="flex flex-col items-center text-center py-20 gap-4">
              <div className="w-16 h-16 rounded-2xl flex items-center justify-center text-3xl" style={{ background: "var(--bg-panel)" }}>
                🔍
              </div>
              <p className="font-heading font-bold" style={{ fontSize: "1.25rem", color: "var(--text-primary)" }}>No notes found</p>
              <p style={{ color: "var(--text-muted)", fontSize: "0.9375rem" }}>
                {query ? `No results for "${query}". Try a different term.` : "No notes in this category yet — check back soon!"}
              </p>
            </div>
          ) : (
            <motion.div
              key={query}
              className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5"
              variants={stagger}
              initial="hidden"
              animate="show"
            >
              {filtered.map((note, i) => (
                <NoteCard key={note.slug} note={note} catStyle={catStyle} />
              ))}
            </motion.div>
          )}

          {/* Other categories strip */}
          <div className="mt-14 pt-10 border-t" style={{ borderColor: "var(--border-subtle)" }}>
            <p className="text-sm font-semibold mb-4" style={{ color: "var(--text-muted)" }}>
              Explore other disciplines
            </p>
            <div className="flex flex-wrap gap-2">
              {CATEGORIES.filter((c) => c.slug !== category.slug).map((c) => (
                <Link
                  key={c.slug}
                  href={`/notes/${c.slug}`}
                  className="flex items-center gap-1.5 text-sm px-3 py-1.5 rounded-full border transition-all hover:-translate-y-0.5"
                  style={{ borderColor: "var(--border-subtle)", color: "var(--text-secondary)", background: "var(--bg-surface)" }}
                >
                  <span>{c.emoji}</span>
                  <span>{c.label}</span>
                </Link>
              ))}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
