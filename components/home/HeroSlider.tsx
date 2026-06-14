"use client";

import { motion } from "framer-motion";
import { ArrowRight, Dna, Microscope, Database, Layers } from "lucide-react";
import Image from "next/image";
import Link from "next/link";

const fadeUp = {
  hidden: { opacity: 0, y: 24 },
  show: { opacity: 1, y: 0, transition: { duration: 0.6 } },
};

const stagger = {
  hidden: {},
  show: { transition: { staggerChildren: 0.1, delayChildren: 0.1 } },
};

const cardVariant = {
  hidden: { opacity: 0, scale: 0.95, y: 20 },
  show: { opacity: 1, scale: 1, y: 0, transition: { duration: 0.6 } },
};

export function HeroSlider() {
  return (
    <section
      className="relative overflow-hidden transition-colors duration-500"
      style={{ background: "var(--bg-base)", minHeight: "100vh", display: "flex", alignItems: "center" }}
    >


      {/* Top glow */}
      <div
        className="absolute top-[-200px] right-[-100px] w-[600px] h-[600px] rounded-full pointer-events-none"
        style={{
          background: "radial-gradient(circle, rgba(45,106,79,0.22) 0%, transparent 70%)",
        }}
      />

      <div className="container-base relative z-10 py-24 lg:py-32 flex flex-col lg:flex-row items-center gap-16 lg:gap-20 w-full">

        {/* ── Left: Text ── */}
        <motion.div
          className="flex-1 max-w-xl lg:max-w-lg text-center lg:text-left"
          variants={stagger}
          initial="hidden"
          animate="show"
        >
          {/* Beta pill */}


          {/* Headline — BioRhyme serif, big and punchy */}
          <motion.h1
            variants={fadeUp}
            className="font-heading font-extrabold mb-6"
            style={{
              color: "var(--text-primary)",
              fontSize: "clamp(2rem, 3.8vw, 3.5rem)",
              lineHeight: 1.1,
              letterSpacing: "-0.03em",
            }}
          >
            Scientific figures for every <br className="hidden lg:block" />
            <span
              style={{
                background: "linear-gradient(135deg, #52B788 0%, #40916C 60%, #95D5B2 100%)",
                WebkitBackgroundClip: "text",
                WebkitTextFillColor: "transparent",
              }}
            >
              paper and presentation
            </span>
          </motion.h1>

          {/* Subtitle — Plus Jakarta Sans */}
          <motion.p
            variants={fadeUp}
            className="text-[var(--text-secondary)] text-lg leading-relaxed mb-10 max-w-md mx-auto lg:mx-0 transition-colors duration-500"
            style={{ fontFamily: "var(--font-sans)" }}
          >
            Turn basic concepts into beautiful, publication-ready visuals,
            interactive notes, and custom biological diagrams.
          </motion.p>

          {/* CTAs */}
          <motion.div variants={fadeUp} className="flex flex-col sm:flex-row items-center gap-3 justify-center lg:justify-start">
            <Link
              href="/studio"
              className="group flex items-center gap-2 px-6 py-3.5 rounded-xl font-bold text-white text-sm transition-all duration-200 hover:scale-105 hover:shadow-[0_0_30px_rgba(255,87,34,0.4)]"
              style={{ background: "#FF5722", letterSpacing: "0.03em", color: "#ffffff" }}
            >
              GET STARTED FREE
            </Link>

            <Link
              href="/notes"
              className="group flex items-center gap-2 px-6 py-3.5 rounded-xl font-semibold text-white text-sm border border-[#2D4F3C] hover:border-[#40916C] hover:bg-[#1A2B21] transition-all duration-200"
              style={{ letterSpacing: "0.03em" }}
            >
              EXPLORE WORKFLOWS
              <ArrowRight size={16} className="group-hover:translate-x-1 transition-transform" />
            </Link>
          </motion.div>
        </motion.div>

        {/* ── Right: Bento Grid ── */}
        <motion.div
          className="flex-1 w-full max-w-2xl"
          variants={stagger}
          initial="hidden"
          animate="show"
        >
          <div
            className="grid gap-3"
            style={{
              gridTemplateColumns: "repeat(3, 1fr)",
              gridTemplateRows: "auto auto auto",
            }}
          >
            {/* ─ Row 1 ─ */}
            {/* Tag chip — col 1-2 */}
            <motion.div
              variants={cardVariant}
              className="col-span-2 flex items-center gap-2.5 px-4 py-3 rounded-xl border border-[#1E2B23] bg-[#0F1710]"
            >
              <div className="w-6 h-6 rounded-md flex items-center justify-center bg-[#40916C]/20">
                <Database size={13} className="text-[#52B788]" />
              </div>
              <span className="text-sm font-medium text-[#C5D5CB]">Canvas Ready</span>
            </motion.div>

            {/* Empty dotted — col 3 */}
            <motion.div
              variants={cardVariant}
              className="rounded-xl border border-[#1A1A1A]"
              style={{
                background: "#0F0F0F",
                minHeight: "80px",
              }}
            />

            {/* ─ Row 2 ─ */}
            {/* DNA image — col 1-2 */}
            <motion.div
              variants={cardVariant}
              className="col-span-2 relative rounded-2xl overflow-hidden group"
              style={{ minHeight: "220px" }}
            >
              <Image
                src="/bento/dna.png"
                alt="DNA Double Helix"
                fill
                sizes="(max-width: 768px) 50vw, 33vw"
                className="object-cover transition-transform duration-700 group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
              <div className="absolute bottom-3 left-3 flex items-center gap-2 bg-black/50 backdrop-blur-sm px-3 py-1.5 rounded-lg border border-white/10">
                <Dna size={13} className="text-[#52B788]" />
                <span className="text-xs font-semibold text-white tracking-wide">Genetics</span>
              </div>
            </motion.div>

            {/* Tag chip + small image — col 3, two stacked */}
            <div className="flex flex-col gap-3">
              <motion.div
                variants={cardVariant}
                className="flex items-center gap-2.5 px-3 py-3 rounded-xl border border-[#1E2B23] bg-[#0F1710]"
              >
                <div className="w-6 h-6 rounded-md bg-[#40916C]/20 flex items-center justify-center">
                  <Layers size={13} className="text-[#52B788]" />
                </div>
                <span className="text-xs font-medium text-[#C5D5CB]">Figure Placed</span>
              </motion.div>

              <motion.div
                variants={cardVariant}
                className="relative rounded-2xl overflow-hidden group flex-1"
                style={{ minHeight: "160px" }}
              >
                <Image
                  src="/bento/cell.png"
                  alt="Cell"
                  fill
                  sizes="(max-width: 768px) 50vw, 33vw"
                  className="object-cover transition-transform duration-700 group-hover:scale-105"
                />
                <div className="absolute top-2 left-2 flex items-center gap-1.5 bg-black/50 backdrop-blur-sm px-2.5 py-1.5 rounded-lg border border-white/10">
                  <Microscope size={12} className="text-[#52B788]" />
                  <span className="text-[10px] font-semibold text-white tracking-wide">Cell Biology</span>
                </div>
              </motion.div>
            </div>

            {/* ─ Row 3 ─ */}
            {/* Empty dotted — col 1 */}
            <motion.div
              variants={cardVariant}
              className="rounded-xl border border-[#1A1A1A]"
              style={{
                background: "#0F0F0F",
                minHeight: "180px",
              }}
            />

            {/* Microscope image — col 2-3 */}
            <motion.div
              variants={cardVariant}
              className="col-span-2 relative rounded-2xl overflow-hidden group"
              style={{ minHeight: "180px" }}
            >
              <Image
                src="/bento/microscope.png"
                alt="Microscope"
                fill
                sizes="(max-width: 768px) 50vw, 33vw"
                className="object-cover transition-transform duration-700 group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent" />
            </motion.div>
          </div>
        </motion.div>

      </div>
    </section>
  );
}
