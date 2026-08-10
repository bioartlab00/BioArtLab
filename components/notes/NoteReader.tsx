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
import type { NoteMeta, BioCategory } from "@/lib/types";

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
  immunology: { bg: "var(--purple-200)", text: "#4A148C", border: "#E1BEE7" },
  general: { bg: "var(--gray-200)", text: "#374151", border: "#D1D5DB" },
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
// (Removed renderSection as we now use TipTap NoteEditor for all rendering)

// ─── Related Note Card ────────────────────────────────────────

function RelatedNoteCard({ note }: { note: any }) {
  const cat = CATEGORIES.find((c) => c.slug === note.category);
  const colors = TAG_COLORS[note.category as BioCategory] ?? {
    bg: "var(--green-100)",
    text: "var(--green-900)",
    border: "var(--green-200)",
  };

  return (
    <Link
      href={`/notes/${note.category}/${note.slug || note.id}`}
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

import { useNotesStore } from "@/store/notes";
import { NOTE_CONTENT } from "@/lib/note-content";
import dynamic from "next/dynamic";
import { useMounted } from "@/hooks/use-mounted";

// Dynamically import the NoteEditor to avoid SSR issues with TipTap
const NoteEditor = dynamic(
  () => import("@/components/notes/NoteEditor").then((mod) => mod.NoteEditor),
  { ssr: false }
);

interface NoteReaderProps {
  initialNote: NoteMeta | null;
  slug: string;
  category: string;
}

export function NoteReader({ initialNote, slug, category }: NoteReaderProps) {
  const isMounted = useMounted();
  const store = useNotesStore();
  
  // Find note from store if not provided via initialNote
  const userNote = store.notes.find((n) => n.id === slug);
  
  // Determine if it's a sample note or user note
  const isSample = !!initialNote;
  const activeNote = initialNote || userNote;

  if (isMounted && !activeNote) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[var(--bg-base)]">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-[var(--green-900)] mb-2">Note Not Found</h1>
          <p className="text-[var(--text-secondary)] mb-6">The note you are looking for does not exist.</p>
          <Link href="/notes" className="px-4 py-2 bg-[var(--green-600)] text-white rounded-lg font-medium">
            Back to Notes
          </Link>
        </div>
      </div>
    );
  }

  // Prevent hydration mismatch
  if (!activeNote) return null;

  // Extract common properties
  const title = isSample ? initialNote.title : userNote?.title;
  const excerpt = isSample ? initialNote.excerpt : "";
  const readingTimeMin = isSample ? initialNote.readingTimeMin : userNote?.wordCount ? Math.max(1, Math.ceil(userNote.wordCount / 200)) : 1;
  const publishedAt = isSample ? initialNote.publishedAt : userNote?.createdAt;
  const tags = isSample ? initialNote.tags : userNote?.tags || [];
  const isFeatured = isSample ? initialNote.featured : false;
  const authorName = (initialNote as any)?.authorName || "BioArtLab Author";
  
  // Content priority: 1) DB content (initialNote.content), 2) static NOTE_CONTENT, 3) user store content
  // DB returns content as JSONB object — NoteEditor expects a JSON string, so stringify if needed
  const rawContent = isSample
    ? ((initialNote as any).content || NOTE_CONTENT[initialNote.slug]?.content)
    : userNote?.content;

  const contentJSON = rawContent
    ? (typeof rawContent === "string" ? rawContent : JSON.stringify(rawContent))
    : undefined;

  const cat = CATEGORIES.find((c) => c.slug === category);
  const colors = TAG_COLORS[category] ?? {
    bg: "var(--green-100)",
    text: "var(--green-900)",
    border: "var(--green-200)",
  };

  const relatedNotes = isMounted ? store.notes.filter(
    (n) => n.category === category && n.id !== slug && n.slug !== slug
  ).slice(0, 3) : [];
  const otherNotes = isMounted ? store.notes.filter(
    (n) => n.category !== category
  ).slice(0, 3) : [];

  return (
    <div className="print:pt-0" style={{ background: "var(--bg-base)", minHeight: "100vh", paddingTop: "64px" }}>
      {/* ── Breadcrumb ── */}
      <div
        className="border-b print:hidden"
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
            <span style={{ color: TAG_COLORS[category]?.text || "var(--green-400)" }}>{cat?.label || 'General'}</span>
            <span>/</span>
            <span
              className="truncate max-w-[200px] md:max-w-none"
              style={{ color: "var(--text-primary)" }}
            >
              {title}
            </span>
          </nav>
        </div>
      </div>

      <div className="container-base py-10 md:py-16">
        <div className="flex flex-col lg:flex-row gap-12 lg:gap-16 items-start">

          {/* ── Main Content ── */}
          <main className="flex-1 min-w-0 w-full max-w-4xl print:max-w-none print:w-full">
            {/* Back link */}
            <Link
              href="/notes"
              className="inline-flex items-center gap-2 text-sm font-medium mb-8 group transition-colors print:hidden"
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
                  <span>{cat?.emoji || '📓'}</span>
                  {cat?.label || 'General'}
                  {isFeatured && (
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
                {title}
              </motion.h1>

              {/* Meta row */}
              <motion.div
                variants={fadeUp}
                className="flex flex-wrap items-center gap-x-5 gap-y-2 pb-5 border-b"
                style={{ borderColor: "var(--border-subtle)" }}
              >
                <div
                  className="flex items-center gap-1.5 text-sm font-semibold"
                  style={{ color: "var(--green-700)" }}
                >
                  <BookOpen size={14} />
                  <span>By {authorName}</span>
                </div>
                <div
                  className="flex items-center gap-1.5 text-sm"
                  style={{ color: "var(--text-muted)" }}
                >
                  <Clock size={14} />
                  <span>{readingTimeMin} min read</span>
                </div>
                <div
                  className="flex items-center gap-1.5 text-sm"
                  style={{ color: "var(--text-muted)" }}
                >
                  <Calendar size={14} />
                  <span>{publishedAt ? formatDate(publishedAt) : "Recently"}</span>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {tags.map((tag) => (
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
              {excerpt && (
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
                  {excerpt}
                </motion.p>
              )}
            </motion.header>

            {/* Article body */}
            {contentJSON ? (
              <motion.article
                variants={stagger}
                initial="hidden"
                animate="show"
                className="note-reader-content"
              >
                <NoteEditor editable={false} content={contentJSON} />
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
                className="mt-14 pt-10 border-t lg:hidden print:hidden"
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
          <aside className="hidden lg:block w-[280px] flex-shrink-0 sticky top-[80px] print:hidden">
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
