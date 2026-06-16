"use client";

import Image from "next/image";
import styles from "./HeroCarousel.module.css";
import React from "react";

const cards = [
  { id: 0, title: "Cell Bio", imgLight: "/bento/light_cell.png", imgDark: "/bento/new_dark_cell.png", color: "134, 239, 172" }, // Soft Green
  { id: 1, title: "Genetics", imgLight: "/bento/light_genetics.png", imgDark: "/bento/new_dark_genetics.png", color: "147, 197, 253" }, // Soft Blue
  { id: 2, title: "Molecular", imgLight: "/bento/molecule.png", imgDark: "/bento/new_dark_molecule.png", color: "165, 180, 252" }, // Soft Indigo
  { id: 3, title: "Plant Sci", imgLight: "/bento/plant_cell.png", imgDark: "/bento/dark_plant_cell.png", color: "94, 234, 212" }, // Soft Teal
  { id: 4, title: "Biomedical", imgLight: "/bento/heart.png", imgDark: "/bento/new_dark_heart.png", color: "253, 164, 175" }, // Soft Rose
  { id: 5, title: "Diagrams", imgLight: "/bento/diagram.png", imgDark: "/bento/dark_diagram.png", color: "253, 186, 116" }, // Soft Orange
  { id: 6, title: "Cell Bio", imgLight: "/bento/light_cell.png", imgDark: "/bento/new_dark_cell.png", color: "216, 180, 254" }, // Soft Purple
  { id: 7, title: "Genetics", imgLight: "/bento/light_genetics.png", imgDark: "/bento/new_dark_genetics.png", color: "252, 211, 77" }, // Soft Amber
  { id: 8, title: "Molecular", imgLight: "/bento/molecule.png", imgDark: "/bento/new_dark_molecule.png", color: "110, 231, 183" }, // Soft Emerald
  { id: 9, title: "Biomedical", imgLight: "/bento/heart.png", imgDark: "/bento/new_dark_heart.png", color: "249, 168, 212" }, // Soft Pink
];

export function HeroBentoGrid() {
  return (
    <div className={styles.wrapper}>
      <div className={styles.inner} style={{ "--quantity": 10 } as React.CSSProperties}>
        {cards.map((card) => (
          <div
            key={card.id}
            className={styles.card}
            style={{ "--index": card.id, "--color-card": card.color } as React.CSSProperties}
          >
            <div className={styles.imgWrapper}>
              <Image src={card.imgLight} alt={card.title} fill sizes="(max-width: 768px) 100px, 130px" className="object-contain p-1 show-on-light" />
              <Image src={card.imgDark} alt={card.title} fill sizes="(max-width: 768px) 100px, 130px" className="object-contain p-1  show-on-dark" />
            </div>
            <p className="text-[10px] md:text-xs font-bold  text-[var(--text-primary)] text-center tracking-tight">
              {card.title}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
}
