"use client";

import { useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { Search, ArrowUpRight, BookOpen } from "lucide-react";
import { CATEGORIES, SAMPLE_NOTES } from "@/lib/notes-data";
import type { CategoryMeta } from "@/lib/types";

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
  "cell-biology":        { bg: "#E8F5ED", accent: "#2D6A4F", border: "#B7DFC8", glow: "#52B788" },
  genetics:             { bg: "#FDE8F0", accent: "#A0294C", border: "#F2B8CB", glow: "#C96A8A" },
  botany:               { bg: "#EDF7EE", accent: "#276339", border: "#B5DDB9", glow: "#4A9E58" },
  microbiology:         { bg: "#FEF3D6", accent: "#92400E", border: "#FDE68A", glow: "#E9C46A" },
  ecology:              { bg: "#E8F4FD", accent: "#1D5F85", border: "#90CAF9", glow: "#42A5F5" },
  zoology:              { bg: "#F5E8FD", accent: "#6A1D94", border: "#CE93D8", glow: "#AB47BC" },
  biochemistry:         { bg: "#FFF3E0", accent: "#BF360C", border: "#FFCC80", glow: "#FFA726" },
  physiology:           { bg: "#FCE4EC", accent: "#880E4F", border: "#F48FB1", glow: "#EC407A" },
  anatomy:              { bg: "#E3F2FD", accent: "#0D47A1", border: "#90CAF9", glow: "#1E88E5" },
  "evolutionary-biology": { bg: "#E8F5E9", accent: "#1B5E20", border: "#A5D6A7", glow: "#43A047" },
  bioinformatics:       { bg: "#EDE7F6", accent: "#4A148C", border: "#B39DDB", glow: "#7E57C2" },
};

// ─── Category Card ────────────────────────────────────────────

function CategoryCard({ cat }: { cat: CategoryMeta }) {
  const noteCount = SAMPLE_NOTES.filter((n) => n.category === cat.slug).length;
  const style = CAT_STYLES[cat.slug] ?? { bg: "#E8F5ED", accent: "#2D6A4F", border: "#B7DFC8", glow: "#52B788" };

  return (
    <motion.div variants={fadeUp}>
      <Link
        href={`/notes/${cat.slug}`}
        className="group relative flex flex-col h-full p-6 rounded-2xl border transition-all duration-250 overflow-hidden"
        style={{ background: style.bg, borderColor: style.border }}
        onMouseEnter={(e) => {
          e.currentTarget.style.transform = "translateY(-4px)";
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
          className="w-14 h-14 rounded-2xl flex items-center justify-center text-3xl mb-4 shadow-sm flex-shrink-0"
          style={{ background: "rgba(255,255,255,0.7)" }}
        >
          {cat.emoji}
        </div>

        {/* Label */}
        <h2
          className="font-heading font-bold mb-1.5 leading-tight"
          style={{ fontSize: "1.125rem", color: style.accent }}
        >
          {cat.label}
        </h2>

        {/* Description */}
        <p
          className="flex-1 text-sm leading-relaxed mb-4"
          style={{ color: `${style.accent}CC` }}
        >
          {cat.description}
        </p>

        {/* Footer */}
        <div className="flex items-center justify-between">
          <span
            className="text-xs font-semibold px-2.5 py-1 rounded-full"
            style={{ background: "rgba(255,255,255,0.6)", color: style.accent }}
          >
            <BookOpen size={10} className="inline mr-1" />
            {noteCount > 0 ? `${noteCount} note${noteCount !== 1 ? "s" : ""}` : "Coming soon"}
          </span>
          <ArrowUpRight
            size={16}
            className="opacity-0 group-hover:opacity-100 transition-all group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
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

  const filteredCats = CATEGORIES.filter((c) =>
    query.trim() === "" ||
    c.label.toLowerCase().includes(query.toLowerCase()) ||
    c.description.toLowerCase().includes(query.toLowerCase())
  );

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

            {/* Search */}
            <motion.div variants={fadeUp} className="w-full max-w-lg mt-2">
              <div className="relative">
                <Search
                  size={16}
                  className="absolute left-4 top-1/2 -translate-y-1/2"
                  style={{ color: "var(--text-muted)" }}
                />
                <input
                  type="search"
                  placeholder="Search disciplines…"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  className="input pl-10 pr-4 py-3 text-sm shadow-sm w-full"
                  aria-label="Search biology disciplines"
                />
              </div>
            </motion.div>
          </motion.div>
        </div>
      </section>

      {/* ── Category Grid ── */}
      <section className="flex-1" style={{ background: "var(--bg-base)", paddingBlock: "var(--space-12)" }}>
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
              className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5"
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
