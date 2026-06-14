"use client";

import { motion } from "framer-motion";
import { Star } from "lucide-react";
import { TESTIMONIALS } from "@/lib/testimonials-data";

const containerVariants = {
  hidden: {},
  show: { transition: { staggerChildren: 0.14 } },
};

const cardVariants = {
  hidden: { opacity: 0, y: 28 },
  show: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.6 },
  },
};

function StarRating({ count }: { count: number }) {
  return (
    <div className="flex items-center gap-0.5 mb-4" aria-label={`${count} out of 5 stars`}>
      {Array.from({ length: count }).map((_, i) => (
        <Star
          key={i}
          size={14}
          fill="var(--amber-500)"
          stroke="none"
        />
      ))}
    </div>
  );
}

function Avatar({ initials, color }: { initials: string; color: string }) {
  return (
    <div
      className="w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0 text-sm font-bold text-white select-none"
      style={{ background: color }}
      aria-hidden="true"
    >
      {initials}
    </div>
  );
}

import { FeedbackWidget } from "@/components/ui/FeedbackWidget";

export function Testimonials() {
  return (
    <section
      className="border-b"
      style={{
        background: "var(--bg-panel)",
        borderColor: "var(--border-subtle)",
        paddingBlock: "var(--space-20)",
      }}
    >
      <div className="container-base">
        {/* Header */}
        <motion.div
          className="text-center mb-14 max-w-2xl mx-auto"
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-60px" }}
          transition={{ duration: 0.55, ease: "easeOut" }}
        >
          <p
            className="text-label mb-3"
            style={{ color: "var(--green-800)" }}
          >
            From Researchers Worldwide
          </p>
          <h2 className="text-section mb-4">
            Trusted by scientists,
            <br />
            students & educators
          </h2>
          <p className="text-body max-w-md mx-auto">
            Real feedback from life science researchers using BioArtLab every
            day for figures, notes, and diagrams.
          </p>
        </motion.div>

        {/* Review Cards — 2×2 grid on desktop */}
        <motion.div
          className="grid grid-cols-1 sm:grid-cols-2 gap-5"
          variants={containerVariants}
          initial="hidden"
          whileInView="show"
          viewport={{ once: true, margin: "-50px" }}
        >
          {TESTIMONIALS.map((review) => (
            <motion.article
              key={review.id}
              variants={cardVariants}
              className="flex flex-col p-7 rounded-2xl border"
              style={{
                background: "var(--bg-surface)",
                borderColor: "var(--border-subtle)",
                transition: "box-shadow 0.25s ease, border-color 0.25s ease, transform 0.25s ease",
              }}
              onMouseEnter={(e) => {
                const el = e.currentTarget as HTMLElement;
                el.style.boxShadow = "var(--shadow-md)";
                el.style.borderColor = "var(--border-muted)";
                el.style.transform = "translateY(-2px)";
              }}
              onMouseLeave={(e) => {
                const el = e.currentTarget as HTMLElement;
                el.style.boxShadow = "";
                el.style.borderColor = "var(--border-subtle)";
                el.style.transform = "";
              }}
            >
              <StarRating count={review.rating} />

              {/* Quote */}
              <blockquote
                className="text-body mb-6 flex-1 leading-relaxed"
                style={{
                  fontSize: "0.9375rem",
                  fontStyle: "italic",
                  color: "var(--text-secondary)",
                }}
              >
                &ldquo;{review.quote}&rdquo;
              </blockquote>

              {/* Author */}
              <div className="flex items-center gap-3 pt-4 border-t" style={{ borderColor: "var(--border-subtle)" }}>
                <Avatar initials={review.avatar} color={review.avatarColor} />
                <div>
                  <p
                    className="font-semibold leading-tight"
                    style={{ color: "var(--text-primary)", fontSize: "0.875rem" }}
                  >
                    {review.name}
                  </p>
                  <p
                    className="text-muted leading-tight mt-0.5"
                    style={{ fontSize: "0.8rem" }}
                  >
                    {review.role} · {review.institution}
                  </p>
                </div>
              </div>
            </motion.article>
          ))}
        </motion.div>

        <motion.div
          className="pt-12 flex flex-col items-center justify-center gap-6"
          style={{ borderColor: "var(--border-subtle)" }}
          initial={{ opacity: 0, y: 15 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ delay: 0.5, duration: 0.5 }}
        >
          <div className="text-center">
            <h3 className="font-heading font-bold text-lg mb-1" style={{ color: "var(--text-primary)" }}>
              How was your experience today?
            </h3>
            <p className="text-sm" style={{ color: "var(--text-secondary)" }}>
              Let us know! Your feedback helps us improve BioArtLab.
            </p>
          </div>

          <FeedbackWidget />
        </motion.div>

        {/* Aggregate rating note */}
        <motion.div
          className="mt-10 text-center"
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          transition={{ delay: 0.4, duration: 0.5 }}
        >
          <p className="text-muted" style={{ fontSize: "0.8125rem" }}>
            ⭐ 4.9 / 5 — Based on beta user feedback · No paid reviews.
          </p>
        </motion.div>

        {/* Interactive Feedback Widget */}

      </div>
    </section>
  );
}
