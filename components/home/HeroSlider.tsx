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

const Polaroid = ({ src, label, Icon, className, rotate, delay }: any) => (
  <motion.div
    initial={{ opacity: 0, scale: 0.8, y: 20 }}
    animate={{ opacity: 1, scale: 1, y: 0 }}
    transition={{ delay, duration: 0.8, ease: "easeOut", type: "spring" }}
    className={`hidden lg:flex absolute bg-white p-3 pb-8 shadow-2xl rounded-sm border border-gray-200 flex-col items-center z-20 ${className}`}
    style={{ transform: `rotate(${rotate}deg)` }}
  >
    <div className="relative w-32 h-32 mb-3 bg-gray-50 border border-gray-100 overflow-hidden rounded-sm">
      <Image src={src} alt={label} fill sizes="(max-width: 768px) 30vw, 15vw" className="object-contain p-2" />
    </div>
    <div className="flex items-center gap-1.5">
      {Icon && <Icon size={14} className="text-green-600" />}
      <p className="text-xs font-extrabold text-gray-800 tracking-tight">
        {label}
      </p>
    </div>
  </motion.div>
);

export function HeroSlider() {
  return (
    <section
      className="relative overflow-hidden transition-colors duration-500"
      style={{ minHeight: "100vh", display: "flex", alignItems: "center" }}
    >
      {/* Doodle Background */}
      <div
        className="absolute inset-0 z-0 opacity-65 dark:opacity-20"
        style={{ backgroundImage: "url('/icons/bg.png')", backgroundSize: "cover", backgroundPosition: "center" }}
      />

      {/* Floating Polaroids */}
      <Polaroid
        src="/bento/light_cell.png"
        label="Cell Biology"
        Icon={Microscope}
        className="top-[15%] left-[10%] rotate-[-12deg]"
        delay={0.2}
        rotate={-12}
      />

      <Polaroid
        src="/bento/plant_cell.png"
        label="Plant Sciences"
        Icon={Leaf}
        className="bottom-[15%] left-[5%] rotate-[8deg]"
        delay={0.4}
        rotate={8}
      />

      <Polaroid
        src="/bento/heart.png"
        label="Biomedical"
        Icon={Heart}
        className="top-[18%] right-[15%] rotate-[15deg]"
        delay={0.3}
        rotate={15}
      />

      <Polaroid
        src="/bento/diagram.png"
        label="Phylogenetic Tree"
        Icon={Network}
        className="bottom-[20%] right-[5%] rotate-[-8deg]"
        delay={0.5}
        rotate={-8}
      />




      {/* Content wrapper */}
      <div className="relative z-40 w-full flex flex-col items-center justify-center min-h-screen pt-32 pb-20 container-base gap-6">

        <motion.div
          className="w-full max-w-4xl text-center mx-auto flex flex-col items-center"
          variants={stagger}
          initial="hidden"
          animate="show"
        >
          {/* Headline */}
          <motion.h1
            variants={fadeUp}
            className="font-bold mb-8"
            style={{
              color: "var(--text-primary)",
              fontSize: "clamp(2.5rem, 5vw, 4rem)",
              lineHeight: 1.1,
              letterSpacing: "-0.02em",
              fontFamily: "var(--font-sans)"
            }}
          >
            Scientific figures <br className="hidden md:block" />
            for every <br className="" />
            <span className="text-[var(--green-800)] font-serif italic font-black text-[110%] tracking-tight">
              [paper and presentation]
            </span>
          </motion.h1>

          {/* CTA Button */}
          <motion.div
            variants={fadeUp}
            className="flex justify-center mt-2 mb-10"
          >
            <PlantButton />
          </motion.div>

          {/* Subtitle */}
          <motion.p
            variants={fadeUp}
            className="text-[var(--text-primary)] font-extrabold text-lg md:text-xl leading-relaxed max-w-2xl text-center"
            style={{ fontFamily: "var(--font-sans)" }}
          >
            Turn basic concepts into beautiful, <br className="hidden md:block" />
            publication-ready visuals, interactive notes, <br className="hidden md:block" />
            and custom biological diagrams.
          </motion.p>
        </motion.div>

      </div>
    </section>
  );
}
