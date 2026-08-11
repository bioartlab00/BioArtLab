"use client";

import { motion } from "framer-motion";
import { TESTIMONIALS } from "@/lib/testimonials-data";
import { FeedbackWidget } from "@/components/ui/FeedbackWidget";
import { WriteReviewModal } from "./WriteReviewModal";
import { createClient } from "@/utils/supabase/client";
import { useEffect, useState } from "react";
import { PenLine } from "lucide-react";

// Removed StarRating in favor of FeedbackWidget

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

function TestimonialCard({ review }: { review: any }) {
  return (
    <article
      className="flex flex-col p-5 md:p-7 rounded-2xl border w-[280px] md:w-[400px] shrink-0"
      style={{
        background: "var(--bg-surface)",
        borderColor: "var(--border-subtle)",
        transition: "box-shadow 0.25s ease, border-color 0.25s ease, transform 0.25s ease",
      }}
      onMouseEnter={(e) => {
        const el = e.currentTarget as HTMLElement;
        el.style.boxShadow = "var(--shadow-md)";
        el.style.borderColor = "var(--border-muted)";
        el.style.transform = "translateY(-4px)";
      }}
      onMouseLeave={(e) => {
        const el = e.currentTarget as HTMLElement;
        el.style.boxShadow = "";
        el.style.borderColor = "var(--border-subtle)";
        el.style.transform = "";
      }}
    >
      <div className="mb-4 mt-1">
        <FeedbackWidget value={review.rating.toString()} readonly />
      </div>

      {/* Quote */}
      <blockquote
        className="text-sm md:text-[0.9375rem] mb-4 md:mb-6 flex-1 leading-relaxed"
        style={{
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
    </article>
  );
}

export function Testimonials() {
  const [liveReviews, setLiveReviews] = useState<any[]>([]);
  const [isModalOpen, setIsModalOpen] = useState(false);

  useEffect(() => {
    async function fetchReviews() {
      const supabase = createClient();
      const { data, error } = await supabase
        .from("reviews")
        .select("*")
        .eq("status", "approved")
        .order("created_at", { ascending: false });

      if (!error && data) {
        setLiveReviews(data);
      }
    }
    fetchReviews();
  }, []);

  const allReviews = [...liveReviews, ...TESTIMONIALS];

  return (
    <section
      className="border-b overflow-hidden"
      style={{
        background: "var(--bg-panel)",
        borderColor: "var(--border-subtle)",
        paddingBlock: "var(--space-20)",
      }}
    >
      <div className="container-base relative">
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

        {/* Infinite Marquees */}
        <div className="relative flex flex-col gap-4 md:gap-6 w-full py-4 -mx-[50vw] left-[50%] right-[50%]" style={{ width: '100vw' }}>

          {/* Gradient Masks */}
          <div className="absolute inset-y-0 left-0 w-1/6 md:w-1/4 bg-gradient-to-r from-[var(--bg-panel)] to-transparent z-10 pointer-events-none" />
          <div className="absolute inset-y-0 right-0 w-1/6 md:w-1/4 bg-gradient-to-l from-[var(--bg-panel)] to-transparent z-10 pointer-events-none" />

          {/* Top Row (Slides Left) */}
          <motion.div
            className="flex gap-4 md:gap-6 w-max"
            animate={{ x: ["0%", "-50%"] }}
            transition={{ ease: "linear", duration: 50, repeat: Infinity }}
            whileHover={{ animationPlayState: "paused" }}
          >
            {allReviews.map((review, idx) => (
              <TestimonialCard key={`top-${review.id || idx}`} review={review} />
            ))}
            {allReviews.map((review, idx) => (
              <TestimonialCard key={`top-dup-${review.id || idx}`} review={review} />
            ))}
          </motion.div>

          {/* Bottom Row (Slides Right) */}
          <motion.div
            className="flex gap-4 md:gap-6 w-max"
            animate={{ x: ["-50%", "0%"] }}
            transition={{ ease: "linear", duration: 60, repeat: Infinity }}
            whileHover={{ animationPlayState: "paused" }}
          >
            {[...allReviews].reverse().map((review, idx) => (
              <TestimonialCard key={`bot-${review.id || idx}`} review={review} />
            ))}
            {[...allReviews].reverse().map((review, idx) => (
              <TestimonialCard key={`bot-dup-${review.id || idx}`} review={review} />
            ))}
          </motion.div>
        </div>

        {/* CTA Section */}
        <div className="mt-16 text-center">
          <button
            onClick={() => setIsModalOpen(true)}
            className="inline-flex cursor-pointer items-center gap-2 px-6 py-3 rounded-full font-semibold transition-all hover:scale-105"
            style={{
              background: "var(--bg-sunken)",
              color: "var(--text-primary)",
              border: "1px solid var(--border-muted)"
            }}
          >
            <PenLine size={18} />
            Write a Review
          </button>
        </div>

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

      </div>
      <WriteReviewModal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} />
    </section>
  );
}
