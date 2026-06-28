"use client";

import { motion } from "framer-motion";
import Link from "next/link";
import {
  PenTool,
  BookOpen,
  LayoutTemplate,
  ArrowUpRight,
  Sparkles,
  Search,
} from "lucide-react";
import { Testimonials } from "./Testimonials";

const containerVariants = {
  hidden: {},
  show: { transition: { staggerChildren: 0.13 } },
};

const cardVariants = {
  hidden: { opacity: 0, y: 32, scale: 0.97 },
  show: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: { duration: 0.58 },
  },
};

const FEATURES = [
  {
    id: "studio",
    icon: PenTool,
    accent: "var(--green-800)",
    accentBg: "var(--green-100)",
    overline: "Figure Studio",
    title: "Create publication-ready scientific figures",
    description:
      "Drag, drop, and annotate with biology-specific templates. Export as SVG or high-res PNG ready for Nature, Cell, or your next thesis.",
    cta: { label: "Open Studio", href: "/studio" },
    badge: null,
    tall: true,
    extras: [
      { icon: Sparkles, text: "AI-assisted layout suggestions" },
      { icon: LayoutTemplate, text: "50+ scientific templates" },
    ],
  },
  {
    id: "notes",
    icon: BookOpen,
    accent: "#B5838D",
    accentBg: "var(--rose-50)",
    overline: "Smart Notes",
    title: "Curated biology notes, beautifully structured",
    description:
      "12 disciplines, hundreds of topics — written for researchers and students who need depth and clarity, not filler.",
    cta: { label: "Browse Notes", href: "/notes" },
    badge: null,
    tall: false,
    extras: [{ icon: Search, text: "Full-text search across all notes" }],
  },
  {
    id: "canvas",
    icon: LayoutTemplate,
    accent: "#E9C46A",
    accentBg: "var(--amber-100)",
    overline: "Canvas Mode",
    title: "Infinite whiteboard for your research ideas",
    description:
      "Connect notes, figures, and references on a living canvas. Think in systems, not documents.",
    cta: { label: "Coming Soon", href: "#" },
    badge: "Coming Soon",
    tall: false,
    extras: [],
  },
];

export function FeaturesBento() {
  return (
    <section
      className="border-b"
      style={{
        background: "var(--bg-base)",
        borderColor: "var(--border-subtle)",
        paddingBlock: "var(--space-20)",
      }}
    >
      <div className="container-base">
        {/* Header */}
        <motion.div
          className="mb-14 max-w-2xl"
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-60px" }}
          transition={{ duration: 0.55, ease: "easeOut" }}
        >
          <p
            className="text-label mb-3"
            style={{ color: "var(--green-800)" }}
          >
            What You Can Build
          </p>
          <h2 className="text-section mb-4">
            Three powerful tools,
            <br />
            one coherent workspace
          </h2>
          <p className="text-body max-w-md">
            BioArtLab brings figures, notes, and ideation into a single
            environment built specifically for life science.
          </p>
        </motion.div>

        {/* Bento grid */}
        <motion.div
          className="grid grid-cols-1 md:grid-cols-2 gap-5"
          variants={containerVariants}
          initial="hidden"
          whileInView="show"
          viewport={{ once: true, margin: "-60px" }}
        >
          {/* Card 1 — tall left */}
          <motion.div variants={cardVariants} className="md:row-span-2">
            <FeatureCard feature={FEATURES[0]} />
          </motion.div>

          {/* Card 2 — top right */}
          <motion.div variants={cardVariants}>
            <FeatureCard feature={FEATURES[1]} />
          </motion.div>

          {/* Card 3 — bottom right */}
          <motion.div variants={cardVariants}>
            <FeatureCard feature={FEATURES[2]} />
          </motion.div>
        </motion.div>
      </div>
    </section>
  );
}

function FeatureCard({
  feature,
}: {
  feature: (typeof FEATURES)[number];
}) {
  const Icon = feature.icon;

  return (
    <div
      className="group relative flex flex-col h-full p-8 rounded-2xl border overflow-hidden"
      style={{
        background: "var(--bg-surface)",
        borderColor: "var(--border-subtle)",
        minHeight: feature.tall ? "360px" : "220px",
        transition: "box-shadow 0.25s ease, border-color 0.25s ease, transform 0.25s ease",
      }}
      onMouseEnter={(e) => {
        (e.currentTarget as HTMLDivElement).style.boxShadow = "var(--shadow-lg)";
        (e.currentTarget as HTMLDivElement).style.borderColor = feature.accent;
        (e.currentTarget as HTMLDivElement).style.transform = "translateY(-3px)";
      }}
      onMouseLeave={(e) => {
        (e.currentTarget as HTMLDivElement).style.boxShadow = "";
        (e.currentTarget as HTMLDivElement).style.borderColor = "var(--border-subtle)";
        (e.currentTarget as HTMLDivElement).style.transform = "";
      }}
    >
      {/* Badge */}
      {feature.badge && (
        <span
          className="absolute top-5 right-5 text-xs font-bold px-3 py-1 rounded-full"
          style={{
            background: feature.accentBg,
            color: feature.accent,
          }}
        >
          {feature.badge}
        </span>
      )}

      {/* Icon */}
      <div
        className="w-12 h-12 rounded-xl flex items-center justify-center mb-5"
        style={{ background: feature.accentBg }}
      >
        <Icon size={22} style={{ color: feature.accent }} />
      </div>

      {/* Text */}
      <p
        className="text-label mb-2"
        style={{ color: feature.accent }}
      >
        {feature.overline}
      </p>
      <h3
        className="font-heading font-bold mb-3 leading-snug"
        style={{
          fontSize: "1.15rem",
          color: "var(--text-primary)",
        }}
      >
        {feature.title}
      </h3>
      <p
        className="text-body mb-6 flex-1"
        style={{ fontSize: "0.9375rem" }}
      >
        {feature.description}
      </p>

      {/* Extras */}
      {feature.extras.length > 0 && (
        <ul className="flex flex-col gap-2.5 mb-6">
          {feature.extras.map(({ icon: ExIcon, text }) => (
            <li
              key={text}
              className="flex items-center gap-2.5 text-sm"
              style={{ color: "var(--text-secondary)" }}
            >
              <span
                className="w-6 h-6 rounded-md flex items-center justify-center flex-shrink-0"
                style={{ background: feature.accentBg }}
              >
                <ExIcon size={13} style={{ color: feature.accent }} />
              </span>
              {text}
            </li>
          ))}
        </ul>
      )}
      <Testimonials />
      {/* CTA link */}
      <Link
        href={feature.cta.href}
        className="inline-flex items-center gap-1.5 text-sm font-semibold transition-colors mt-auto"
        style={{
          color: feature.badge ? "var(--text-muted)" : feature.accent,
          pointerEvents: feature.badge ? "none" : undefined,
        }}
        aria-disabled={!!feature.badge}
      >
        {feature.cta.label}
        <ArrowUpRight size={15} />
      </Link>
    </div>
  );
}
