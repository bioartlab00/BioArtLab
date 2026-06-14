"use client";

import { useEffect, useRef, useState } from "react";
import { motion, useInView } from "framer-motion";

const STATS = [
  { value: 5000, suffix: "+", label: "Figures Created" },
  { value: 200, suffix: "+", label: "Biology Notes" },
  { value: 11, suffix: "", label: "Disciplines Covered" },
  { value: 100, suffix: "% Free", label: "During Beta" },
];

const TRUSTED_BY = [
  "🎓 IIT Delhi",
  "🎓 Edinburgh University",
  "🎓 Osaka University",
  "🏥 Walter Reed",
  "🔬 CSIR Labs",
];

function CountUp({ target, suffix }: { target: number; suffix: string }) {
  const [count, setCount] = useState(0);
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, margin: "-80px" });

  useEffect(() => {
    if (!inView) return;
    const duration = 1400;
    const steps = 60;
    const increment = target / steps;
    let current = 0;
    const interval = setInterval(() => {
      current += increment;
      if (current >= target) {
        setCount(target);
        clearInterval(interval);
      } else {
        setCount(Math.floor(current));
      }
    }, duration / steps);
    return () => clearInterval(interval);
  }, [inView, target]);

  return (
    <span ref={ref}>
      {count.toLocaleString()}
      {suffix}
    </span>
  );
}

const containerVariants = {
  hidden: {},
  show: { transition: { staggerChildren: 0.12 } },
};

const itemVariants = {
  hidden: { opacity: 0, y: 24 },
  show: { opacity: 1, y: 0, transition: { duration: 0.55 } },
};

export function SocialProofStrip() {
  return (
    <section
      className="border-b"
      style={{
        background: "var(--bg-surface)",
        borderColor: "var(--border-subtle)",
        paddingBlock: "var(--space-16)",
      }}
    >
      <div className="container-base">
        {/* Stats row */}
        <motion.div
          className="grid grid-cols-2 md:grid-cols-4 gap-8 md:gap-6 mb-12"
          variants={containerVariants}
          initial="hidden"
          whileInView="show"
          viewport={{ once: true, margin: "-60px" }}
        >
          {STATS.map((stat) => (
            <motion.div
              key={stat.label}
              variants={itemVariants}
              className="flex flex-col items-center text-center"
            >
              <span
                className="font-heading font-extrabold mb-1"
                style={{
                  fontSize: "clamp(2rem, 4vw, 3rem)",
                  color: "var(--green-800)",
                  letterSpacing: "-0.03em",
                  lineHeight: 1.1,
                }}
              >
                <CountUp target={stat.value} suffix={stat.suffix} />
              </span>
              <span
                className="text-label"
                style={{ color: "var(--text-muted)" }}
              >
                {stat.label}
              </span>
            </motion.div>
          ))}
        </motion.div>

        {/* Divider */}
        <div
          className="divider mb-8"
          style={{ background: "var(--border-subtle)" }}
        />

        {/* Trusted-by strip */}
        <motion.div
          className="flex flex-col items-center gap-4"
          initial={{ opacity: 0, y: 12 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5, ease: "easeOut" }}
        >
          <p
            className="text-label"
            style={{ color: "var(--text-muted)", letterSpacing: "0.1em" }}
          >
            Trusted by researchers at
          </p>
          <div className="flex flex-wrap items-center justify-center gap-3">
            {TRUSTED_BY.map((name) => (
              <span
                key={name}
                className="text-sm font-semibold px-4 py-2 rounded-full border"
                style={{
                  borderColor: "var(--border-subtle)",
                  background: "var(--bg-panel)",
                  color: "var(--text-secondary)",
                }}
              >
                {name}
              </span>
            ))}
          </div>
        </motion.div>
      </div>
    </section>
  );
}
