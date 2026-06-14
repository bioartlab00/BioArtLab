"use client";

import { motion } from "framer-motion";
import Link from "next/link";
import { ArrowRight, FlaskConical } from "lucide-react";

export function FinalCTA() {
  return (
    <section
      className="relative overflow-hidden transition-colors duration-500"
      style={{ background: "var(--bg-base)", paddingBlock: "var(--space-24)" }}
    >


      {/* Green glow */}
      <div
        className="absolute bottom-[-160px] left-1/2 -translate-x-1/2 w-[700px] h-[500px] rounded-full pointer-events-none"
        style={{
          background:
            "radial-gradient(circle, rgba(45,106,79,0.28) 0%, transparent 65%)",
        }}
      />

      <div className="container-base relative z-10 text-center max-w-3xl mx-auto">
        <motion.div
          initial={{ opacity: 0, scale: 0.94 }}
          whileInView={{ opacity: 1, scale: 1 }}
          viewport={{ once: true, margin: "-60px" }}
          transition={{ duration: 0.6, ease: "easeOut" }}
          className="flex flex-col items-center gap-6"
        >
          {/* Icon pill */}
          <div
            className="w-14 h-14 rounded-2xl flex items-center justify-center mb-2"
            style={{ background: "rgba(64,145,108,0.18)", border: "1px solid rgba(82,183,136,0.25)" }}
          >
            <FlaskConical size={26} style={{ color: "#52B788" }} />
          </div>

          <h2
            className="font-heading font-extrabold"
            style={{
              color: "var(--text-primary)",
              fontSize: "clamp(2rem, 4.5vw, 3.5rem)",
              lineHeight: 1.1,
              letterSpacing: "-0.03em",
            }}
          >
            Start building your
            <br />
            <span
              style={{
                background:
                  "linear-gradient(135deg, #52B788 0%, #40916C 60%, #95D5B2 100%)",
                WebkitBackgroundClip: "text",
                WebkitTextFillColor: "transparent",
              }}
            >
              science figures today
            </span>
          </h2>

          <p
            className="max-w-lg mx-auto leading-relaxed"
            style={{
              color: "var(--text-secondary)",
              fontSize: "1.0625rem",
              fontFamily: "var(--font-sans)",
            }}
          >
            Join thousands of researchers and students using BioArtLab to create
            publication-ready diagrams, annotated biology notes, and custom
            scientific canvases — completely free during beta.
          </p>

          {/* CTAs */}
          <div className="flex flex-col sm:flex-row items-center gap-4 mt-2">
            <Link
              href="/studio"
              className="group flex items-center gap-2 px-8 py-4 rounded-xl font-bold text-white text-sm transition-all duration-200 hover:scale-105 hover:shadow-[0_0_40px_rgba(255,87,34,0.4)]"
              style={{ background: "#FF5722", letterSpacing: "0.04em", color: "#ffffff" }}
            >
              GET STARTED — IT&apos;S FREE
              <ArrowRight
                size={16}
                className="group-hover:translate-x-1 transition-transform"
              />
            </Link>

            <Link
              href="/notes"
              className="flex items-center gap-2 px-8 py-4 rounded-xl font-semibold text-white text-sm border border-[#2D4F3C] hover:border-[#40916C] hover:bg-[#1A2B21] transition-all duration-200"
              style={{ letterSpacing: "0.03em" }}
            >
              Explore Biology Notes
            </Link>
          </div>

          {/* Fine print */}
          <p
            className="text-label mt-4"
            style={{ color: "#4A6052", letterSpacing: "0.06em" }}
          >
            No credit card · No signup required · Available now
          </p>
        </motion.div>
      </div>
    </section>
  );
}
