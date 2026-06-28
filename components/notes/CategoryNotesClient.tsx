"use client";

import { useState, useMemo } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowLeft, Search, Clock, ArrowUpRight, Sparkles, BookOpen } from "lucide-react";
import { CATEGORIES } from "@/lib/notes-data";
import type { CategoryMeta } from "@/lib/types";

interface DbNote {
  slug: string;
  title: string;
  category: string;
  excerpt: string;
  tags: string[];
  readingTimeMin: number;
  featured: boolean;
  publishedAt: string;
  authorName?: string;
}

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

const CAT_STYLES: Record<string, { bg: string; accent: string; border: string; glow: string; lightBg: string; searchTheme: "green" | "blue" | "pink" | "brown" | "purple" | "gray" }> = {
  "cell-biology": { bg: "#1B4332", accent: "#52B788", border: "#2D6A4F", glow: "#52B78840", lightBg: "#E8F5ED", searchTheme: "green" },
  genetics: { bg: "#6D1130", accent: "#F2B8CB", border: "#A0294C", glow: "#C96A8A40", lightBg: "#FDE8F0", searchTheme: "pink" },
  botany: { bg: "#1A3D21", accent: "#4A9E58", border: "#276339", glow: "#4A9E5840", lightBg: "#EDF7EE", searchTheme: "green" },
  microbiology: { bg: "#78350F", accent: "#FDE68A", border: "#92400E", glow: "#E9C46A40", lightBg: "#FEF3D6", searchTheme: "brown" },
  ecology: { bg: "#0C3450", accent: "#90CAF9", border: "#1D5F85", glow: "#42A5F540", lightBg: "#E8F4FD", searchTheme: "blue" },
  zoology: { bg: "#4A0D6A", accent: "#CE93D8", border: "#6A1D94", glow: "#AB47BC40", lightBg: "#F5E8FD", searchTheme: "pink" },
  biochemistry: { bg: "#7F2000", accent: "#FFCC80", border: "#BF360C", glow: "#FFA72640", lightBg: "#FFF3E0", searchTheme: "brown" },
  physiology: { bg: "#620030", accent: "#F48FB1", border: "#880E4F", glow: "#EC407A40", lightBg: "#FCE4EC", searchTheme: "pink" },
  immunology: { bg: "#4A148C", accent: "#E1BEE7", border: "#7B1FA2", glow: "#BA68C840", lightBg: "#F3E5F5", searchTheme: "purple" },
  general: { bg: "#1F2937", accent: "#9CA3AF", border: "#374151", glow: "#6B728040", lightBg: "#F3F4F6", searchTheme: "gray" },
  anatomy: { bg: "#062862", accent: "#90CAF9", border: "#0D47A1", glow: "#1E88E540", lightBg: "#E3F2FD", searchTheme: "blue" },
  "evolutionary-biology": { bg: "#0E3A12", accent: "#A5D6A7", border: "#1B5E20", glow: "#43A04740", lightBg: "#E8F5E9", searchTheme: "green" },
  bioinformatics: { bg: "#2D0A5E", accent: "#B39DDB", border: "#4A148C", glow: "#7E57C240", lightBg: "#EDE7F6", searchTheme: "pink" },
};

// ─── Note Card ────────────────────────────────────────────────

function NoteCard({ note, catStyle }: { note: DbNote; catStyle: typeof CAT_STYLES[string] }) {
  const cat = CATEGORIES.find((c) => c.slug === note.category);
  return (
    <motion.article variants={fadeUp}>
      <Link
        href={`/notes/${note.category}/${note.slug}`}
        className="group flex flex-col h-full p-6 rounded-2xl border transition-all duration-200"
        style={{ 
          background: "var(--bg-panel)", 
          borderColor: `${catStyle.accent}60`,
          boxShadow: `0 4px 24px ${catStyle.glow}15`
        }}
        onMouseEnter={(e) => {
          e.currentTarget.style.borderColor = catStyle.accent;
          e.currentTarget.style.transform = "translateY(-3px)";
          e.currentTarget.style.boxShadow = `0 12px 40px ${catStyle.glow}40`;
        }}
        onMouseLeave={(e) => {
          e.currentTarget.style.borderColor = `${catStyle.accent}60`;
          e.currentTarget.style.transform = "";
          e.currentTarget.style.boxShadow = `0 4px 24px ${catStyle.glow}15`;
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
          <div className="flex flex-col gap-1 text-xs" style={{ color: "var(--text-muted)" }}>
            <div className="flex items-center gap-1.5 font-medium" style={{ color: "var(--green-700)" }}>
              <BookOpen size={12} /> By {note.authorName || "BioArtLab Author"}
            </div>
            <div className="flex items-center gap-1.5">
              <Clock size={12} />
              <span>{note.readingTimeMin ?? 5} min read</span>
              <span className="mx-1">·</span>
              <span>{formatDate(note.publishedAt)}</span>
            </div>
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
  notes: DbNote[];
}

export function CategoryNotesClient({ category, notes }: CategoryNotesClientProps) {
  const [query, setQuery] = useState("");
  const [selectedTag, setSelectedTag] = useState<string | null>(null);

  const catStyle = CAT_STYLES[category.slug] ?? CAT_STYLES["cell-biology"];
  const allCatNotes = notes;

  const allTags = useMemo(() => {
    const tags = new Set<string>();
    allCatNotes.forEach((n) => n.tags.forEach((t) => tags.add(t)));
    return Array.from(tags).sort();
  }, [allCatNotes]);

  const filtered = useMemo(() =>
    allCatNotes.filter((n) => {
      const matchesSearch = query.trim() === "" ||
        n.title.toLowerCase().includes(query.toLowerCase()) ||
        (n.excerpt || "").toLowerCase().includes(query.toLowerCase()) ||
        n.tags.some((t) => t.toLowerCase().includes(query.toLowerCase()));
      const matchesTag = !selectedTag || n.tags.includes(selectedTag);
      return matchesSearch && matchesTag;
    }), [allCatNotes, query, selectedTag]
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
          <nav className="flex items-center gap-2 text-sm mb-8">
            <Link href="/" className="text-white/60 hover:text-white transition-colors">Home</Link>
            <span className="text-white/40">/</span>
            <Link href="/notes" className="text-white/60 hover:text-white transition-colors">Notes</Link>
            <span className="text-white/40">/</span>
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

            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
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
              <motion.div variants={fadeUp} className="w-full max-w-[500px] lg:w-auto lg:min-w-[400px]">
                <style dangerouslySetInnerHTML={{
                  __html: `
                  /* Blue Theme */
                  .theme-blue.uiverse-container { background: linear-gradient(135deg, rgb(179, 208, 253) 0%, rgb(164, 202, 248) 100%); border-radius: 100px; padding: 8px; width: 100%; max-width: 500px; margin: 0 auto; z-index: 0; position: relative; }
                  .theme-blue .uiverse-search-container { position: relative; width: 100%; border-radius: 50px; background: linear-gradient(135deg, rgb(218, 232, 247) 0%, rgb(214, 229, 247) 100%); padding: 5px; display: flex; align-items: center; }
                  .theme-blue .uiverse-search-container::after, .theme-blue .uiverse-search-container::before { content: ""; width: 100%; height: 100%; border-radius: inherit; position: absolute; }
                  .theme-blue .uiverse-search-container::before { top: -1px; left: -1px; background: linear-gradient(0deg, rgb(218, 232, 247) 0%, rgb(255, 255, 255) 100%); z-index: -1; }
                  .theme-blue .uiverse-search-container::after { bottom: -1px; right: -1px; background: linear-gradient(0deg, rgb(163, 206, 255) 0%, rgb(211, 232, 255) 100%); box-shadow: rgba(79, 156, 232, 0.7) 3px 3px 5px 0px, rgba(79, 156, 232, 0.7) 5px 5px 20px 0px; z-index: -2; }
                  .theme-blue .uiverse-input { padding: 12px 20px; width: 100%; background: transparent; border: none; color: #5c8ab5; font-size: 16px; font-weight: 500; border-radius: 50px; }
                  .theme-blue .uiverse-input::placeholder { color: #9EBCD9; }
                  .theme-blue .uiverse-input:focus { outline: none; }
                  
                  /* Green Theme */
                  .theme-green.uiverse-container { background: linear-gradient(135deg, #c2d6c4 0%, #a8c4ac 100%); border-radius: 100px; padding: 8px; width: 100%; max-width: 500px; margin: 0 auto; z-index: 0; position: relative; }
                  .theme-green .uiverse-search-container { position: relative; width: 100%; border-radius: 50px; background: linear-gradient(135deg, #e8f0e9 0%, #d5e5d7 100%); padding: 5px; display: flex; align-items: center; }
                  .theme-green .uiverse-search-container::after, .theme-green .uiverse-search-container::before { content: ""; width: 100%; height: 100%; border-radius: inherit; position: absolute; }
                  .theme-green .uiverse-search-container::before { top: -1px; left: -1px; background: linear-gradient(0deg, #e8f0e9 0%, #ffffff 100%); z-index: -1; }
                  .theme-green .uiverse-search-container::after { bottom: -1px; right: -1px; background: linear-gradient(0deg, #9bb89f 0%, #c2d6c4 100%); box-shadow: rgba(100, 140, 105, 0.4) 3px 3px 5px 0px, rgba(100, 140, 105, 0.4) 5px 5px 20px 0px; z-index: -2; }
                  .theme-green .uiverse-input { padding: 12px 20px; width: 100%; background: transparent; border: none; color: #2D6A4F; font-size: 16px; font-weight: 500; border-radius: 50px; }
                  .theme-green .uiverse-input::placeholder { color: #729c7d; }
                  .theme-green .uiverse-input:focus { outline: none; }

                  /* Pink Theme */
                  .theme-pink.uiverse-container { background: linear-gradient(135deg, #f8cce5 0%, #f1a9d0 100%); border-radius: 100px; padding: 8px; width: 100%; max-width: 500px; margin: 0 auto; z-index: 0; position: relative; }
                  .theme-pink .uiverse-search-container { position: relative; width: 100%; border-radius: 50px; background: linear-gradient(135deg, #fdedf5 0%, #fae1ef 100%); padding: 5px; display: flex; align-items: center; }
                  .theme-pink .uiverse-search-container::after, .theme-pink .uiverse-search-container::before { content: ""; width: 100%; height: 100%; border-radius: inherit; position: absolute; }
                  .theme-pink .uiverse-search-container::before { top: -1px; left: -1px; background: linear-gradient(0deg, #fdedf5 0%, #ffffff 100%); z-index: -1; }
                  .theme-pink .uiverse-search-container::after { bottom: -1px; right: -1px; background: linear-gradient(0deg, #eea4ca 0%, #f3b9d6 100%); box-shadow: rgba(220, 130, 175, 0.4) 3px 3px 5px 0px, rgba(220, 130, 175, 0.4) 5px 5px 20px 0px; z-index: -2; }
                  .theme-pink .uiverse-input { padding: 12px 20px; width: 100%; background: transparent; border: none; color: #A0294C; font-size: 16px; font-weight: 500; border-radius: 50px; }
                  .theme-pink .uiverse-input::placeholder { color: #d185a3; }
                  .theme-pink .uiverse-input:focus { outline: none; }

                  /* Brown Theme */
                  .theme-brown.uiverse-container { background: linear-gradient(135deg, #e6ccb2 0%, #ddb892 100%); border-radius: 100px; padding: 8px; width: 100%; max-width: 500px; margin: 0 auto; z-index: 0; position: relative; }
                  .theme-brown .uiverse-search-container { position: relative; width: 100%; border-radius: 50px; background: linear-gradient(135deg, #f5ebe0 0%, #ede0d4 100%); padding: 5px; display: flex; align-items: center; }
                  .theme-brown .uiverse-search-container::after, .theme-brown .uiverse-search-container::before { content: ""; width: 100%; height: 100%; border-radius: inherit; position: absolute; }
                  .theme-brown .uiverse-search-container::before { top: -1px; left: -1px; background: linear-gradient(0deg, #f5ebe0 0%, #ffffff 100%); z-index: -1; }
                  .theme-brown .uiverse-search-container::after { bottom: -1px; right: -1px; background: linear-gradient(0deg, #d5bdaf 0%, #e6ccb2 100%); box-shadow: rgba(156, 102, 68, 0.4) 3px 3px 5px 0px, rgba(156, 102, 68, 0.4) 5px 5px 20px 0px; z-index: -2; }
                  .theme-brown .uiverse-input { padding: 12px 20px; width: 100%; background: transparent; border: none; color: #7f4f24; font-size: 16px; font-weight: 500; border-radius: 50px; }
                  .theme-brown .uiverse-input::placeholder { color: #b08968; }
                  .theme-brown .uiverse-input:focus { outline: none; }

                  .uiverse-search__icon { width: 44px; height: 44px; flex-shrink: 0; border-left: 2px solid white; border-top: 3px solid transparent; border-bottom: 3px solid transparent; border-radius: 50%; padding: 10px; margin-right: 5px; margin-left: 5px; transition: all 0.2s ease; cursor: pointer; }
                  .uiverse-search__icon:hover { border-left: 3px solid white; background: rgba(255, 255, 255, 0.1); }
                  .uiverse-search__icon path { fill: white; }
                `}} />
                
                <div className={`uiverse-container theme-${catStyle.searchTheme}`}>
                  <div className="uiverse-search-container">
                    <input 
                      className="uiverse-input" 
                      type="text" 
                      placeholder="Search in this category…" 
                      value={query}
                      onChange={(e) => setQuery(e.target.value)}
                    />
                    <svg viewBox="0 0 24 24" className="uiverse-search__icon">
                      <g>
                        <path d="M21.53 20.47l-3.66-3.66C19.195 15.24 20 13.214 20 11c0-4.97-4.03-9-9-9s-9 4.03-9 9 4.03 9 9 9c2.215 0 4.24-.804 5.808-2.13l3.66 3.66c.147.146.34.22.53.22s.385-.073.53-.22c.295-.293.295-.767.002-1.06zM3.5 11c0-4.135 3.365-7.5 7.5-7.5s7.5 3.365 7.5 7.5-3.365 7.5-7.5 7.5-7.5-3.365-7.5-7.5z" />
                      </g>
                    </svg>
                  </div>
                </div>
              </motion.div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* ── Notes Grid ── */}
      <section style={{ paddingBlock: "var(--space-12)" }}>
        <div className="container-base max-w-5xl mx-auto">

          {/* Subcategories / Tags Filter */}
          {allTags.length > 0 && (
            <div className="flex flex-wrap items-center gap-2 mb-8">
              <button
                onClick={() => setSelectedTag(null)}
                className={`text-xs px-3 py-1.5 rounded-full transition-all border ${
                  selectedTag === null
                    ? "text-white font-semibold shadow-md"
                    : "text-[var(--text-secondary)] border-[var(--border-subtle)] hover:border-[var(--text-muted)]"
                }`}
                style={selectedTag === null ? { background: catStyle.accent, borderColor: catStyle.accent } : { background: "var(--bg-panel)" }}
              >
                All Topics
              </button>
              {allTags.map(tag => (
                <button
                  key={tag}
                  onClick={() => setSelectedTag(tag)}
                  className={`text-xs px-3 py-1.5 rounded-full transition-all border ${
                    selectedTag === tag
                      ? "text-white font-semibold shadow-md"
                      : "text-[var(--text-secondary)] border-[var(--border-subtle)] hover:border-[var(--text-muted)]"
                  }`}
                  style={selectedTag === tag ? { background: catStyle.accent, borderColor: catStyle.accent } : { background: "var(--bg-panel)" }}
                >
                  {tag}
                </button>
              ))}
            </div>
          )}

          <div className="flex items-center justify-between mb-8">
            <p style={{ fontSize: "0.9rem", color: "var(--text-muted)" }}>
              <BookOpen size={14} className="inline mr-1.5" style={{ color: catStyle.accent }} />
              {filtered.length} note{filtered.length !== 1 ? "s" : ""}
              {query ? ` matching "${query}"` : selectedTag ? ` in ${selectedTag}` : " in this category"}
            </p>
            {(query || selectedTag) && (
              <button
                className="text-sm font-medium transition-colors"
                style={{ color: catStyle.accent }}
                onClick={() => { setQuery(""); setSelectedTag(null); }}
              >
                Clear Filters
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
              {filtered.map((note) => (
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
