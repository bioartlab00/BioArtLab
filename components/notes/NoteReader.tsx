"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import {
  ArrowLeft,
  Clock,
  Calendar,
  Tag,
  ArrowUpRight,
  BookOpen,
  Sparkles,
} from "lucide-react";
import { CATEGORIES, SAMPLE_NOTES } from "@/lib/notes-data";
import { getNoteContent } from "@/lib/note-content";
import type { NoteMeta } from "@/lib/types";
import type { NoteSection } from "@/lib/note-content";

// ─── Animation Variants ───────────────────────────────────────

const fadeUp = {
  hidden: { opacity: 0, y: 18 },
  show: { opacity: 1, y: 0, transition: { duration: 0.45, ease: "easeOut" as const } },
};

const stagger = {
  hidden: {},
  show: { transition: { staggerChildren: 0.07 } },
};

// ─── Helpers ─────────────────────────────────────────────────

function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString("en-US", {
    month: "long",
    day: "numeric",
    year: "numeric",
  });
}

const TAG_COLORS: Record<string, { bg: string; text: string; border: string }> = {
  "cell-biology": { bg: "var(--green-100)", text: "var(--green-900)", border: "var(--green-200)" },
  genetics: { bg: "var(--rose-200)", text: "#6D2A33", border: "#DEB8BC" },
  botany: { bg: "var(--green-50)", text: "var(--green-800)", border: "var(--green-200)" },
  microbiology: { bg: "var(--amber-100)", text: "#92400E", border: "#FDE68A" },
  ecology: { bg: "var(--green-50)", text: "var(--green-800)", border: "var(--green-200)" },
  zoology: { bg: "var(--rose-50)", text: "var(--rose-600)", border: "#F5C1C8" },
  biochemistry: { bg: "var(--amber-100)", text: "#92400E", border: "#FDE68A" },
  physiology: { bg: "var(--rose-50)", text: "var(--rose-600)", border: "#F5C1C8" },
  anatomy: { bg: "var(--green-100)", text: "var(--green-900)", border: "var(--green-200)" },
  "evolutionary-biology": { bg: "var(--green-50)", text: "var(--green-800)", border: "var(--green-200)" },
  bioinformatics: { bg: "var(--rose-50)", text: "var(--rose-600)", border: "#F5C1C8" },
};

// ─── Content Block Renderers ─────────────────────────────────

function renderSection(section: NoteSection, index: number) {
  switch (section.type) {
    case "heading":
      return (
        <motion.h2
          key={index}
          variants={fadeUp}
          className="font-heading font-bold mt-10 mb-4"
          style={{
            fontSize: "clamp(1.25rem, 2.5vw, 1.5rem)",
            color: "var(--green-900)",
            lineHeight: 1.25,
            letterSpacing: "-0.01em",
            borderBottom: "2px solid var(--green-100)",
            paddingBottom: "0.5rem",
          }}
        >
          {section.content}
        </motion.h2>
      );

    case "subheading":
      return (
        <motion.h3
          key={index}
          variants={fadeUp}
          className="font-heading font-semibold mt-7 mb-3"
          style={{
            fontSize: "clamp(1.05rem, 2vw, 1.2rem)",
            color: "var(--green-800)",
            lineHeight: 1.3,
          }}
        >
          {section.content}
        </motion.h3>
      );

    case "paragraph":
      return (
        <motion.p
          key={index}
          variants={fadeUp}
          className="leading-relaxed mb-5"
          style={{
            fontSize: "clamp(0.9375rem, 1.6vw, 1.0625rem)",
            color: "var(--text-primary)",
            lineHeight: 1.85,
          }}
        >
          {section.content}
        </motion.p>
      );

    case "callout":
      return (
        <motion.div
          key={index}
          variants={fadeUp}
          className="my-6 rounded-xl border-l-4 p-5"
          style={{
            background: "var(--green-50)",
            borderColor: "var(--green-400)",
            borderLeft: "4px solid var(--green-400)",
          }}
        >
          <p
            className="font-semibold mb-1.5 flex items-center gap-2 text-sm uppercase tracking-wider"
            style={{ color: "var(--green-800)" }}
          >
            <Sparkles size={14} />
            {section.label}
          </p>
          <p
            className="leading-relaxed"
            style={{
              fontSize: "0.9375rem",
              color: "var(--text-secondary)",
              lineHeight: 1.75,
            }}
          >
            {section.content}
          </p>
        </motion.div>
      );

    case "list":
      return (
        <motion.div key={index} variants={fadeUp} className="my-5">
          {section.content && (
            <p
              className="font-semibold mb-3"
              style={{ fontSize: "0.9375rem", color: "var(--text-primary)" }}
            >
              {section.content}
            </p>
          )}
          <ul className="space-y-3">
            {section.items?.map((item, i) => (
              <li
                key={i}
                className="flex gap-3 leading-relaxed"
                style={{ fontSize: "0.9375rem", color: "var(--text-primary)", lineHeight: 1.75 }}
              >
                <span
                  className="flex-shrink-0 w-5 h-5 rounded-full flex items-center justify-center text-xs font-bold mt-0.5"
                  style={{ background: "var(--green-100)", color: "var(--green-800)" }}
                >
                  {i + 1}
                </span>
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </motion.div>
      );

    case "summary":
      return (
        <motion.div
          key={index}
          variants={fadeUp}
          className="my-8 rounded-2xl p-6 border"
          style={{
            background: "var(--green-900)",
            borderColor: "var(--green-800)",
          }}
        >
          <p
            className="font-heading font-bold mb-3 flex items-center gap-2"
            style={{ color: "var(--green-200)", fontSize: "0.875rem", textTransform: "uppercase", letterSpacing: "0.08em" }}
          >
            <BookOpen size={14} />
            Summary
          </p>
          <p
            className="leading-relaxed"
            style={{
              fontSize: "0.9375rem",
              color: "var(--text-inverse)",
              lineHeight: 1.8,
              opacity: 0.92,
            }}
          >
            {section.content}
          </p>
        </motion.div>
      );

    case "keyterms":
      return (
        <motion.div key={index} variants={fadeUp} className="my-8">
          <p
            className="font-heading font-bold mb-4 flex items-center gap-2"
            style={{ color: "var(--green-900)", fontSize: "1rem", textTransform: "uppercase", letterSpacing: "0.06em" }}
          >
            <Tag size={14} />
            Key Terms
          </p>
          <dl className="space-y-3">
            {section.terms?.map((t, i) => (
              <div
                key={i}
                className="flex gap-3 rounded-xl p-4 border"
                style={{ background: "var(--bg-surface)", borderColor: "var(--border-subtle)" }}
              >
                <dt
                  className="font-semibold flex-shrink-0 w-40 md:w-48"
                  style={{ fontSize: "0.875rem", color: "var(--green-800)" }}
                >
                  {t.term}
                </dt>
                <dd
                  className="leading-relaxed"
                  style={{ fontSize: "0.875rem", color: "var(--text-secondary)", lineHeight: 1.7 }}
                >
                  {t.definition}
                </dd>
              </div>
            ))}
          </dl>
        </motion.div>
      );

    default:
      return null;
  }
}

// ─── Related Note Card ────────────────────────────────────────

function RelatedNoteCard({ note }: { note: NoteMeta }) {
  const cat = CATEGORIES.find((c) => c.slug === note.category);
  const colors = TAG_COLORS[note.category] ?? {
    bg: "var(--green-100)",
    text: "var(--green-900)",
    border: "var(--green-200)",
  };

  return (
    <Link
      href={`/notes/${note.category}/${note.slug}`}
      className="group flex flex-col gap-2 p-4 rounded-xl border transition-all duration-200"
      style={{
        background: "var(--bg-surface)",
        borderColor: "var(--border-subtle)",
      }}
      onMouseEnter={(e) => {
        e.currentTarget.style.borderColor = "var(--green-400)";
        e.currentTarget.style.transform = "translateY(-2px)";
        e.currentTarget.style.boxShadow = "var(--shadow-md)";
      }}
      onMouseLeave={(e) => {
        e.currentTarget.style.borderColor = "var(--border-subtle)";
        e.currentTarget.style.transform = "";
        e.currentTarget.style.boxShadow = "";
      }}
    >
      <div className="flex items-center justify-between gap-2">
        <span
          className="text-xs font-semibold px-2 py-0.5 rounded-full"
          style={{ background: colors.bg, color: colors.text }}
        >
          {cat?.emoji} {cat?.label}
        </span>
        <ArrowUpRight
          size={14}
          className="opacity-0 group-hover:opacity-100 transition-opacity"
          style={{ color: "var(--green-600)" }}
        />
      </div>
      <p
        className="font-heading font-semibold leading-snug group-hover:text-[var(--green-800)] transition-colors"
        style={{ fontSize: "0.9rem", color: "var(--text-primary)" }}
      >
        {note.title}
      </p>
      <div
        className="flex items-center gap-1 text-xs"
        style={{ color: "var(--text-muted)" }}
      >
        <Clock size={11} />
        <span>{note.readingTimeMin} min read</span>
      </div>
    </Link>
  );
}

// ─── Main NoteReader Component ────────────────────────────────

interface NoteReaderProps {
  note: NoteMeta;
}

export function NoteReader({ note }: NoteReaderProps) {
  const cat = CATEGORIES.find((c) => c.slug === note.category);
  const colors = TAG_COLORS[note.category] ?? {
    bg: "var(--green-100)",
    text: "var(--green-900)",
    border: "var(--green-200)",
  };
  const content = getNoteContent(note.slug);
  const relatedNotes = SAMPLE_NOTES.filter(
    (n) => n.category === note.category && n.slug !== note.slug
  ).slice(0, 3);
  const otherNotes = SAMPLE_NOTES.filter(
    (n) => n.category !== note.category
  ).slice(0, 3);

  return (
    <div style={{ background: "var(--bg-base)", minHeight: "100vh", paddingTop: "64px" }}>
      {/* ── Breadcrumb ── */}
      <div
        className="border-b"
        style={{ background: "var(--bg-base)", borderColor: "var(--border-subtle)" }}
      >
        <div className="container-base py-6 pt-12">
          <nav className="flex items-center gap-2 text-sm" style={{ color: "var(--text-muted)" }}>
            <Link
              href="/"
              className="hover:text-[var(--text-primary)] transition-colors"
            >
              Home
            </Link>
            <span>/</span>
            <Link
              href="/notes"
              className="hover:text-[var(--text-primary)] transition-colors"
            >
              Notes
            </Link>
            <span>/</span>
            <span style={{ color: TAG_COLORS[note.category]?.text || "var(--green-400)" }}>{cat?.label}</span>
            <span>/</span>
            <span
              className="truncate max-w-[200px] md:max-w-none"
              style={{ color: "var(--text-primary)" }}
            >
              {note.title}
            </span>
          </nav>
        </div>
      </div>

      <div className="container-base py-10 md:py-16">
        <div className="flex flex-col lg:flex-row gap-12 lg:gap-16 items-start">

          {/* ── Main Content ── */}
          <main className="flex-1 min-w-0">
            {/* Back link */}
            <Link
              href="/notes"
              className="inline-flex items-center gap-2 text-sm font-medium mb-8 group transition-colors"
              style={{ color: "var(--text-muted)" }}
              onMouseEnter={(e) => (e.currentTarget.style.color = "var(--green-800)")}
              onMouseLeave={(e) => (e.currentTarget.style.color = "var(--text-muted)")}
            >
              <ArrowLeft
                size={15}
                className="group-hover:-translate-x-1 transition-transform"
              />
              All Notes
            </Link>

            {/* Article header */}
            <motion.header
              variants={stagger}
              initial="hidden"
              animate="show"
              className="mb-10"
            >
              {/* Category badge */}
              <motion.div variants={fadeUp} className="mb-4">
                <span
                  className="inline-flex items-center gap-1.5 text-sm font-semibold px-3 py-1 rounded-full border"
                  style={{
                    background: colors.bg,
                    color: colors.text,
                    borderColor: colors.border,
                  }}
                >
                  <span>{cat?.emoji}</span>
                  {cat?.label}
                  {note.featured && (
                    <span
                      className="ml-1 flex items-center gap-1 text-xs font-bold px-2 py-0.5 rounded-full"
                      style={{ background: "var(--amber-100)", color: "#92400E" }}
                    >
                      <Sparkles size={9} /> Featured
                    </span>
                  )}
                </span>
              </motion.div>

              {/* Title */}
              <motion.h1
                variants={fadeUp}
                className="font-heading font-extrabold mb-5 leading-tight"
                style={{
                  fontSize: "clamp(1.75rem, 4vw, 2.75rem)",
                  color: "var(--text-primary)",
                  letterSpacing: "-0.025em",
                  lineHeight: 1.15,
                }}
              >
                {note.title}
              </motion.h1>

              {/* Meta row */}
              <motion.div
                variants={fadeUp}
                className="flex flex-wrap items-center gap-x-5 gap-y-2 pb-5 border-b"
                style={{ borderColor: "var(--border-subtle)" }}
              >
                <div
                  className="flex items-center gap-1.5 text-sm"
                  style={{ color: "var(--text-muted)" }}
                >
                  <Clock size={14} />
                  <span>{note.readingTimeMin} min read</span>
                </div>
                <div
                  className="flex items-center gap-1.5 text-sm"
                  style={{ color: "var(--text-muted)" }}
                >
                  <Calendar size={14} />
                  <span>{formatDate(note.publishedAt)}</span>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {note.tags.map((tag) => (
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
              </motion.div>

              {/* Excerpt */}
              <motion.p
                variants={fadeUp}
                className="mt-5 leading-relaxed"
                style={{
                  fontSize: "clamp(1rem, 1.8vw, 1.125rem)",
                  color: "var(--text-secondary)",
                  lineHeight: 1.8,
                  fontStyle: "italic",
                }}
              >
                {note.excerpt}
              </motion.p>
            </motion.header>

            {/* Article body */}
            {content ? (
              <motion.article
                variants={stagger}
                initial="hidden"
                animate="show"
              >
                {content.sections.map((section, i) => renderSection(section, i))}
              </motion.article>
            ) : (
              <div
                className="rounded-2xl p-10 text-center border"
                style={{ background: "var(--bg-surface)", borderColor: "var(--border-subtle)" }}
              >
                <p className="text-5xl mb-4">🔬</p>
                <p className="font-heading font-bold text-lg mb-2" style={{ color: "var(--text-primary)" }}>
                  Content coming soon
                </p>
                <p className="text-sm" style={{ color: "var(--text-muted)" }}>
                  This note is being prepared. Check back shortly.
                </p>
              </div>
            )}

            {/* Related notes — mobile (below article) */}
            {relatedNotes.length > 0 && (
              <section
                className="mt-14 pt-10 border-t lg:hidden"
                style={{ borderColor: "var(--border-subtle)" }}
              >
                <p
                  className="font-heading font-bold mb-5 flex items-center gap-2"
                  style={{ fontSize: "1rem", color: "var(--text-primary)" }}
                >
                  <BookOpen size={16} style={{ color: "var(--green-600)" }} />
                  More in {cat?.label}
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {relatedNotes.map((n) => (
                    <RelatedNoteCard key={n.slug} note={n} />
                  ))}
                </div>
              </section>
            )}
          </main>

          {/* ── Sidebar ── */}
          <aside className="hidden lg:block w-[280px] flex-shrink-0 sticky top-[80px]">
            {/* In this category */}
            {relatedNotes.length > 0 && (
              <div
                className="rounded-2xl border p-5 mb-5"
                style={{ background: "var(--bg-surface)", borderColor: "var(--border-subtle)" }}
              >
                <p
                  className="font-heading font-bold mb-4 flex items-center gap-2"
                  style={{ fontSize: "0.8125rem", color: "var(--text-muted)", textTransform: "uppercase", letterSpacing: "0.07em" }}
                >
                  <BookOpen size={13} />
                  More in {cat?.label}
                </p>
                <div className="flex flex-col gap-2">
                  {relatedNotes.map((n) => (
                    <RelatedNoteCard key={n.slug} note={n} />
                  ))}
                </div>
              </div>
            )}

            {/* From other categories */}
            {otherNotes.length > 0 && (
              <div
                className="rounded-2xl border p-5 mb-5"
                style={{ background: "var(--bg-surface)", borderColor: "var(--border-subtle)" }}
              >
                <p
                  className="font-heading font-bold mb-4 flex items-center gap-2"
                  style={{ fontSize: "0.8125rem", color: "var(--text-muted)", textTransform: "uppercase", letterSpacing: "0.07em" }}
                >
                  <Sparkles size={13} />
                  You might also like
                </p>
                <div className="flex flex-col gap-2">
                  {otherNotes.map((n) => (
                    <RelatedNoteCard key={n.slug} note={n} />
                  ))}
                </div>
              </div>
            )}

            {/* Back to directory */}
            <Link
              href="/notes"
              className="flex items-center gap-2 justify-center w-full py-3 rounded-xl border font-semibold text-sm transition-all duration-200"
              style={{
                background: "var(--green-900)",
                borderColor: "var(--green-900)",
                color: "var(--text-inverse)",
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.background = "var(--green-800)";
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.background = "var(--green-900)";
              }}
            >
              <ArrowLeft size={15} />
              All Notes
            </Link>
          </aside>
        </div>
      </div>
    </div>
  );
}
