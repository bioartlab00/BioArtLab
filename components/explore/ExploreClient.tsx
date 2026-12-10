"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import {
  FileText,
  Presentation,
  Image as ImageIcon,
  PenTool,
  Briefcase,
  Bookmark,
  ArrowRight,
  Sparkles,
} from "lucide-react";

const EXPLORE_CARDS = [
  {
    id: "notes",
    title: "Notes",
    description: "Study notes, summaries, and revision material.",
    meta: "12 disciplines",
    href: "/notes",
    icon: FileText,
    bg: "linear-gradient(135deg, #ECF7F0 0%, #E1F2E7 100%)",
    darkBg: "linear-gradient(135deg, rgba(45,106,79,0.22) 0%, rgba(27,67,50,0.28) 100%)",
    border: "#C8E6D2",
    iconBg: "#FFFFFF",
    iconColor: "#1B4332",
    pillBg: "#FFFFFF",
  },
  {
    id: "ppt",
    title: "PPT & Slides",
    description: "Create study notes and export clean PowerPoint lecture decks.",
    meta: "PPTX Export",
    href: "/notes/create",
    icon: Presentation,
    bg: "linear-gradient(135deg, #FFF1F0 0%, #FFE4E1 100%)",
    darkBg: "linear-gradient(135deg, rgba(224,83,60,0.2) 0%, rgba(190,60,40,0.25) 100%)",
    border: "#F9CFCB",
    iconBg: "#FFFFFF",
    iconColor: "#C83E2B",
    pillBg: "#FFFFFF",
  },
  {
    id: "canvas",
    title: "Canvas",
    description: "Creative biology illustrations and diagram boards.",
    meta: "Figure builder",
    href: "/studio/new",
    icon: PenTool,
    bg: "linear-gradient(135deg, #FFF9EB 0%, #FEF0CC 100%)",
    darkBg: "linear-gradient(135deg, rgba(217,119,6,0.22) 0%, rgba(180,83,9,0.26) 100%)",
    border: "#F6DF9F",
    iconBg: "#FFFFFF",
    iconColor: "#B45309",
    pillBg: "#FFFFFF",
  },
  {
    id: "jobs",
    title: "Jobs",
    description: "Career opportunities, openings, and bioscience roles.",
    meta: "Careers",
    href: "/jobs",
    icon: Briefcase,
    bg: "linear-gradient(135deg, #EEF6FF 0%, #DFEDFF 100%)",
    darkBg: "linear-gradient(135deg, rgba(37,99,235,0.2) 0%, rgba(29,78,216,0.26) 100%)",
    border: "#C5DDFC",
    iconBg: "#FFFFFF",
    iconColor: "#1D4ED8",
    pillBg: "#FFFFFF",
  },
  {
    id: "dashboard",
    title: "Your Dashboard",
    description: "Manage your folders, saved diagrams, and personal research notes.",
    meta: "Dashboard",
    href: "/dashboard",
    icon: Bookmark,
    bg: "linear-gradient(135deg, #F5F0FF 0%, #EAE0FF 100%)",
    darkBg: "linear-gradient(135deg, rgba(124,58,237,0.2) 0%, rgba(109,40,217,0.26) 100%)",
    border: "#DDD0FB",
    iconBg: "#FFFFFF",
    iconColor: "#6D28D9",
    pillBg: "#FFFFFF",
  },
];

const containerVariants = {
  hidden: {},
  show: {
    transition: { staggerChildren: 0.06 },
  },
};

const cardVariants = {
  hidden: { opacity: 0, y: 16 },
  show: { opacity: 1, y: 0, transition: { duration: 0.35, ease: "easeOut" as const } },
};

export function ExploreClient({ isSignedIn }: { isSignedIn: boolean }) {
  return (
    <section className="min-h-screen pt-32 pb-20 px-4 sm:px-6">
      <div className="max-w-5xl mx-auto">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
          <div>
            <div
              className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold mb-3"
              style={{
                background: "var(--green-100)",
                color: "var(--green-800)",
              }}
            >
              <Sparkles size={13} />
              Free to Explore — No Sign-Up Required
            </div>
            <h1
              className="text-3xl md:text-4xl font-bold tracking-tight"
              style={{ color: "var(--text-primary)" }}
            >
              Explore Disciplines &amp; Resources
            </h1>
            <p
              className="text-sm md:text-base mt-2 max-w-2xl"
              style={{ color: "var(--text-secondary)" }}
            >
              Choose where you want to start. Browse study notes, presentation decks,
              or build custom diagrams on the canvas — sign in only when you&apos;re ready
              to download or save.
            </p>
          </div>

          {!isSignedIn && (
            <Link
              href="/login?next=/explore"
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold border transition-colors hover:bg-[var(--bg-sunken)] shrink-0 self-start md:self-auto"
              style={{
                borderColor: "var(--border-subtle)",
                color: "var(--text-primary)",
                background: "var(--bg-surface)",
              }}
            >
              Sign in to save work
              <ArrowRight size={15} />
            </Link>
          )}
        </div>

        {/* 5-Card Symmetrical Grid (3 top + 2 bottom on desktop) */}
        <motion.div
          variants={containerVariants}
          initial="hidden"
          animate="show"
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-5"
        >
          {EXPLORE_CARDS.map((card, idx) => {
            const Icon = card.icon;
            const targetHref =
              card.id === "dashboard" && !isSignedIn
                ? "/login?next=/dashboard"
                : card.href;
            const spanClass =
              idx < 3
                ? "lg:col-span-2"
                : idx === 3
                ? "lg:col-span-3"
                : "sm:col-span-2 lg:col-span-3";

            return (
              <motion.div key={card.id} variants={cardVariants} className={spanClass}>
                <Link
                  href={targetHref}
                  className="group relative flex flex-col justify-between h-full min-h-[200px] p-6 rounded-3xl border transition-all duration-200 hover:-translate-y-1 hover:shadow-xl overflow-hidden"
                  style={{
                    background: card.bg,
                    borderColor: card.border,
                  }}
                >
                  {/* Decorative corner circle */}
                  <div
                    className="pointer-events-none absolute -top-10 -right-10 w-36 h-36 rounded-full opacity-40 transition-transform duration-300 group-hover:scale-110"
                    style={{ background: "rgba(255,255,255,0.6)" }}
                  />

                  <div className="relative z-10">
                    <div
                      className="w-11 h-11 rounded-2xl flex items-center justify-center shadow-sm mb-5 transition-transform duration-200 group-hover:scale-105"
                      style={{
                        background: card.iconBg,
                        color: card.iconColor,
                      }}
                    >
                      <Icon size={21} />
                    </div>

                    <h2 className="text-xl font-bold text-gray-900 mb-1.5 flex items-center justify-between">
                      <span>{card.title}</span>
                      <ArrowRight
                        size={18}
                        className="opacity-0 -translate-x-2 transition-all duration-200 group-hover:opacity-100 group-hover:translate-x-0 text-gray-700"
                      />
                    </h2>

                    <p className="text-sm text-gray-600 leading-relaxed">
                      {card.description}
                    </p>
                  </div>

                  <div className="relative z-10 mt-6 pt-2 flex items-center justify-between">
                    <span
                      className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-semibold text-gray-700 shadow-xs"
                      style={{ background: card.pillBg }}
                    >
                      <Icon size={12} style={{ color: card.iconColor }} />
                      {card.meta}
                    </span>
                  </div>
                </Link>
              </motion.div>
            );
          })}
        </motion.div>
      </div>
    </section>
  );
}
