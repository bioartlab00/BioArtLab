import Link from "next/link";
import { CATEGORIES } from "@/lib/notes-data";
import { ArrowUpRight } from "lucide-react";
import { ScrollReveal } from "@/components/ui/ScrollReveal";
import styles from "./HeroCarousel.module.css";

export function CategoryGrid() {
  return (
    <section className="section bg-[var(--bg-base)]  border-[var(--border-subtle)]">
      <div className="container-base">
        <ScrollReveal>
          <div className="flex flex-col md:flex-row md:items-end justify-between mb-4 gap-4">
            <div className="max-w-xl">
              <p className="text-xs font-bold uppercase tracking-widest text-[var(--green-800)] mb-3">Knowledge Directory</p>
              <h2 className="text-section mb-3">The 11 pillars of<br />life science</h2>
              <p className="text-body max-w-sm">
                Curated, exam-ready notes and figures across every core biology discipline.
              </p>
            </div>
            <Link
              href="/notes"
              className="text-sm font-semibold text-[var(--green-800)] hover:text-[var(--green-600)] transition-colors flex items-center gap-1"
            >
              View all categories
              <ArrowUpRight size={16} />
            </Link>
          </div>
        </ScrollReveal>

        <div className={styles.wrapper}>
          <div className={styles.inner} style={{ "--quantity": CATEGORIES.length } as React.CSSProperties}>

            {/* Center 3D Teacher Avatar */}
            <div className={`${styles.centerAvatar}`}>
              <img
                src="/icons/doc_img.png"
                alt="Teacher"
                style={{ width: '100%', height: '100%', objectFit: 'contain' }}
              />
            </div>

            {CATEGORIES.map((cat, i) => {
              const colors = [
                "134, 239, 172", "147, 197, 253", "165, 180, 252",
                "94, 234, 212", "253, 164, 175", "253, 186, 116",
                "216, 180, 254", "252, 211, 77", "110, 231, 183",
                "249, 168, 212", "190, 242, 100"
              ];
              const color = colors[i % colors.length];
              return (
                <Link
                  href={`/notes/${cat.slug}`}
                  key={cat.slug}
                  className={`${styles.card} hover:scale-105`}
                  style={{ "--index": i, "--color-card": color } as React.CSSProperties}
                >
                  <div className={styles.imgWrapper}>
                    <div className="text-4xl transition-transform duration-300 hover:scale-110">{cat.emoji}</div>
                  </div>
                  <div className={styles.titleWrapper}>
                    <p className="text-[10px] md:text-xs font-bold text-[var(--text-primary)] text-center tracking-tight">
                      {cat.label}
                    </p>
                  </div>
                </Link>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
