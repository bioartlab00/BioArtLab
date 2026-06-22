"use client";

import { motion } from "framer-motion";
import { PlantButton } from "@/components/ui/PlantButton";
import Image from "next/image";
import { Leaf, Microscope, Network, Heart, Dna } from "lucide-react";

const fadeUp = {
  hidden: { opacity: 0, y: 24 },
  show: { opacity: 1, y: 0, transition: { duration: 0.6 } },
};

const stagger = {
  hidden: {},
  show: { transition: { staggerChildren: 0.1, delayChildren: 0.1 } },
};

const Polaroid = ({ src, label, Icon, className, rotate, delay, scrollSpeed }: any) => (
  <div
    className={`absolute z-20 animate-float ${className}`}
    data-scroll
    data-scroll-speed={scrollSpeed || "0.1"}
  >
    <motion.div
      initial={{ opacity: 0, scale: 0.8, y: 20 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      transition={{ delay, duration: 0.8, ease: "easeOut", type: "spring" }}
      className="flex bg-white p-2 md:p-3 pb-6 md:pb-8 shadow-2xl rounded-sm border border-gray-200 flex-col items-center"
      style={{ transform: `rotate(${rotate}deg)` }}
    >
      <div className="relative w-24 h-24 md:w-32 md:h-32 mb-2 md:mb-3 bg-gray-50 border border-gray-100 overflow-hidden rounded-sm">
        <Image src={src} alt={label} fill sizes="(max-width: 768px) 30vw, 15vw" className="object-contain p-2" />
      </div>
      <div className="flex items-center gap-1.5">
        {Icon && <Icon size={14} className="text-green-600 hidden md:block" />}
        <p className="text-[10px] md:text-xs font-extrabold text-gray-800 tracking-tight">
          {label}
        </p>
      </div>
    </motion.div>
  </div>
);

export function HeroSlider() {
  return (
    <section
      className="relative overflow-hidden transition-colors duration-500"
      style={{ minHeight: "100vh", display: "flex", alignItems: "center" }}
    >
      {/* Doodle Background */}
      <div
        className="absolute inset-0 z-0 opacity-15  dark:opacity-10"
        style={{ backgroundImage: "url('/icons/bg.png')", backgroundSize: "cover", backgroundPosition: "center" }}
      />

      {/* Floating Polaroids */}
      <Polaroid
        src="/bento/light_cell.png"
        label="Cell Biology"
        Icon={Microscope}
        className="top-[10%] left-[-5%] sm:left-[2%] md:left-[5%] rotate-12d opacity-40 md:opacity-100 scale-75 md:scale-100"
        delay={0.02}
        rotate={-12}
        scrollSpeed="2.5"
      />

      <Polaroid
        src="/bento/plant_cell.png"
        label="Plant Sciences"
        Icon={Leaf}
        className="bottom-[10%] left-[-5%] sm:left-[2%] md:left-[5%] rotate-[8deg] opacity-40 md:opacity-100 scale-75 md:scale-100"
        delay={0.01}
        rotate={8}
        scrollSpeed="1.8"
      />

      <Polaroid
        src="/bento/heart.png"
        label="Biomedical"
        Icon={Heart}
        className="top-[15%] right-[-5%] sm:right-[2%] md:right-[5%] rotate-[15deg] opacity-40 md:opacity-100 scale-75 md:scale-100"
        delay={0.03}
        rotate={15}
        scrollSpeed="2.5"
      />

      <Polaroid
        src="/bento/diagram.png"
        label="Phylogenetics"
        Icon={Network}
        className="bottom-[15%] right-[-5%] sm:right-[2%] md:right-[5%] rotate-[-8deg] opacity-40 md:opacity-100 scale-75 md:scale-100"
        delay={0.03}
        rotate={-8}
        scrollSpeed="2.2"
      />




      {/* Content wrapper */}
      <div className="relative z-40 w-full flex flex-col items-center justify-center min-h-screen pt-32 pb-20 container-base gap-6">

        <motion.div
          className="w-full max-w-5xl text-center mx-auto flex flex-col items-center"
          variants={stagger}
          initial="hidden"
          animate="show"
        >
          {/* Headline */}
          <motion.div data-scroll data-scroll-speed="0.05">
            <motion.h1
              variants={fadeUp}
              className="font-bold mb-16"
              style={{
                color: "var(--text-primary)",
                fontSize: "clamp(2rem, 4vw, 3rem)",
                lineHeight: 1.1,
                letterSpacing: "-0.02em",
                fontFamily: "var(--font-sans)"
              }}
            >
              Interactive notes & perfect diagrams <br />
              <span className="text-[var(--green-800)]  font-serif tracking-tighter">
                for biology students
              </span>
            </motion.h1>
          </motion.div>

          {/* CTA Button */}
          <motion.div
            variants={fadeUp}
            className="flex justify-center mt-20 mb-20 relative z-50"
            data-scroll data-scroll-speed="0.1"
          >
            <PlantButton />
          </motion.div>

          {/* Subtitle */}
          <motion.div data-scroll data-scroll-speed="0.15">
            <motion.p
              variants={fadeUp}
              className="text-[var(--text-primary)] font-semibold text-base md:text-lg leading-relaxed max-w-xl text-center opacity-80"
              style={{ fontFamily: "var(--font-sans)" }}
            >
              Turn basic concepts into beautiful, <br className="hidden md:block" />
              publication-ready visuals, interactive notes, <br className="hidden md:block" />
              and custom biological diagrams.
            </motion.p>
          </motion.div>
        </motion.div>

      </div>
    </section>
  );
}
