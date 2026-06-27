"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { Search, ArrowUpRight, BookOpen, Plus, Clock } from "lucide-react";
import { CATEGORIES, SAMPLE_NOTES } from "@/lib/notes-data";
import type { CategoryMeta } from "@/lib/types";
import { useNotesStore } from "@/store/notes";
import { useMounted } from "@/hooks/use-mounted";

// ─── Animation ────────────────────────────────────────────────

const fadeUp = {
  hidden: { opacity: 0, y: 20 },
  show: { opacity: 1, y: 0, transition: { duration: 0.5, ease: "easeOut" as const } },
};

const stagger = {
  hidden: {},
  show: { transition: { staggerChildren: 0.07 } },
};

// Category card colors
const CAT_STYLES: Record<string, { bg: string; accent: string; border: string; glow: string }> = {
  "cell-biology": { bg: "#E8F5ED", accent: "#2D6A4F", border: "#B7DFC8", glow: "#52B788" },
  immunology: { bg: "#F3E5F5", accent: "#7B1FA2", border: "#E1BEE7", glow: "#BA68C8" },
  genetics: { bg: "#FDE8F0", accent: "#A0294C", border: "#F2B8CB", glow: "#C96A8A" },
  botany: { bg: "#EDF7EE", accent: "#276339", border: "#B5DDB9", glow: "#4A9E58" },
  microbiology: { bg: "#FEF3D6", accent: "#92400E", border: "#FDE68A", glow: "#E9C46A" },
  ecology: { bg: "#E8F4FD", accent: "#1D5F85", border: "#90CAF9", glow: "#42A5F5" },
  zoology: { bg: "#F5E8FD", accent: "#6A1D94", border: "#CE93D8", glow: "#AB47BC" },
  biochemistry: { bg: "#FFF3E0", accent: "#BF360C", border: "#FFCC80", glow: "#FFA726" },
  physiology: { bg: "#FCE4EC", accent: "#880E4F", border: "#F48FB1", glow: "#EC407A" },
  anatomy: { bg: "#E3F2FD", accent: "#0D47A1", border: "#90CAF9", glow: "#1E88E5" },
  "evolutionary-biology": { bg: "#E8F5E9", accent: "#1B5E20", border: "#A5D6A7", glow: "#43A047" },
  bioinformatics: { bg: "#EDE7F6", accent: "#4A148C", border: "#B39DDB", glow: "#7E57C2" },
};

// ─── Category Card ────────────────────────────────────────────

function CategoryCard({ cat }: { cat: CategoryMeta }) {
  // We'll calculate noteCount on mount to include both sample and user notes.
  const isMounted = useMounted();
  const store = useNotesStore();
  const userNotesCount = isMounted ? store.notes.filter(n => n.category === cat.slug).length : 0;
  const sampleNotesCount = SAMPLE_NOTES.filter((n) => n.category === cat.slug).length;
  const noteCount = sampleNotesCount + userNotesCount;
  
  const style = CAT_STYLES[cat.slug] ?? { bg: "#E8F5ED", accent: "#2D6A4F", border: "#B7DFC8", glow: "#52B788" };

  return (
    <motion.div variants={fadeUp}>
      <Link
        href={`/notes/${cat.slug}`}
        className="group relative flex flex-col items-start h-full p-4 sm:p-6 rounded-2xl border transition-all duration-250 overflow-hidden gap-2 sm:gap-0"
        style={{ background: style.bg, borderColor: style.border }}
        onMouseEnter={(e) => {
          e.currentTarget.style.transform = "scale(1.025)";
          e.currentTarget.style.boxShadow = `0 12px 40px ${style.glow}30`;
          e.currentTarget.style.borderColor = style.glow;
        }}
        onMouseLeave={(e) => {
          e.currentTarget.style.transform = "";
          e.currentTarget.style.boxShadow = "";
          e.currentTarget.style.borderColor = style.border;
        }}
      >
        {/* Decorative circle */}
        <div
          className="absolute -top-8 -right-8 w-32 h-32 rounded-full opacity-10 transition-all duration-300 group-hover:opacity-20 group-hover:scale-110"
          style={{ background: style.glow }}
        />

        {/* Emoji */}
        <div
          className="w-10 h-10 sm:w-14 sm:h-14 rounded-xl sm:rounded-2xl flex items-center justify-center text-xl sm:text-3xl sm:mb-4 shadow-sm flex-shrink-0"
          style={{ background: "rgba(255,255,255,0.7)" }}
        >
          {cat.emoji}
        </div>

        {/* Content wrapper */}
        <div className="flex flex-col flex-1 w-full min-w-0">
          {/* Label */}
          <h2
            className="font-heading font-bold sm:mb-1.5 leading-tight truncate sm:whitespace-normal text-[0.95rem] sm:text-[1.125rem]"
            style={{ color: style.accent }}
          >
            {cat.label}
          </h2>

          {/* Description (Hidden on mobile) */}
          <p
            className="hidden sm:block flex-1 text-sm leading-relaxed mb-4"
            style={{ color: `${style.accent}CC` }}
          >
            {cat.description}
          </p>
        </div>

        {/* Footer / Pill Tag */}
        <div className="flex items-center justify-start sm:justify-between w-full mt-auto pt-2 sm:pt-0 flex-shrink-0">
          <span
            className="text-[9px] sm:text-xs font-semibold px-2 py-0.5 sm:px-2.5 sm:py-1 rounded-full whitespace-nowrap"
            style={{ background: "rgba(255,255,255,0.6)", color: style.accent }}
          >
            <BookOpen size={10} className="hidden sm:inline mr-1" />
            {noteCount > 0 ? `${noteCount} note${noteCount !== 1 ? "s" : ""}` : "Soon"}
          </span>
          <ArrowUpRight
            size={16}
            className="hidden sm:block opacity-0 group-hover:opacity-100 transition-all group-hover:translate-x-0.5 group-hover:-translate-y-0.5 ml-2"
            style={{ color: style.accent }}
          />
        </div>
      </Link>
    </motion.div>
  );
}

// ─── Main Component ───────────────────────────────────────────

export function NotesDirectoryClient() {
  const [query, setQuery] = useState("");
  const [user, setUser] = useState<any>(null);
  const isMounted = useMounted();
  const store = useNotesStore();

  useEffect(() => {
    // Import dynamically to avoid SSR issues if needed, but it's a client component
    import("@/utils/supabase/client").then(({ createClient }) => {
      const supabase = createClient();
      supabase.auth.getUser().then(({ data: { user } }) => {
        setUser(user);
      });

      const { data: { subscription } } = supabase.auth.onAuthStateChange((event, session) => {
        setUser(session?.user ?? null);
      });

      return () => subscription.unsubscribe();
    });
  }, []);

  const filteredCats = CATEGORIES.filter((c) =>
    query.trim() === "" ||
    c.label.toLowerCase().includes(query.toLowerCase()) ||
    c.description.toLowerCase().includes(query.toLowerCase())
  );
  
  // Sort notes by updated at descending
  const recentNotes = isMounted 
    ? [...store.notes].sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime()).slice(0, 3)
    : [];

  return (
    <>
      {/* ── Hero ── */}
      <section
        className="relative overflow-hidden pt-28 pb-16 border-b"
        style={{ background: "var(--bg-base)", borderColor: "var(--border-subtle)" }}
      >
        {/* Dot pattern */}
        <div
          className="absolute inset-0 pointer-events-none opacity-40"
          style={{
            backgroundImage: "radial-gradient(var(--green-200) 1px, transparent 1px)",
            backgroundSize: "24px 24px",
            maskImage: "radial-gradient(ellipse 90% 90% at 50% 0%, black 50%, transparent 100%)",
          }}
        />

        <div className="container-base relative z-10 max-w-4xl mx-auto text-center">
          <motion.div
            variants={stagger}
            initial="hidden"
            animate="show"
            className="flex flex-col items-center gap-4"
          >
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
                  background: "linear-gradient(135deg, var(--green-800) 0%, var(--green-400) 100%)",
                  WebkitBackgroundClip: "text",
                  WebkitTextFillColor: "transparent",
                }}
              >
                One directory.
              </span>
            </motion.h1>

            <motion.p
              variants={fadeUp}
              className="text-body max-w-xl mx-auto"
              style={{ fontSize: "1.0625rem", color: "var(--text-secondary)" }}
            >
              Curated, exam-ready biology notes written for researchers and students
              who need depth and clarity — not filler.
            </motion.p>
          </motion.div>
        </div>
      </section>

      {/* ── Sticky Search Bar ── */}
      <div
        className="sticky top-[60px] md:top-[70px] z-40 py-4 transition-all duration-300 border-b"
        style={{
          background: "rgba(250, 250, 250, 0.85)",
          backdropFilter: "blur(16px)",
          WebkitBackdropFilter: "blur(16px)",
          borderColor: "var(--border-subtle)"
        }}
      >
        <div className="container-base flex justify-center">
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="w-full max-w-lg"
          >
            <style dangerouslySetInnerHTML={{
              __html: `
              .uiverse-container {
                position: relative;
                background: linear-gradient(135deg, #c2d6c4 0%, #a8c4ac 100%);
                border-radius: 100px;
                padding: 8px;
                width: 100%;
                max-width: 500px;
                margin: 0 auto;
                z-index: 0;
              }
              .uiverse-search-container {
                position: relative;
                width: 100%;
                border-radius: 50px;
                background: linear-gradient(135deg, #e8f0e9 0%, #d5e5d7 100%);
                padding: 5px;
                display: flex;
                align-items: center;
              }
              .uiverse-search-container::after, .uiverse-search-container::before {
                content: "";
                width: 100%;
                height: 100%;
                border-radius: inherit;
                position: absolute;
              }
              .uiverse-search-container::before {
                top: -1px;
                left: -1px;
                background: linear-gradient(0deg, #e8f0e9 0%, #ffffff 100%);
                z-index: -1;
              }
              .uiverse-search-container::after {
                bottom: -1px;
                right: -1px;
                background: linear-gradient(0deg, #9bb89f 0%, #c2d6c4 100%);
                box-shadow: rgba(100, 140, 105, 0.4) 3px 3px 5px 0px, rgba(100, 140, 105, 0.4) 5px 5px 20px 0px;
                z-index: -2;
              }
              .uiverse-input {
                padding: 12px 20px;
                width: 100%;
                background: transparent;
                border: none;
                color: #2D6A4F;
                font-size: 16px;
                font-weight: 500;
                border-radius: 50px;
              }
              .uiverse-input::placeholder {
                color: #729c7d;
              }
              .uiverse-input:focus {
                outline: none;
              }
              .uiverse-search__icon {
                width: 44px;
                height: 44px;
                flex-shrink: 0;
                border-left: 2px solid white;
                border-top: 3px solid transparent;
                border-bottom: 3px solid transparent;
                border-radius: 50%;
                padding: 10px;
                margin-right: 5px;
                margin-left: 5px;
                transition: all 0.2s ease;
                cursor: pointer;
              }
              .uiverse-search__icon:hover {
                border-left: 3px solid white;
                background: rgba(255, 255, 255, 0.1);
              }
              .uiverse-search__icon path {
                fill: white;
              }
            `}} />
            <div className="uiverse-container shadow-md">
              <div className="uiverse-search-container">
                <input
                  className="uiverse-input"
                  type="text"
                  placeholder="Search disciplines…"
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
      </div>

      {/* ── Recent Notes & CTA ── */}
      <section style={{ background: "var(--bg-base)", paddingTop: "var(--space-8)" }}>
        <div className="container-base">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
            <h2 className="font-heading font-bold text-xl sm:text-2xl" style={{ color: "var(--text-primary)" }}>
              {recentNotes.length > 0 ? "Recent Notes" : "Your Notes"}
            </h2>
            <Link
              href={user ? "/notes/create" : "/login?redirect=/notes/create"}
              className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-full font-semibold transition-all hover:-translate-y-0.5"
              style={{
                background: "var(--green-600)",
                color: "white",
                boxShadow: "0 4px 14px rgba(45, 106, 79, 0.25)",
              }}
            >
              <Plus size={18} />
              Create New Note
            </Link>
          </div>

          {recentNotes.length > 0 && (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-6 mb-12">
              {recentNotes.map((note) => (
                <Link
                  key={note.id}
                  href={`/notes/${note.category || 'general'}/${note.id}`}
                  className="group flex flex-col p-5 rounded-2xl border transition-all hover:shadow-lg"
                  style={{
                    background: "var(--bg-surface)",
                    borderColor: "var(--border-subtle)",
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.borderColor = "var(--green-400)";
                    e.currentTarget.style.transform = "translateY(-2px)";
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.borderColor = "var(--border-subtle)";
                    e.currentTarget.style.transform = "";
                  }}
                >
                  <div className="flex items-start justify-between mb-3">
                    <span className="text-3xl bg-[var(--bg-panel)] w-12 h-12 flex items-center justify-center rounded-xl">
                      {note.coverEmoji || '📓'}
                    </span>
                    <ArrowUpRight
                      size={18}
                      className="opacity-0 group-hover:opacity-100 transition-opacity"
                      style={{ color: "var(--green-600)" }}
                    />
                  </div>
                  <h3 className="font-heading font-bold text-lg mb-1 truncate" style={{ color: "var(--text-primary)" }}>
                    {note.title || "Untitled Note"}
                  </h3>
                  <div className="flex items-center gap-3 text-sm" style={{ color: "var(--text-muted)" }}>
                    <span className="flex items-center gap-1.5 border px-2 py-0.5 rounded-full" style={{ borderColor: "var(--border-subtle)" }}>
                      <span className="w-1.5 h-1.5 rounded-full" style={{ background: "var(--green-500)" }} />
                      {CATEGORIES.find(c => c.slug === note.category)?.label || 'General'}
                    </span>
                    <span className="flex items-center gap-1">
                      <Clock size={12} />
                      {new Date(note.updatedAt).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}
                    </span>
                  </div>
                </Link>
              ))}
            </div>
          )}
          
          <h2 className="font-heading font-bold text-xl sm:text-2xl mb-6" style={{ color: "var(--text-primary)" }}>
            Explore Disciplines
          </h2>
        </div>
      </section>

      {/* ── Category Grid ── */}
      <section className="flex-1" style={{ background: "var(--bg-base)", paddingBottom: "var(--space-8)" }}>
        <div className="container-base">
          {filteredCats.length === 0 ? (
            <div className="flex flex-col items-center text-center py-20 gap-4">
              <div
                className="w-16 h-16 rounded-2xl flex items-center justify-center text-3xl"
                style={{ background: "var(--bg-panel)" }}
              >
                🔍
              </div>
              <p className="font-heading font-bold" style={{ fontSize: "1.25rem", color: "var(--text-primary)" }}>
                No disciplines found
              </p>
              <p style={{ color: "var(--text-muted)", fontSize: "0.9375rem" }}>
                Try a different search term.
              </p>
            </div>
          ) : (
            <motion.div
              key={query}
              className="grid grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-5"
              variants={stagger}
              initial="hidden"
              animate="show"
            >
              {filteredCats.map((cat) => (
                <CategoryCard key={cat.slug} cat={cat} />
              ))}
            </motion.div>
          )}

          {/* Stats footer */}
          <motion.div
            className="mt-14 text-center"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.6 }}
          >
            <p style={{ color: "var(--text-muted)", fontSize: "0.875rem" }}>
              {SAMPLE_NOTES.length} notes published · More added regularly across all disciplines
            </p>
          </motion.div>
        </div>
      </section>
    </>
  );
}
