"use client";

import { motion } from "framer-motion";
import { ArrowRight } from "lucide-react";
import Link from "next/link";
import { HeroBentoGrid } from "./HeroBentoGrind";
import { PlantButton } from "../ui/PlantButton";

const fadeUp = {
  hidden: { opacity: 0, y: 24 },
  show: { opacity: 1, y: 0, transition: { duration: 0.6 } },
};

const stagger = {
  hidden: {},
  show: { transition: { staggerChildren: 0.1, delayChildren: 0.1 } },
};

export function HeroSlider() {
  return (
    <section
      className="relative overflow-hidden pt-30 transition-colors duration-500"
      style={{ minHeight: "100vh", display: "flex", alignItems: "center" }}
    >
      {/* Doodle Background */}
      <div
        className="absolute inset-0 z-0 opacity-65 dark:opacity-20"
        style={{ backgroundImage: "url('/icons/bg.png')", backgroundSize: "cover", backgroundPosition: "center" }}
      />



      {/* Content wrapper */}
      <div className="relative z-10 w-full flex flex-col items-center justify-center min-h-screen pt-12 pb-10 container-base gap-6">

        <motion.div
          className="w-full max-w-4xl text-center mx-auto flex flex-col items-center"
          variants={stagger}
          initial="hidden"
          animate="show"
        >
          {/* Headline */}
          <motion.h1
            variants={fadeUp}
            className="font-mono font-bold mb-3"
            style={{
              color: "var(--text-primary)",
              fontSize: "clamp(2.2rem, 4vw, 3.25rem)",
              lineHeight: 1.2,
              letterSpacing: "-0.02em",
            }}
          >
            Scientific figures for every <br className="hidden md:block" />
            <span className="text-green-500">
              paper and presentation
            </span>
          </motion.h1>

          {/* Subtitle */}
          <motion.p
            variants={fadeUp}
            className="text-[var(--text-primary)] font-extrabold text-lg md:text-xl leading-relaxed max-w-2xl text-center mb-8"
            style={{ fontFamily: "var(--font-sans)" }}
          >
            Turn basic concepts into beautiful, publication-ready visuals,
            interactive notes, and custom biological diagrams.
          </motion.p>
        </motion.div>

        {/* Carousel */}
        <div className="w-full mb-4">
          <HeroBentoGrid />
        </div>

        {/* CTA Button */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.6, duration: 0.6 }}
          className="flex justify-center mt-5"
        >
          <PlantButton />
        </motion.div>

      </div>
    </section>
  );
}
