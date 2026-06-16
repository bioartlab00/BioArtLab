"use client";

import { useState } from "react";
import Link from "next/link";
import { motion, type Variants } from "framer-motion";
import {
  PenTool,
  BookOpen,
  Folder,
  Clock,
  TrendingUp,
  Sparkles,
  ChevronRight,
  ArrowUpRight,
  Plus,
  Microscope,
  Dna,
  FlaskConical,
  Star,
  Zap,
  Activity,
  FileText,
  Eye,
} from "lucide-react";

interface DashboardClientProps {
  user: {
    id: string;
    email?: string;
    user_metadata?: {
      full_name?: string;
      avatar_url?: string;
      name?: string;
    };
  };
}

// Placeholder project data — will be wired to Supabase later
const RECENT_PROJECTS = [
  {
    id: "1",
    title: "Cell Membrane Transport",
    category: "Cell Biology",
    emoji: "🔬",
    lastEdited: "2 hours ago",
    thumbnail: "#D8F3DC",
    accent: "#52B788",
  },
  {
    id: "2",
    title: "DNA Replication Fork",
    category: "Genetics",
    emoji: "🧬",
    lastEdited: "Yesterday",
    thumbnail: "#EDCED2",
    accent: "#B5838D",
  },
  {
    id: "3",
    title: "Krebs Cycle Diagram",
    category: "Biochemistry",
    emoji: "⚗️",
    lastEdited: "3 days ago",
    thumbnail: "#FEF3C7",
    accent: "#E9C46A",
  },
];

const QUICK_NOTES = [
  { slug: "cell-biology/cell-membrane-structure", title: "Cell Membrane Structure", category: "Cell Biology", emoji: "🔬", readTime: "8 min" },
  { slug: "genetics/dna-replication", title: "DNA Replication", category: "Genetics", emoji: "🧬", readTime: "12 min" },
  { slug: "biochemistry/enzyme-kinetics", title: "Enzyme Kinetics", category: "Biochemistry", emoji: "⚗️", readTime: "10 min" },
  { slug: "cell-biology/mitosis-vs-meiosis", title: "Mitosis vs Meiosis", category: "Cell Biology", emoji: "🔬", readTime: "9 min" },
];

const STATS = [
  { label: "Projects Created", value: "3", icon: Folder, color: "var(--green-800)", bg: "var(--green-100)" },
  { label: "Notes Read", value: "11", icon: BookOpen, color: "#B5838D", bg: "#EDCED2" },
  { label: "Canvas Sessions", value: "7", icon: PenTool, color: "#E9C46A", bg: "#FEF3C7" },
  { label: "Days Active", value: "12", icon: Activity, color: "var(--green-600)", bg: "var(--green-50)" },
];

const fadeUp = {
  initial: { opacity: 0, y: 18 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.45, ease: "easeOut" as const },
};

const stagger: Variants = {
  animate: { transition: { staggerChildren: 0.07 } },
};

const child: Variants = {
  initial: { opacity: 0, y: 16 },
  animate: { opacity: 1, y: 0, transition: { duration: 0.4, ease: "easeOut" } },
};

export function DashboardClient({ user }: DashboardClientProps) {
  const [activeTab, setActiveTab] = useState<"projects" | "notes">("projects");

  const displayName =
    user.user_metadata?.full_name ||
    user.user_metadata?.name ||
    user.email?.split("@")[0] ||
    "Scientist";

  const firstName = displayName.split(" ")[0];

  const getGreeting = () => {
    const h = new Date().getHours();
    if (h < 12) return "Good morning";
    if (h < 17) return "Good afternoon";
    return "Good evening";
  };

  return (
    <div
      className="min-h-screen pt-[72px]"
      style={{ background: "var(--bg-base)" }}
    >
      {/* ── HERO HEADER ─────────────────────────────────────────── */}
      <div
        className="relative overflow-hidden border-b"
        style={{ background: "var(--bg-surface)", borderColor: "var(--border-subtle)" }}
      >
        {/* Subtle radial glow top-right */}
        <div
          className="pointer-events-none absolute top-0 right-0 w-[480px] h-[280px] opacity-30"
          style={{
            background:
              "radial-gradient(ellipse at top right, var(--green-200), transparent 65%)",
          }}
        />
        <div className="container-base py-10 md:py-14 relative z-10">
          <motion.div
            initial="initial"
            animate="animate"
            variants={stagger}
            className="flex flex-col md:flex-row md:items-center md:justify-between gap-6"
          >
            <motion.div variants={fadeUp}>
              <p
                className="text-xs font-bold uppercase tracking-widest mb-2"
                style={{ color: "var(--green-600)" }}
              >
                {getGreeting()} ✦
              </p>
              <h1
                className="font-heading font-extrabold text-3xl md:text-4xl tracking-tight mb-1"
                style={{ color: "var(--text-primary)" }}
              >
                Welcome back, {firstName}
              </h1>
              <p className="text-sm" style={{ color: "var(--text-secondary)" }}>
                {user.email} · Your scientific workspace is ready.
              </p>
            </motion.div>

            <motion.div variants={fadeUp} className="flex items-center gap-3">
              <Link
                href="/notes"
                className="btn btn-secondary btn-sm flex items-center gap-2"
              >
                <BookOpen size={15} />
                Browse Notes
              </Link>
              <Link
                href="/studio"
                className="btn btn-primary flex items-center gap-2 shadow-md"
                style={{
                  background: "var(--green-800)",
                  boxShadow: "0 4px 16px rgba(45,106,79,0.30)",
                }}
              >
                <PenTool size={15} />
                Open Studio
              </Link>
            </motion.div>
          </motion.div>
        </div>
      </div>

      <div className="container-base py-8 md:py-12">

        {/* ── STATS ROW ───────────────────────────────────────────── */}
        <motion.div
          initial="initial"
          animate="animate"
          variants={stagger}
          className="grid grid-cols-2 md:grid-cols-4 gap-3 md:gap-4 mb-10"
        >
          {STATS.map((stat) => (
            <motion.div
              key={stat.label}
              variants={child}
              className="card p-4 md:p-5 flex items-center gap-4"
            >
              <div
                className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0"
                style={{ background: stat.bg }}
              >
                <stat.icon size={18} style={{ color: stat.color }} />
              </div>
              <div>
                <p
                  className="text-2xl font-extrabold leading-none mb-0.5"
                  style={{ color: "var(--text-primary)" }}
                >
                  {stat.value}
                </p>
                <p className="text-muted">{stat.label}</p>
              </div>
            </motion.div>
          ))}
        </motion.div>

        {/* ── MAIN GRID ────────────────────────────────────────────── */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 md:gap-8">

          {/* LEFT: Projects + Notes (2/3 width) */}
          <div className="lg:col-span-2 flex flex-col gap-6">

            {/* Tab Switcher */}
            <div className="flex items-center gap-1 p-1 rounded-xl self-start" style={{ background: "var(--bg-sunken)" }}>
              {(["projects", "notes"] as const).map((tab) => (
                <button
                  key={tab}
                  onClick={() => setActiveTab(tab)}
                  className="px-4 py-2 rounded-lg text-sm font-semibold capitalize transition-all duration-200"
                  style={{
                    background: activeTab === tab ? "var(--bg-surface)" : "transparent",
                    color: activeTab === tab ? "var(--text-primary)" : "var(--text-muted)",
                    boxShadow: activeTab === tab ? "var(--shadow-xs)" : "none",
                  }}
                >
                  {tab === "projects" ? "My Projects" : "Saved Notes"}
                </button>
              ))}
            </div>

            {/* Projects Panel */}
            {activeTab === "projects" && (
              <motion.div
                key="projects"
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3 }}
                className="flex flex-col gap-4"
              >
                {/* New Project CTA */}
                <Link
                  href="/studio"
                  className="card p-5 border-dashed flex items-center gap-4 group hover:border-[var(--green-400)] hover:bg-[var(--green-50)] transition-all duration-200 cursor-pointer"
                  style={{ borderStyle: "dashed", borderColor: "var(--border-muted)" }}
                >
                  <div
                    className="w-12 h-12 rounded-xl flex items-center justify-center flex-shrink-0 group-hover:scale-110 transition-transform duration-200"
                    style={{ background: "var(--green-100)" }}
                  >
                    <Plus size={22} style={{ color: "var(--green-800)" }} />
                  </div>
                  <div>
                    <p className="font-bold text-sm" style={{ color: "var(--text-primary)" }}>
                      Start a New Project
                    </p>
                    <p className="text-muted">
                      Create a diagram, pathway, or scientific figure
                    </p>
                  </div>
                  <ChevronRight
                    size={18}
                    className="ml-auto opacity-0 group-hover:opacity-100 transition-opacity"
                    style={{ color: "var(--green-600)" }}
                  />
                </Link>

                {/* Recent Projects */}
                <div>
                  <div className="flex items-center justify-between mb-3">
                    <p className="text-xs font-bold uppercase tracking-widest" style={{ color: "var(--text-muted)" }}>
                      Recent Projects
                    </p>
                    <button className="text-xs font-semibold flex items-center gap-1" style={{ color: "var(--green-600)" }}>
                      View all <ArrowUpRight size={12} />
                    </button>
                  </div>
                  <div className="flex flex-col gap-3">
                    {RECENT_PROJECTS.map((proj, i) => (
                      <motion.div
                        key={proj.id}
                        initial={{ opacity: 0, x: -10 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: i * 0.06 }}
                      >
                        <Link
                          href="/studio"
                          className="card card-hover p-4 flex items-center gap-4 group"
                        >
                          {/* Color swatch thumbnail */}
                          <div
                            className="w-12 h-12 rounded-xl flex items-center justify-center text-xl flex-shrink-0"
                            style={{ background: proj.thumbnail, border: `2px solid ${proj.accent}33` }}
                          >
                            {proj.emoji}
                          </div>
                          <div className="flex-1 min-w-0">
                            <p
                              className="font-semibold text-sm truncate mb-0.5"
                              style={{ color: "var(--text-primary)" }}
                            >
                              {proj.title}
                            </p>
                            <div className="flex items-center gap-2">
                              <span className="badge badge-neutral text-[10px]">{proj.category}</span>
                              <span className="text-muted flex items-center gap-1">
                                <Clock size={10} /> {proj.lastEdited}
                              </span>
                            </div>
                          </div>
                          <ChevronRight
                            size={16}
                            className="opacity-0 group-hover:opacity-100 transition-opacity flex-shrink-0"
                            style={{ color: "var(--text-muted)" }}
                          />
                        </Link>
                      </motion.div>
                    ))}
                  </div>
                </div>
              </motion.div>
            )}

            {/* Notes Panel */}
            {activeTab === "notes" && (
              <motion.div
                key="notes"
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3 }}
                className="flex flex-col gap-3"
              >
                <p className="text-xs font-bold uppercase tracking-widest mb-1" style={{ color: "var(--text-muted)" }}>
                  Continue Reading
                </p>
                {QUICK_NOTES.map((note, i) => (
                  <motion.div
                    key={note.slug}
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: i * 0.06 }}
                  >
                    <Link
                      href={`/notes/${note.slug}`}
                      className="card card-hover p-4 flex items-center gap-4 group"
                    >
                      <div
                        className="w-10 h-10 rounded-xl flex items-center justify-center text-lg flex-shrink-0"
                        style={{ background: "var(--bg-sunken)" }}
                      >
                        {note.emoji}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p
                          className="font-semibold text-sm truncate mb-0.5"
                          style={{ color: "var(--text-primary)" }}
                        >
                          {note.title}
                        </p>
                        <div className="flex items-center gap-2">
                          <span className="badge badge-neutral text-[10px]">{note.category}</span>
                          <span className="text-muted flex items-center gap-1">
                            <Eye size={10} /> {note.readTime} read
                          </span>
                        </div>
                      </div>
                      <ChevronRight
                        size={16}
                        className="opacity-0 group-hover:opacity-100 transition-opacity flex-shrink-0"
                        style={{ color: "var(--text-muted)" }}
                      />
                    </Link>
                  </motion.div>
                ))}
                <Link
                  href="/notes"
                  className="mt-2 flex items-center justify-center gap-2 p-3 rounded-xl border text-sm font-semibold transition-colors hover:bg-[var(--green-50)] hover:border-[var(--green-400)]"
                  style={{ borderColor: "var(--border-subtle)", color: "var(--green-800)" }}
                >
                  Browse all 11 disciplines <ArrowUpRight size={14} />
                </Link>
              </motion.div>
            )}
          </div>

          {/* RIGHT SIDEBAR (1/3 width) */}
          <div className="flex flex-col gap-5">

            {/* Quick Actions */}
            <motion.div
              {...fadeUp}
              className="card p-5"
            >
              <p className="text-xs font-bold uppercase tracking-widest mb-4" style={{ color: "var(--text-muted)" }}>
                Quick Actions
              </p>
              <div className="flex flex-col gap-2">
                {[
                  { href: "/studio", label: "Open Studio", icon: PenTool, color: "var(--green-800)", bg: "var(--green-100)" },
                  { href: "/notes", label: "Biology Notes", icon: BookOpen, color: "#B5838D", bg: "#EDCED2" },
                  { href: "/features", label: "Explore Features", icon: Sparkles, color: "#E9C46A", bg: "#FEF3C7" },
                ].map((action) => (
                  <Link
                    key={action.href}
                    href={action.href}
                    className="flex items-center gap-3 p-3 rounded-xl transition-all duration-150 hover:bg-[var(--bg-sunken)] group"
                  >
                    <div
                      className="w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0"
                      style={{ background: action.bg }}
                    >
                      <action.icon size={15} style={{ color: action.color }} />
                    </div>
                    <span className="text-sm font-medium" style={{ color: "var(--text-primary)" }}>
                      {action.label}
                    </span>
                    <ChevronRight
                      size={14}
                      className="ml-auto opacity-0 group-hover:opacity-60 transition-opacity"
                      style={{ color: "var(--text-muted)" }}
                    />
                  </Link>
                ))}
              </div>
            </motion.div>

            {/* Learning Progress */}
            <motion.div
              {...fadeUp}
              className="card p-5"
            >
              <div className="flex items-center justify-between mb-4">
                <p className="text-xs font-bold uppercase tracking-widest" style={{ color: "var(--text-muted)" }}>
                  Biology Progress
                </p>
                <TrendingUp size={14} style={{ color: "var(--green-600)" }} />
              </div>
              <div className="flex flex-col gap-3">
                {[
                  { label: "Cell Biology", pct: 72, color: "var(--green-400)" },
                  { label: "Genetics", pct: 45, color: "#B5838D" },
                  { label: "Biochemistry", pct: 28, color: "#E9C46A" },
                  { label: "Microbiology", pct: 15, color: "var(--green-200)" },
                ].map((item) => (
                  <div key={item.label}>
                    <div className="flex justify-between items-center mb-1">
                      <span className="text-xs font-medium" style={{ color: "var(--text-secondary)" }}>
                        {item.label}
                      </span>
                      <span className="text-xs font-bold" style={{ color: item.color }}>
                        {item.pct}%
                      </span>
                    </div>
                    <div className="h-1.5 rounded-full overflow-hidden" style={{ background: "var(--bg-sunken)" }}>
                      <motion.div
                        initial={{ width: 0 }}
                        animate={{ width: `${item.pct}%` }}
                        transition={{ duration: 0.8, delay: 0.3, ease: [0.4, 0, 0.2, 1] }}
                        className="h-full rounded-full"
                        style={{ background: item.color }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </motion.div>

            {/* Studio CTA Card */}
            <motion.div
              {...fadeUp}
              className="card p-5 relative overflow-hidden"
              style={{ background: "var(--green-900)", borderColor: "transparent" }}
            >
              {/* decorative */}
              <div
                className="absolute top-0 right-0 w-28 h-28 opacity-10 pointer-events-none"
                style={{
                  background: "radial-gradient(circle, #95D5B2, transparent 70%)",
                }}
              />
              <div className="flex items-center gap-2 mb-3">
                <Zap size={16} className="text-[#95D5B2]" />
                <span className="text-[10px] font-bold uppercase tracking-widest text-[#95D5B2]">
                  Studio
                </span>
              </div>
              <p className="font-heading font-bold text-base text-white mb-1 leading-snug">
                Build a biology figure today
              </p>
              <p className="text-xs mb-4" style={{ color: "#95D5B2" }}>
                500+ pre-made biological assets at your fingertips.
              </p>
              <Link
                href="/studio"
                className="flex items-center justify-center gap-2 py-2.5 rounded-xl text-sm font-bold text-[var(--green-900)] transition-all hover:opacity-90"
                style={{ background: "#95D5B2" }}
              >
                Open Studio <ArrowUpRight size={14} />
              </Link>
            </motion.div>

            {/* Recent Disciplines */}
            <motion.div
              {...fadeUp}
              className="card p-5"
            >
              <p className="text-xs font-bold uppercase tracking-widest mb-4" style={{ color: "var(--text-muted)" }}>
                Disciplines
              </p>
              <div className="flex flex-wrap gap-2">
                {[
                  { emoji: "🔬", label: "Cell Biology", slug: "cell-biology" },
                  { emoji: "🧬", label: "Genetics", slug: "genetics" },
                  { emoji: "⚗️", label: "Biochem", slug: "biochemistry" },
                  { emoji: "🦠", label: "Micro", slug: "microbiology" },
                  { emoji: "🌿", label: "Botany", slug: "botany" },
                  { emoji: "🫀", label: "Physiology", slug: "physiology" },
                ].map((d) => (
                  <Link
                    key={d.slug}
                    href={`/notes/${d.slug}`}
                    className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium border transition-all hover:border-[var(--green-400)] hover:bg-[var(--green-50)]"
                    style={{ borderColor: "var(--border-subtle)", color: "var(--text-secondary)", background: "var(--bg-sunken)" }}
                  >
                    <span>{d.emoji}</span>
                    {d.label}
                  </Link>
                ))}
              </div>
            </motion.div>

          </div>
        </div>

        {/* ── FOOTER ROW ───────────────────────────────────────────── */}
        <div className="mt-10 pt-8 border-t flex items-center justify-between" style={{ borderColor: "var(--border-subtle)" }}>
          <p className="text-muted">
            BioArtLab Dashboard · Phase 1 MVP
          </p>
          <div className="flex items-center gap-1">
            <Star size={12} style={{ color: "var(--green-400)" }} />
            <span className="text-muted text-xs">Beta</span>
          </div>
        </div>
      </div>
    </div>
  );
}
