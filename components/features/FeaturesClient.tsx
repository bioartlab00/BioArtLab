"use client";

import { useRef } from "react";
import Image from "next/image";
import Link from "next/link";
import { motion, useInView, useScroll, useTransform } from "framer-motion";
import {
  Zap, BookOpen, Download, Layers, Search, Sparkles,
  ArrowRight, MousePointer2, Grid3x3, FileImage,
  ChevronDown
} from "lucide-react";

// ─── Animation Variants ──────────────────────────────────────────────────────

const fadeUp = {
  hidden: { opacity: 0, y: 40 },
  show: { opacity: 1, y: 0, transition: { duration: 0.65, ease: "easeOut" as const } },
};

const fadeIn = {
  hidden: { opacity: 0 },
  show: { opacity: 1, transition: { duration: 0.6, ease: "easeOut" as const } },
};

const stagger = {
  hidden: {},
  show: { transition: { staggerChildren: 0.1 } },
};

// ─── Section Wrapper with InView trigger ─────────────────────────────────────

function InViewSection({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, margin: "-80px" });
  return (
    <motion.div
      ref={ref}
      variants={stagger}
      initial="hidden"
      animate={inView ? "show" : "hidden"}
      className={className}
    >
      {children}
    </motion.div>
  );
}

// ─── Feature Pill ─────────────────────────────────────────────────────────────

function FeaturePill({ icon: Icon, label }: { icon: React.ElementType; label: string }) {
  return (
    <span
      className="inline-flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 rounded-full border"
      style={{ background: "var(--green-100)", borderColor: "var(--green-200)", color: "var(--green-800)" }}
    >
      <Icon size={12} />
      {label}
    </span>
  );
}

// ─── Stat Card ───────────────────────────────────────────────────────────────

function StatCard({ value, label, emoji }: { value: string; label: string; emoji: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, margin: "-40px" });
  return (
    <motion.div
      ref={ref}
      variants={fadeUp}
      className="flex flex-col items-center text-center p-6 rounded-2xl border"
      style={{ background: "var(--bg-panel)", borderColor: "var(--border-subtle)" }}
    >
      <span className="text-3xl mb-3">{emoji}</span>
      <span
        className="font-heading font-extrabold mb-1"
        style={{ fontSize: "2rem", color: "var(--green-800)", letterSpacing: "-0.03em" }}
      >
        {value}
      </span>
      <span style={{ fontSize: "0.875rem", color: "var(--text-muted)" }}>{label}</span>
    </motion.div>
  );
}

// ─── Feature Highlight Card ───────────────────────────────────────────────────

function FeatureCard({
  icon: Icon,
  title,
  description,
  accentColor = "var(--green-800)",
  bgColor = "var(--green-100)",
}: {
  icon: React.ElementType;
  title: string;
  description: string;
  accentColor?: string;
  bgColor?: string;
}) {
  return (
    <motion.div
      variants={fadeUp}
      className="group p-6 rounded-2xl border transition-all duration-300 hover:-translate-y-1"
      style={{ background: "var(--bg-surface)", borderColor: "var(--border-subtle)" }}
      whileHover={{ boxShadow: `0 16px 48px ${accentColor}18` }}
    >
      <div
        className="w-11 h-11 rounded-xl flex items-center justify-center mb-4"
        style={{ background: bgColor }}
      >
        <Icon size={20} style={{ color: accentColor }} />
      </div>
      <h3
        className="font-heading font-bold mb-2"
        style={{ fontSize: "1rem", color: "var(--text-primary)" }}
      >
        {title}
      </h3>
      <p style={{ fontSize: "0.875rem", color: "var(--text-secondary)", lineHeight: 1.6 }}>
        {description}
      </p>
    </motion.div>
  );
}

// ─── Bento Cell ─────────────────────────────────────────────────────────────

function BentoCell({
  children,
  className = "",
  style = {},
}: {
  children: React.ReactNode;
  className?: string;
  style?: React.CSSProperties;
}) {
  return (
    <motion.div
      variants={fadeUp}
      className={`rounded-3xl border overflow-hidden ${className}`}
      style={{ background: "var(--bg-surface)", borderColor: "var(--border-subtle)", ...style }}
    >
      {children}
    </motion.div>
  );
}

// ─── Main Component ───────────────────────────────────────────────────────────

export function FeaturesClient() {
  const heroRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: heroRef, offset: ["start start", "end start"] });
  const heroImageY = useTransform(scrollYProgress, [0, 1], ["0%", "20%"]);
  const heroOpacity = useTransform(scrollYProgress, [0, 0.7], [1, 0]);

  return (
    <div style={{ background: "var(--bg-base)" }}>

      {/* ── HERO ──────────────────────────────────────────────────── */}
      <section
        ref={heroRef}
        className="relative overflow-hidden min-h-[90vh] flex flex-col items-center justify-center pt-24 pb-16"
        style={{ background: "var(--bg-base)" }}
      >
        {/* Animated background art */}
        <motion.div
          className="absolute inset-0 pointer-events-none"
          style={{ opacity: heroOpacity }}
        >
          <motion.div style={{ y: heroImageY }} className="absolute inset-0">
            <Image
              src="/features/hero-bg.png"
              alt=""
              fill
              sizes="100vw"
              className="object-cover opacity-20"
              priority
            />
          </motion.div>
          {/* Green radial glow */}
          <div
            className="absolute inset-0"
            style={{
              background: "radial-gradient(ellipse 70% 60% at 50% 0%, rgba(82,183,136,0.12) 0%, transparent 70%)",
            }}
          />
        </motion.div>

        {/* Dot grid */}
        <div
          className="absolute inset-0 pointer-events-none opacity-30"
          style={{
            backgroundImage: "radial-gradient(var(--green-200) 1px, transparent 1px)",
            backgroundSize: "28px 28px",
            maskImage: "radial-gradient(ellipse 80% 80% at 50% 50%, black 20%, transparent 100%)",
          }}
        />

        <div className="container-base relative z-10 text-center max-w-4xl mx-auto">
          <InViewSection>


            <motion.h1
              variants={fadeUp}
              className="font-heading font-extrabold mb-6"
              style={{
                fontSize: "clamp(2.5rem, 6vw, 4.5rem)",
                letterSpacing: "-0.04em",
                lineHeight: 1.05,
                color: "var(--text-primary)",
              }}
            >
              Built for Biology.
              <br />
              <span
                style={{
                  background: "linear-gradient(135deg, var(--green-800) 0%, var(--green-400) 100%)",
                  WebkitBackgroundClip: "text",
                  WebkitTextFillColor: "transparent",
                }}
              >
                Built for You.
              </span>
            </motion.h1>

            <motion.p
              variants={fadeUp}
              className="text-body max-w-2xl mx-auto mb-10"
              style={{ fontSize: "1.125rem", color: "var(--text-secondary)", lineHeight: 1.7 }}
            >
              From an infinite scientific canvas to exam-ready notes across 12 disciplines —
              BioArtLab is the complete workspace for every biology researcher and student.
              Completely free during beta.
            </motion.p>

            <motion.div variants={fadeUp} className="flex flex-wrap items-center justify-center gap-4">
              <Link
                href="/studio"
                className="inline-flex items-center gap-2 px-7 py-3.5 rounded-full font-semibold transition-all hover:scale-105 hover:shadow-lg"
                style={{ background: "var(--green-800)", color: "#ffffff", boxShadow: "0 4px 20px rgba(45,106,79,0.3)" }}
              >
                <Zap size={16} />
                Open Studio Free
              </Link>
              <Link
                href="/notes"
                className="inline-flex items-center gap-2 px-7 py-3.5 rounded-full font-semibold border transition-all hover:scale-105"
                style={{
                  borderColor: "var(--border-muted)",
                  color: "var(--text-primary)",
                  background: "var(--bg-surface)",
                }}
              >
                <BookOpen size={16} />
                Explore Notes
              </Link>
            </motion.div>
          </InViewSection>

          {/* Scroll cue */}
          <motion.div
            className="mt-16 flex flex-col items-center gap-2 opacity-40"
            animate={{ y: [0, 8, 0] }}
            transition={{ repeat: Infinity, duration: 2, ease: "easeInOut" }}
          >
            <ChevronDown size={20} style={{ color: "var(--text-muted)" }} />
          </motion.div>
        </div>
      </section>

      {/* ── STATS STRIP ─────────────────────────────────────────── */}
      <section
        className="border-y"
        style={{ borderColor: "var(--border-subtle)", paddingBlock: "var(--space-12)", background: "var(--bg-surface)" }}
      >
        <div className="container-base">
          <InViewSection className="grid grid-cols-2 md:grid-cols-4 gap-6">
            <StatCard value="500+" label="Scientific figures in library" emoji="🔬" />
            <StatCard value="11" label="Biology disciplines" emoji="🧬" />
            <StatCard value="200+" label="Curated study notes" emoji="📚" />
            <StatCard value="100%" label="Free during Beta" emoji="🎉" />
          </InViewSection>
        </div>
      </section>

      {/* ── FEATURE 1: INFINITE CANVAS — Bento Layout ────────────── */}
      <section style={{ paddingBlock: "var(--space-24)", background: "var(--bg-base)" }}>
        <div className="container-base max-w-6xl mx-auto">
          <InViewSection>
            <motion.div variants={fadeUp} className="text-center mb-16">
              <FeaturePill icon={MousePointer2} label="Figure Studio" />
              <h2
                className="font-heading font-extrabold mt-4 mb-4"
                style={{ fontSize: "clamp(1.75rem, 3.5vw, 2.75rem)", letterSpacing: "-0.03em", color: "var(--text-primary)" }}
              >
                An infinite canvas for science.
              </h2>
              <p
                className="max-w-xl mx-auto"
                style={{ color: "var(--text-secondary)", fontSize: "1rem", lineHeight: 1.7 }}
              >
                Pan and zoom freely. Drag, drop, connect, annotate. Every biological structure
                you need — beautifully drawn, waiting in your sidebar.
              </p>
            </motion.div>

            {/* Bento grid */}
            <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
              {/* Main large cell */}
              <BentoCell className="md:col-span-3 min-h-[320px] relative group">
                <div className="absolute inset-0">
                  <Image
                    src="/features/canvas-hero.png"
                    alt="BioArtLab infinite canvas with biology diagrams"
                    fill
                    sizes="(max-width: 768px) 100vw, 700px"
                    className="object-contain object-top transition-transform  duration-700 group-hover:scale-105"
                  />
                </div>
                <div
                  className="absolute bottom-0 left-0 right-0 p-6"
                  style={{
                    background: "linear-gradient(to top, rgba(10,13,11,0.85) 0%, transparent 100%)",
                  }}
                >
                  <p className="font-heading font-bold text-white" style={{ fontSize: "1.25rem" }}>
                    Infinite Scientific Canvas
                  </p>
                  <p className="text-white/60 text-sm mt-1">
                    Drag, connect, and annotate biological diagrams with precision.
                  </p>
                </div>
              </BentoCell>

              {/* Side cells */}
              <div className="md:col-span-2 flex flex-col gap-4">
                <BentoCell className="flex-1 p-6">
                  <div
                    className="w-12 h-12 rounded-2xl flex items-center justify-center mb-4"
                    style={{ background: "var(--green-100)" }}
                  >
                    <Grid3x3 size={22} style={{ color: "var(--green-800)" }} />
                  </div>
                  <h3 className="font-heading font-bold mb-2" style={{ color: "var(--text-primary)", fontSize: "1rem" }}>
                    Snap-to-Grid Precision
                  </h3>
                  <p style={{ fontSize: "0.875rem", color: "var(--text-secondary)", lineHeight: 1.6 }}>
                    Align elements perfectly every time with intelligent snapping guides and smart auto-layout.
                  </p>
                </BentoCell>
                <BentoCell className="flex-1 p-6">
                  <div
                    className="w-12 h-12 rounded-2xl flex items-center justify-center mb-4"
                    style={{ background: "rgba(181,131,141,0.15)" }}
                  >
                    <Layers size={22} style={{ color: "var(--rose-600)" }} />
                  </div>
                  <h3 className="font-heading font-bold mb-2" style={{ color: "var(--text-primary)", fontSize: "1rem" }}>
                    Layered Figure Design
                  </h3>
                  <p style={{ fontSize: "0.875rem", color: "var(--text-secondary)", lineHeight: 1.6 }}>
                    Build complex multi-layer diagrams with full control over stacking, grouping, and styling.
                  </p>
                </BentoCell>
              </div>
            </div>
          </InViewSection>
        </div>
      </section>

      {/* ── FEATURE 2: BIOLOGY LIBRARY — Mosaic Layout ────────────── */}
      <section
        style={{ paddingBlock: "var(--space-24)", background: "var(--bg-surface)" }}
        className="border-y"
      >
        <div className="container-base max-w-6xl mx-auto">
          <InViewSection>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
              {/* Text side */}
              <div>
                <motion.div variants={fadeUp}>
                  <FeaturePill icon={Grid3x3} label="Asset Library" />
                  <h2
                    className="font-heading font-extrabold mt-4 mb-5"
                    style={{
                      fontSize: "clamp(1.75rem, 3.5vw, 2.75rem)",
                      letterSpacing: "-0.03em",
                      color: "var(--text-primary)",
                    }}
                  >
                    500+ ready-to-use biology figures.
                  </h2>
                  <p
                    style={{ color: "var(--text-secondary)", fontSize: "1rem", lineHeight: 1.7, marginBottom: "2rem" }}
                  >
                    Don&apos;t start from scratch. Our curated library includes meticulously illustrated cells,
                    organelles, molecules, tissues, bacteria, viruses, and more — ready to drag onto your canvas.
                  </p>
                </motion.div>

                <motion.div variants={stagger} className="flex flex-col gap-3">
                  {[
                    { icon: "🦠", title: "Microbiology & Cells", desc: "Animal, plant, bacterial, and archaeal cells with full organelle detail." },
                    { icon: "🧬", title: "Molecular Structures", desc: "DNA helices, proteins, enzymes, and molecular pathway diagrams." },
                    { icon: "🫀", title: "Anatomy & Physiology", desc: "Organ systems, histology sections, and physiological diagrams." },
                    { icon: "🌿", title: "Botany & Ecology", desc: "Plant structures, ecosystem models, and ecological network diagrams." },
                  ].map((item) => (
                    <motion.div
                      key={item.title}
                      variants={fadeUp}
                      className="flex items-start gap-4 p-4 rounded-xl border transition-all hover:-translate-y-0.5"
                      style={{ background: "var(--bg-panel)", borderColor: "var(--border-subtle)" }}
                    >
                      <span className="text-2xl flex-shrink-0">{item.icon}</span>
                      <div>
                        <p className="font-semibold text-sm mb-0.5" style={{ color: "var(--text-primary)" }}>{item.title}</p>
                        <p className="text-xs" style={{ color: "var(--text-muted)" }}>{item.desc}</p>
                      </div>
                    </motion.div>
                  ))}
                </motion.div>
              </div>

              {/* Image mosaic */}
              <motion.div variants={fadeIn} className="relative">
                <div
                  className="absolute -inset-6 rounded-3xl opacity-30"
                  style={{ background: "radial-gradient(ellipse at center, var(--green-200), transparent 70%)" }}
                />
                <div className="relative rounded-3xl overflow-hidden shadow-xl border" style={{ borderColor: "var(--border-subtle)" }}>
                  <Image
                    src="/features/library.png"
                    alt="BioArtLab biology asset library grid"
                    width={640}
                    height={500}
                    className="w-full object-cover"
                  />
                </div>
              </motion.div>
            </div>
          </InViewSection>
        </div>
      </section>

      {/* ── FEATURE 3: BIOLOGY NOTES — Spotlight Card ────────────── */}
      <section style={{ paddingBlock: "var(--space-24)", background: "var(--bg-base)" }}>
        <div className="container-base max-w-6xl mx-auto">
          <InViewSection>
            <motion.div variants={fadeUp} className="text-center mb-16">
              <FeaturePill icon={BookOpen} label="Biology Notes" />
              <h2
                className="font-heading font-extrabold mt-4 mb-4"
                style={{ fontSize: "clamp(1.75rem, 3.5vw, 2.75rem)", letterSpacing: "-0.03em", color: "var(--text-primary)" }}
              >
                Exam-ready notes. Zero filler.
              </h2>
              <p
                className="max-w-xl mx-auto"
                style={{ color: "var(--text-secondary)", fontSize: "1rem", lineHeight: 1.7 }}
              >
                Deeply researched, beautifully typeset biology notes across 12 disciplines.
                Filter by topic, search by keyword, and read with focus.
              </p>
            </motion.div>

            {/* Big visual showcase */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {/* Screenshot */}
              <motion.div
                variants={fadeIn}
                className="md:col-span-2 relative rounded-3xl overflow-hidden shadow-xl border min-h-[360px] group"
                style={{ borderColor: "var(--border-subtle)" }}
              >
                <Image
                  src="/features/notes-hero.png"
                  alt="BioArtLab notes reader"
                  fill
                  sizes="(max-width: 768px) 100vw, 800px"
                  className="object-cover object-top transition-transform duration-700 group-hover:scale-105"
                />
                <div
                  className="absolute inset-0"
                  style={{
                    background: "linear-gradient(to top, rgba(10,13,11,0.6) 0%, transparent 50%)",
                  }}
                />
                <div className="absolute bottom-6 left-6">
                  <span
                    className="text-xs font-bold px-3 py-1 rounded-full text-white mb-2 inline-block"
                    style={{ background: "rgba(82,183,136,0.3)", backdropFilter: "blur(8px)", border: "1px solid rgba(82,183,136,0.4)" }}
                  >
                    ✨ Premium Reading Experience
                  </span>
                  <p className="text-white font-heading font-bold text-xl">
                    DNA Replication: <span style={{ color: "var(--green-200)" }}>Mechanisms & Enzymes</span>
                  </p>
                </div>
              </motion.div>

              {/* Side info cards */}
              <div className="flex flex-col gap-4">
                {[
                  {
                    emoji: "📖",
                    title: "12 disciplines",
                    desc: "Genetics, Ecology, Cell Biology, Anatomy, and 7 more — all covered.",
                    accent: "var(--green-800)",
                    bg: "var(--green-100)",
                  },
                  {
                    emoji: "🔍",
                    title: "Smart Search & Filters",
                    desc: "Find notes by keyword, filter by subcategory tags in one click.",
                    accent: "#6A1D94",
                    bg: "#F5E8FD",
                  },
                  {
                    emoji: "⚡",
                    title: "Always Growing",
                    desc: "New notes added regularly across all disciplines by our team.",
                    accent: "#BF360C",
                    bg: "#FFF3E0",
                  },
                ].map((card) => (
                  <motion.div
                    key={card.title}
                    variants={fadeUp}
                    className="flex-1 p-5 rounded-2xl border"
                    style={{ background: "var(--bg-surface)", borderColor: "var(--border-subtle)" }}
                  >
                    <div
                      className="w-10 h-10 rounded-xl flex items-center justify-center text-xl mb-3"
                      style={{ background: card.bg }}
                    >
                      {card.emoji}
                    </div>
                    <h3 className="font-semibold text-sm mb-1" style={{ color: "var(--text-primary)" }}>{card.title}</h3>
                    <p className="text-xs leading-relaxed" style={{ color: "var(--text-muted)" }}>{card.desc}</p>
                  </motion.div>
                ))}
              </div>
            </div>
          </InViewSection>
        </div>
      </section>

      {/* ── FEATURE 4: EXPORT — Dark Accent Section ──────────────── */}
      <section
        className="relative overflow-hidden"
        style={{ paddingBlock: "var(--space-24)", background: "var(--green-900)" }}
      >
        {/* Subtle radial glow */}
        <div
          className="absolute inset-0 pointer-events-none"
          style={{
            background: "radial-gradient(ellipse 60% 60% at 50% 50%, rgba(82,183,136,0.1) 0%, transparent 70%)",
          }}
        />
        <div className="container-base max-w-6xl mx-auto relative z-10">
          <InViewSection>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
              {/* Image */}
              <motion.div variants={fadeIn} className="relative order-2 lg:order-1">
                <div
                  className="absolute -inset-4 rounded-3xl opacity-20"
                  style={{ background: "radial-gradient(ellipse at center, #52B788, transparent 70%)" }}
                />
                <div className="relative rounded-3xl overflow-hidden shadow-2xl border border-white/10">
                  <Image
                    src="/features/export.png"
                    alt="BioArtLab export scientific figures"
                    width={640}
                    height={500}
                    className="w-full object-cover"
                  />
                </div>
              </motion.div>

              {/* Text */}
              <div className="order-1 lg:order-2">
                <motion.div variants={fadeUp}>
                  <span
                    className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-widest px-4 py-2 rounded-full border mb-6"
                    style={{ background: "rgba(82,183,136,0.15)", borderColor: "rgba(82,183,136,0.3)", color: "#95D5B2" }}
                  >
                    <Download size={12} />
                    Publication Export
                  </span>
                  <h2
                    className="font-heading font-extrabold mb-5"
                    style={{
                      fontSize: "clamp(1.75rem, 3.5vw, 2.75rem)",
                      letterSpacing: "-0.03em",
                      color: "#FAF7F2",
                    }}
                  >
                    Journal-ready in one click.
                  </h2>
                  <p
                    style={{ color: "rgba(250,247,242,0.65)", fontSize: "1rem", lineHeight: 1.7, marginBottom: "2rem" }}
                  >
                    Export your figures in high-resolution PNG, SVG, or PDF formats —
                    perfectly sized for Nature, Cell, or any journal submission.
                    No watermarks. Ever.
                  </p>
                </motion.div>

                <motion.div variants={stagger} className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {[
                    { icon: FileImage, title: "PNG / SVG / PDF", desc: "Multiple export formats for any use case" },
                    { icon: Zap, title: "High Resolution", desc: "300 DPI outputs for print publication" },
                    { icon: Download, title: "No Watermarks", desc: "Your work, completely clean" },
                    { icon: Sparkles, title: "Auto-optimize", desc: "Perfect sizing for each journal format" },
                  ].map((item) => (
                    <motion.div
                      key={item.title}
                      variants={fadeUp}
                      className="flex items-start gap-3 p-4 rounded-xl border"
                      style={{ background: "rgba(255,255,255,0.05)", borderColor: "rgba(255,255,255,0.1)" }}
                    >
                      <item.icon size={16} style={{ color: "#52B788", flexShrink: 0, marginTop: 2 }} />
                      <div>
                        <p className="font-semibold text-sm" style={{ color: "#FAF7F2" }}>{item.title}</p>
                        <p className="text-xs" style={{ color: "rgba(250,247,242,0.5)" }}>{item.desc}</p>
                      </div>
                    </motion.div>
                  ))}
                </motion.div>
              </div>
            </div>
          </InViewSection>
        </div>
      </section>

      {/* ── FEATURE 5: ALL FEATURES GRID ─────────────────────────── */}
      <section style={{ paddingBlock: "var(--space-24)", background: "var(--bg-base)" }}>
        <div className="container-base max-w-6xl mx-auto">
          <InViewSection>
            <motion.div variants={fadeUp} className="text-center mb-16">
              <h2
                className="font-heading font-extrabold mb-4"
                style={{ fontSize: "clamp(1.75rem, 3.5vw, 2.5rem)", letterSpacing: "-0.03em", color: "var(--text-primary)" }}
              >
                And so much more.
              </h2>
              <p style={{ color: "var(--text-secondary)", fontSize: "1rem" }}>
                Every feature you need to create, learn, and publish.
              </p>
            </motion.div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              <FeatureCard
                icon={Search}
                title="Smart Note Search"
                description="Full-text search across curated biology notes. Filter by 12 disciplines, subtopic tags, or keywords in milliseconds."
                accentColor="var(--green-800)"
                bgColor="var(--green-100)"
              />
              <FeatureCard
                icon={Layers}
                title="Multi-Layer Poster & Figure Canvas"
                description="Design publication-ready diagrams and A4/16:9 scientific posters with anchored connectors, layers, and AI background removal."
                accentColor="#6A1D94"
                bgColor="#F5E8FD"
              />
              <FeatureCard
                icon={FileImage}
                title="2,700+ Scientific BioIcons"
                description="Access thousands of curated biology, anatomy, genetics, and lab equipment vectors ready to drag onto your canvas."
                accentColor="#BF360C"
                bgColor="#FFF3E0"
              />
              <FeatureCard
                icon={BookOpen}
                title="Rich Scientific Note Editor"
                description="Write with subscript/superscript chemistry notation, callout blocks, key terms, and live embedded canvas diagrams."
                accentColor="var(--green-800)"
                bgColor="var(--green-100)"
              />
              <FeatureCard
                icon={Grid3x3}
                title="Folders & Personal Collections"
                description="Organize your diagrams and research notes into color-coded, nested folders with quick search and pinning."
                accentColor="#1D5F85"
                bgColor="#E8F4FD"
              />
              <FeatureCard
                icon={Download}
                title="PNG, PDF & PowerPoint (PPTX) Exports"
                description="Export your notes directly to PowerPoint decks or PDFs, and download transparent-background PNGs with zero lock-in."
                accentColor="#880E4F"
                bgColor="#FCE4EC"
              />
            </div>
          </InViewSection>
        </div>
      </section>

      {/* ── CTA SECTION ─────────────────────────────────────────── */}
      <section
        className="relative overflow-hidden"
        style={{
          paddingBlock: "var(--space-24)",
          background: "var(--bg-surface)",
          borderTop: "1px solid var(--border-subtle)",
        }}
      >
        {/* Decorative top element */}
        <div
          className="absolute top-0 left-1/2 -translate-x-1/2 w-px opacity-20 h-20"
          style={{ background: "linear-gradient(to bottom, var(--green-800), transparent)" }}
        />
        <div
          className="absolute top-0 left-1/2 -translate-x-1/2 w-2 h-2 -translate-y-1 rounded-full"
          style={{ background: "var(--green-400)" }}
        />

        <div className="container-base max-w-3xl mx-auto text-center">
          <InViewSection>
            <motion.div variants={fadeUp} className="mb-6 flex justify-center">
              <Image
                src="/Logo/logo-lit.png"
                loading="eager"
                alt="BioArtLab Logo"
                width={120}
                height={40}
                className="h-10 w-auto object-contain show-on-light"
              />
              <Image
                src="/Logo/logo-drk.png"
                alt="BioArtLab Logo"
                width={160}
                height={50}
                className="h-12 w-auto object-contain show-on-dark opacity-80"
              />
            </motion.div>
            <motion.h2
              variants={fadeUp}
              className="font-heading font-extrabold mb-5"
              style={{
                fontSize: "clamp(2rem, 4.5vw, 3.25rem)",
                letterSpacing: "-0.035em",
                color: "var(--text-primary)",
              }}
            >
              Start creating today.
              <br />
              <span style={{ color: "var(--green-800)" }}>It&apos;s completely free.</span>
            </motion.h2>
            <motion.p
              variants={fadeUp}
              style={{ color: "var(--text-secondary)", fontSize: "1.0625rem", lineHeight: 1.7, marginBottom: "2.5rem" }}
            >
              Join thousands of researchers and students who use BioArtLab to
              create, study, and discover biology in a whole new way.
            </motion.p>
            <motion.div variants={fadeUp} className="flex flex-wrap items-center justify-center gap-4">
              <Link
                href="/studio/new"
                className="inline-flex items-center gap-2 px-8 py-4 rounded-full font-semibold transition-all hover:scale-105 hover:shadow-xl"
                style={{ background: "var(--green-800)", color: "#ffffff", boxShadow: "0 6px 24px rgba(45,106,79,0.35)" }}
              >
                Open the Studio
                <ArrowRight size={16} />
              </Link>
              <Link
                href="/notes"
                className="inline-flex items-center gap-2 px-8 py-4 rounded-full font-semibold border transition-all hover:scale-105"
                style={{ borderColor: "var(--border-muted)", color: "var(--text-primary)", background: "var(--bg-panel)" }}
              >
                Browse Notes
                <BookOpen size={16} />
              </Link>
            </motion.div>
          </InViewSection>
        </div>
      </section>
    </div>
  );
}
