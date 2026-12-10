"use client";

import { useState, useEffect, useRef } from "react";
import {
  motion,
  AnimatePresence,
  useScroll,
  useTransform,
  useMotionValue,
  useSpring,
} from "framer-motion";
import { PlantButton } from "@/components/ui/PlantButton";
import Image from "next/image";
import {
  BookOpen,
  Presentation,
  Image as ImageIcon,
  PenTool,
} from "lucide-react";

type HeroModeId = "notes" | "ppt" | "posters" | "canvas";

interface HeroMode {
  id: HeroModeId;
  label: string;
  title: string;
  caption: string;
  icon: React.ElementType;
  accent: string;
  image: string;
}

const HERO_MODES: HeroMode[] = [
  {
    id: "notes",
    label: "Notes",
    title: "Exam-Ready Biology Notes",
    caption: "Curated notes across 12 disciplines with rich formatting & instant search.",
    icon: BookOpen,
    accent: "#2D6A4F",
    image: "/features/notes-hero.png",
  },
  {
    id: "ppt",
    label: "PPT",
    title: "Export Notes in PDF & PPT",
    caption: "Export any note or visual directly into PowerPoint decks & print-ready PDFs.",
    icon: Presentation,
    accent: "#E0533C",
    image: "/features/export.png",
  },
  {
    id: "posters",
    label: "Posters",
    title: "Scientific Posters & Library",
    caption: "500+ ready-to-use biology figures & publication-ready poster layouts.",
    icon: ImageIcon,
    accent: "#0F766E",
    image: "/features/library.png",
  },
  {
    id: "canvas",
    label: "Canvas",
    title: "Infinite Scientific Canvas",
    caption: "Drag, connect, and annotate biological diagrams with precision & layers.",
    icon: PenTool,
    accent: "#D97706",
    image: "/features/canvas-hero.png",
  },
];

export function HeroSlider() {
  const [activeIndex, setActiveIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const sectionRef = useRef<HTMLElement>(null);

  // Scroll-driven parallax
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start start", "end start"],
  });
  const bgY = useTransform(scrollYProgress, [0, 1], [0, 90]);
  const leftY = useTransform(scrollYProgress, [0, 1], [0, -28]);
  const rightY = useTransform(scrollYProgress, [0, 1], [0, -56]);
  const orbScale = useTransform(scrollYProgress, [0, 1], [1, 1.15]);

  // Subtle mouse-driven 3D parallax on the right showcase
  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);
  const smoothX = useSpring(mouseX, { stiffness: 140, damping: 20 });
  const smoothY = useSpring(mouseY, { stiffness: 140, damping: 20 });
  const rotateY = useTransform(smoothX, [-0.5, 0.5], [-5, 5]);
  const rotateX = useTransform(smoothY, [-0.5, 0.5], [5, -5]);
  const imgX = useTransform(smoothX, [-0.5, 0.5], [-10, 10]);
  const imgY = useTransform(smoothY, [-0.5, 0.5], [-10, 10]);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    mouseX.set((e.clientX - rect.left) / rect.width - 0.5);
    mouseY.set((e.clientY - rect.top) / rect.height - 0.5);
  };

  const handleMouseLeave = () => {
    setIsPaused(false);
    mouseX.set(0);
    mouseY.set(0);
  };

  useEffect(() => {
    if (isPaused) return;
    const timer = setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % HERO_MODES.length);
    }, 4200);
    return () => clearInterval(timer);
  }, [isPaused]);

  const activeMode = HERO_MODES[activeIndex];
  const ActiveIcon = activeMode.icon;

  return (
    <section
      ref={sectionRef}
      className="relative overflow-hidden transition-colors duration-500 min-h-[88vh] flex items-center pt-28 pb-16 md:pt-32 md:pb-20"
    >
      {/* Parallax Botanical Background Texture */}
      <motion.div
        style={{ y: bgY }}
        className="absolute inset-0 z-0 opacity-[0.07] dark:opacity-[0.05] pointer-events-none"
      >
        <div
          className="w-full h-full"
          style={{
            backgroundImage: "url('/icons/bg.png')",
            backgroundSize: "cover",
            backgroundPosition: "center",
          }}
        />
      </motion.div>

      {/* Parallax Ambient Radial Glow */}
      <motion.div
        style={{ y: bgY, scale: orbScale }}
        className="pointer-events-none absolute -top-24 -left-24 w-[520px] h-[520px] rounded-full blur-3xl opacity-30 dark:opacity-15 z-0"
      >
        <div
          className="w-full h-full rounded-full"
          style={{
            background:
              "radial-gradient(circle, rgba(82,183,136,0.38) 0%, transparent 70%)",
          }}
        />
      </motion.div>

      <div className="relative z-10 container-base max-w-6xl mx-auto px-5 sm:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 xl:gap-20 items-center">
          {/* ─── LEFT COLUMN ─── */}
          <motion.div
            style={{ y: leftY }}
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, ease: "easeOut" }}
            className="lg:col-span-6 flex flex-col items-center lg:items-start text-center lg:text-left lg:pr-4"
          >
            {/* Headline — balanced 3-line lockup */}
            <h1
              className="font-extrabold tracking-tight mb-6"
              style={{
                color: "var(--text-primary)",
                fontSize: "clamp(2.25rem, 3.9vw, 3.45rem)",
                lineHeight: 1.09,
                letterSpacing: "-0.03em",
                fontFamily: "var(--font-sans)",
              }}
            >
              Interactive notes &amp;{" "}
              <br className="hidden sm:block" />
              <span className="text-[var(--green-800)] font-serif italic font-bold">
                perfect diagrams
              </span>{" "}
              <br className="hidden sm:block" />
              for biology students
            </h1>

            {/* Subtitle — clean 2-line measure with no orphan word */}
            <p
              className="text-base md:text-[17px] leading-relaxed max-w-md mb-9"
              style={{ color: "var(--text-secondary)" }}
            >
              Turn complex concepts into publication-ready figures, study notes, and
              lecture visuals — free to explore.
            </p>

            {/* Single Primary CTA */}
            <div>
              <PlantButton />
            </div>
          </motion.div>

          {/* ─── RIGHT COLUMN: Clean Parallax Showcase + 4-Mode Dock ─── */}
          <motion.div
            style={{ y: rightY, perspective: 1000 }}
            initial={{ opacity: 0, scale: 0.96, y: 16 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.1, ease: "easeOut" }}
            className="lg:col-span-6 flex flex-col items-center relative"
            onMouseEnter={() => setIsPaused(true)}
            onMouseMove={handleMouseMove}
            onMouseLeave={handleMouseLeave}
          >
            {/* Soft circular aura behind the showcase */}
            <div
              className="pointer-events-none absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-[54%] w-[340px] h-[340px] sm:w-[410px] sm:h-[410px] rounded-full opacity-75 dark:opacity-35 blur-2xl"
              style={{
                background: `radial-gradient(circle, ${activeMode.accent}2A 0%, rgba(82,183,136,0.12) 55%, transparent 75%)`,
                transition: "background 0.45s ease",
              }}
            />

            {/* Minimalist 3D-Tilt Preview Frame */}
            <motion.div
              style={{
                rotateX,
                rotateY,
                transformStyle: "preserve-3d",
                background: "var(--bg-surface)",
                borderColor: "var(--border-subtle)",
              }}
              className="relative z-10 w-full max-w-[430px] rounded-[28px] border p-4 sm:p-5 shadow-[0_24px_60px_-15px_rgba(0,0,0,0.12)] dark:shadow-[0_24px_60px_-15px_rgba(0,0,0,0.45)] backdrop-blur-xl"
            >
              <AnimatePresence mode="wait">
                <motion.div
                  key={activeMode.id}
                  initial={{ opacity: 0, y: 10, scale: 0.985 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: -10, scale: 0.985 }}
                  transition={{ duration: 0.25, ease: "easeOut" }}
                >
                  {/* Fixed 16:10 Aspect Ratio Stage matching real /features/ screenshots */}
                  <div
                    className="relative w-full aspect-[16/10] rounded-2xl border overflow-hidden mb-4"
                    style={{
                      background: `${activeMode.accent}0C`,
                      borderColor: "var(--border-subtle)",
                    }}
                  >
                    <motion.div
                      style={{ x: imgX, y: imgY }}
                      className="relative w-full h-full scale-[1.04]"
                    >
                      <Image
                        src={activeMode.image}
                        alt={activeMode.title}
                        fill
                        sizes="(max-width: 768px) 92vw, 460px"
                        className="object-cover object-top"
                        priority
                      />
                    </motion.div>
                  </div>

                  {/* Clean Single-Header + Fixed 2-Line Caption (consistent height across all tabs) */}
                  <div className="px-1">
                    <div className="flex items-center gap-2 mb-1.5">
                      <span
                        className="w-6 h-6 rounded-lg flex items-center justify-center shrink-0"
                        style={{
                          background: `${activeMode.accent}18`,
                          color: activeMode.accent,
                        }}
                      >
                        <ActiveIcon size={14} />
                      </span>
                      <h2
                        className="text-base sm:text-lg font-bold tracking-tight truncate"
                        style={{ color: "var(--text-primary)" }}
                      >
                        {activeMode.title}
                      </h2>
                    </div>
                    <p
                      className="text-xs sm:text-sm leading-snug pl-8 line-clamp-2 min-h-[2.5rem]"
                      style={{ color: "var(--text-secondary)" }}
                    >
                      {activeMode.caption}
                    </p>
                  </div>
                </motion.div>
              </AnimatePresence>
            </motion.div>

            {/* Bottom Interactive Mode Dock */}
            <div
              className="relative z-20 mt-6 inline-flex items-center gap-1 p-1.5 rounded-2xl border shadow-lg backdrop-blur-md"
              style={{
                background: "var(--bg-surface)",
                borderColor: "var(--border-subtle)",
              }}
            >
              {HERO_MODES.map((mode, idx) => {
                const Icon = mode.icon;
                const isActive = idx === activeIndex;
                return (
                  <button
                    key={mode.id}
                    type="button"
                    onClick={() => {
                      setActiveIndex(idx);
                      setIsPaused(true);
                    }}
                    className="relative flex items-center gap-1.5 px-3.5 sm:px-4 py-2 rounded-xl text-xs font-bold transition-colors cursor-pointer"
                    style={{
                      color: isActive ? "#FFFFFF" : "var(--text-secondary)",
                    }}
                  >
                    {isActive && (
                      <motion.div
                        layoutId="hero-mode-pill"
                        transition={{ type: "spring", stiffness: 380, damping: 30 }}
                        className="absolute inset-0 rounded-xl shadow-sm"
                        style={{ background: mode.accent }}
                      />
                    )}
                    <Icon size={14} className="relative z-10" />
                    <span className="relative z-10">{mode.label}</span>
                  </button>
                );
              })}
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
