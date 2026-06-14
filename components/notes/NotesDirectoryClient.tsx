"use client";

import { useState, useMemo } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { Search, Clock, ArrowUpRight, BookOpen, Sparkles } from "lucide-react";
import { CATEGORIES, SAMPLE_NOTES } from "@/lib/notes-data";
import type { NoteMeta } from "@/lib/types";

// ─── Animation variants ───────────────────────────────────────────────────────

const fadeUp = {
  hidden: { opacity: 0, y: 20 },
  show: { opacity: 1, y: 0, transition: { duration: 0.5 } },
};

const stagger = {
  hidden: {},
  show: { transition: { staggerChildren: 0.08 } },
};

// ─── Helpers ──────────────────────────────────────────────────────────────────

function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

// Category color map → readable tag color
const TAG_COLORS: Record<string, { bg: string; text: string }> = {
  "cell-biology": { bg: "var(--green-100)", text: "var(--green-900)" },
  genetics: { bg: "var(--rose-200)", text: "var(--rose-600)" },
  botany: { bg: "var(--green-50)", text: "var(--green-800)" },
  microbiology: { bg: "var(--amber-100)", text: "#92400E" },
  ecology: { bg: "var(--green-50)", text: "var(--green-800)" },
  zoology: { bg: "var(--rose-50)", text: "var(--rose-600)" },
  biochemistry: { bg: "var(--amber-100)", text: "#92400E" },
  physiology: { bg: "var(--rose-50)", text: "var(--rose-600)" },
  anatomy: { bg: "var(--green-100)", text: "var(--green-900)" },
  "evolutionary-biology": { bg: "var(--green-50)", text: "var(--green-800)" },
  bioinformatics: { bg: "var(--rose-50)", text: "var(--rose-600)" },
};

// ─── Note Card ────────────────────────────────────────────────────────────────

function NoteCard({ note, index }: { note: NoteMeta; index: number }) {
  const cat = CATEGORIES.find((c) => c.slug === note.category);
  const colors = TAG_COLORS[note.category] ?? {
    bg: "var(--green-100)",
    text: "var(--green-900)",
  };

  return (
    <motion.article variants={fadeUp} custom={index}>
      <Link
        href={`/notes/${note.category}/${note.slug}`}
        className="group flex flex-col h-full p-6 rounded-2xl border transition-all duration-250"
        style={{
          background: "var(--bg-surface)",
          borderColor: "var(--border-subtle)",
        }}
        onMouseEnter={(e) => {
          const el = e.currentTarget;
          el.style.boxShadow = "var(--shadow-md)";
          el.style.borderColor = "var(--green-400)";
          el.style.transform = "translateY(-2px)";
        }}
        onMouseLeave={(e) => {
          const el = e.currentTarget;
          el.style.boxShadow = "";
          el.style.borderColor = "var(--border-subtle)";
          el.style.transform = "";
        }}
      >
        {/* Top row */}
        <div className="flex items-start justify-between gap-3 mb-4">
          {/* Emoji circle */}
          <div
            className="w-11 h-11 rounded-xl flex items-center justify-center text-2xl flex-shrink-0"
            style={{ background: colors.bg }}
          >
            {cat?.emoji ?? "📄"}
          </div>

          {note.featured && (
            <span
              className="text-xs font-bold px-2.5 py-1 rounded-full flex items-center gap-1"
              style={{ background: "var(--amber-100)", color: "#92400E" }}
            >
              <Sparkles size={10} />
              Featured
            </span>
          )}
        </div>

        {/* Category label */}
        <span
          className="text-label mb-2 inline-block"
          style={{ color: colors.text }}
        >
          {cat?.label ?? note.category}
        </span>

        {/* Title */}
        <h3
          className="font-heading font-bold leading-snug mb-2 group-hover:text-[var(--green-800)] transition-colors"
          style={{ fontSize: "1rem", color: "var(--text-primary)" }}
        >
          {note.title}
        </h3>

        {/* Excerpt */}
        <p
          className="text-body flex-1 line-clamp-2 mb-4"
          style={{ fontSize: "0.875rem" }}
        >
          {note.excerpt}
        </p>

        {/* Tags */}
        <div className="flex flex-wrap gap-1.5 mb-4">
          {note.tags.slice(0, 3).map((tag) => (
            <span
              key={tag}
              className="text-xs px-2.5 py-0.5 rounded-full border"
              style={{
                borderColor: "var(--border-subtle)",
                color: "var(--text-muted)",
                background: "var(--bg-panel)",
              }}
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
            className="text-[var(--green-600)] opacity-0 group-hover:opacity-100 transition-opacity"
          />
        </div>
      </Link>
    </motion.article>
  );
}

// ─── Main Page Component ──────────────────────────────────────────────────────

export function NotesDirectoryClient() {
  const [activeCategory, setActiveCategory] = useState<string>("all");
  const [query, setQuery] = useState("");

  const filtered = useMemo(() => {
    return SAMPLE_NOTES.filter((n) => {
      const matchCat =
        activeCategory === "all" || n.category === activeCategory;
      const matchQuery =
        query.trim() === "" ||
        n.title.toLowerCase().includes(query.toLowerCase()) ||
        n.excerpt.toLowerCase().includes(query.toLowerCase()) ||
        n.tags.some((t) => t.toLowerCase().includes(query.toLowerCase()));
      return matchCat && matchQuery;
    });
  }, [activeCategory, query]);

  return (
    <>
      {/* ── Hero header ──────────────────────────────────────────────── */}
      <section
        className="relative overflow-hidden py-16 border-b"
        style={{
          background: "var(--bg-base)",
          borderColor: "var(--border-subtle)",
          paddingBlock: "var(--space-16)",
        }}
      >
        {/* Subtle background pattern */}
        <div
          className="absolute inset-0 pointer-events-none opacity-40"
          style={{
            backgroundImage:
              "radial-gradient(var(--green-200) 1px, transparent 1px)",
            backgroundSize: "24px 24px",
            maskImage:
              "radial-gradient(ellipse 90% 90% at 50% 0%, black 50%, transparent 100%)",
          }}
        />

        <div className="container-base relative z-10 max-w-4xl mx-auto text-center">
          <motion.div
            variants={stagger}
            initial="hidden"
            animate="show"
            className="flex flex-col items-center gap-4"
          >


            {/* Heading */}
            <motion.h1
              variants={fadeUp}
              className="font-heading font-extrabold"
              style={{
                fontSize: "clamp(2rem, 4.5vw, 3.25rem)",
                lineHeight: 1.1,
                letterSpacing: "-0.03em",
                color: "var(--text-primary)",
              }}
            >
              11 disciplines.
              <br />
              <span
                style={{
                  background:
                    "linear-gradient(135deg, var(--green-800) 0%, var(--green-400) 100%)",
                  WebkitBackgroundClip: "text",
                  WebkitTextFillColor: "transparent",
                }}
              >
                One directory.
              </span>
            </motion.h1>

            {/* Subtitle */}
            <motion.p
              variants={fadeUp}
              className="text-body max-w-xl mx-auto"
              style={{ fontSize: "1.0625rem" }}
            >
              Curated, exam-ready biology notes written for researchers and
              students who need depth and clarity — not filler.
            </motion.p>

            {/* Search input */}
            <motion.div variants={fadeUp} className="w-full max-w-lg mt-2">
              <div className="relative">
                <Search
                  size={16}
                  className="absolute left-4 top-1/2 -translate-y-1/2"
                  style={{ color: "var(--text-muted)" }}
                />
                <input
                  type="search"
                  placeholder="Search notes, topics, or tags…"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  className="input pl-10 pr-4 py-3 text-sm shadow-sm"
                  aria-label="Search biology notes"
                />
              </div>
            </motion.div>
          </motion.div>
        </div>
      </section>

      {/* ── Category filter tabs ──────────────────────────────────────── */}
      <section
        className="sticky top-[64px] z-30 border-b"
        style={{
          background: "rgba(245,242,236,0.92)",
          backdropFilter: "blur(12px)",
          WebkitBackdropFilter: "blur(12px)",
          borderColor: "var(--border-subtle)",
        }}
      >
        <div className="container-base">
          <div
            className="flex items-center gap-1.5 overflow-x-auto py-3"
            style={{ scrollbarWidth: "none" }}
            role="tablist"
            aria-label="Filter notes by category"
          >
            {/* All tab */}
            <FilterTab
              label="All"
              emoji="📚"
              active={activeCategory === "all"}
              count={SAMPLE_NOTES.length}
              onClick={() => setActiveCategory("all")}
            />
            {CATEGORIES.map((cat) => {
              const count = SAMPLE_NOTES.filter(
                (n) => n.category === cat.slug
              ).length;
              return (
                <FilterTab
                  key={cat.slug}
                  label={cat.label}
                  emoji={cat.emoji}
                  active={activeCategory === cat.slug}
                  count={count}
                  onClick={() => setActiveCategory(cat.slug)}
                />
              );
            })}
          </div>
        </div>
      </section>

      {/* ── Notes grid ───────────────────────────────────────────────── */}
      <section
        className="flex-1"
        style={{
          background: "var(--bg-base)",
          paddingBlock: "var(--space-12)",
          minHeight: "60vh",
        }}
      >
        <div className="container-base">
          {/* Results count */}
          <div className="flex items-center justify-between mb-8">
            <p className="text-muted">
              {filtered.length} note{filtered.length !== 1 ? "s" : ""}
              {activeCategory !== "all"
                ? ` in ${CATEGORIES.find((c) => c.slug === activeCategory)?.label}`
                : ""}
              {query ? ` matching "${query}"` : ""}
            </p>
            {(activeCategory !== "all" || query) && (
              <button
                className="text-sm font-medium text-[var(--green-800)] hover:text-[var(--green-600)] transition-colors"
                onClick={() => {
                  setActiveCategory("all");
                  setQuery("");
                }}
              >
                Clear filters
              </button>
            )}
          </div>

          {filtered.length === 0 ? (
            <EmptyState query={query} />
          ) : (
            <motion.div
              key={`${activeCategory}-${query}`}
              className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5"
              variants={stagger}
              initial="hidden"
              animate="show"
            >
              {filtered.map((note, i) => (
                <NoteCard key={note.slug} note={note} index={i} />
              ))}
            </motion.div>
          )}

          {/* Browse all categories CTA */}
          {filtered.length > 0 && (
            <motion.div
              className="mt-16 text-center"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.5 }}
            >
              <p className="text-muted mb-4">
                More notes coming across all 11 disciplines.
              </p>
              <div className="flex flex-wrap gap-3 justify-center">
                {CATEGORIES.filter(
                  (c) => !SAMPLE_NOTES.find((n) => n.category === c.slug)
                ).map((cat) => (
                  <span
                    key={cat.slug}
                    className="text-sm px-3 py-1.5 rounded-full border"
                    style={{
                      borderColor: "var(--border-subtle)",
                      color: "var(--text-muted)",
                      background: "var(--bg-panel)",
                    }}
                  >
                    {cat.emoji} {cat.label} — coming soon
                  </span>
                ))}
              </div>
            </motion.div>
          )}
        </div>
      </section>
    </>
  );
}

// ─── Filter Tab ───────────────────────────────────────────────────────────────

function FilterTab({
  label,
  emoji,
  active,
  count,
  onClick,
}: {
  label: string;
  emoji: string;
  active: boolean;
  count: number;
  onClick: () => void;
}) {
  return (
    <button
      role="tab"
      aria-selected={active}
      onClick={onClick}
      className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-sm font-semibold whitespace-nowrap flex-shrink-0 transition-all duration-150"
      style={{
        background: active ? "var(--green-800)" : "transparent",
        color: active ? "var(--text-inverse)" : "var(--text-secondary)",
        border: active ? "1.5px solid var(--green-800)" : "1.5px solid transparent",
      }}
    >
      <span>{emoji}</span>
      <span>{label}</span>
      {count > 0 && (
        <span
          className="text-xs px-1.5 py-0.5 rounded-full"
          style={{
            background: active
              ? "rgba(255,255,255,0.2)"
              : "var(--bg-sunken)",
            color: active ? "var(--text-inverse)" : "var(--text-muted)",
          }}
        >
          {count}
        </span>
      )}
    </button>
  );
}

// ─── Empty State ──────────────────────────────────────────────────────────────

function EmptyState({ query }: { query: string }) {
  return (
    <div className="flex flex-col items-center text-center py-20 gap-4">
      <div
        className="w-16 h-16 rounded-2xl flex items-center justify-center text-3xl"
        style={{ background: "var(--bg-panel)" }}
      >
        🔍
      </div>
      <h3 className="font-heading font-bold" style={{ fontSize: "1.25rem" }}>
        No notes found
      </h3>
      <p className="text-body max-w-sm" style={{ fontSize: "0.9375rem" }}>
        {query
          ? `No results for "${query}". Try a different search term or browse by category.`
          : "No notes in this category yet. Check back soon!"}
      </p>
    </div>
  );
}
