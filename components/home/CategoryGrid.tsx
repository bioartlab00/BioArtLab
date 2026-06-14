import Link from "next/link";
import { CATEGORIES } from "@/lib/notes-data";
import { ArrowUpRight } from "lucide-react";
import { ScrollReveal } from "@/components/ui/ScrollReveal";

export function CategoryGrid() {
  return (
    <section className="section bg-[var(--bg-base)] border-b border-[var(--border-subtle)]">
      <div className="container-base">
        <ScrollReveal>
          <div className="flex flex-col md:flex-row md:items-end justify-between mb-12 gap-4">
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

        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6 gap-4">
          {CATEGORIES.map((cat, i) => (
            <ScrollReveal key={cat.slug} delay={i * 0.04}>
              <Link
                href={`/notes/${cat.slug}`}
                className="group flex flex-col p-5 rounded-2xl border border-[var(--border-subtle)] hover:border-[var(--green-400)] hover:shadow-md transition-all duration-200 bg-white h-full"
              >
                <div className={`w-11 h-11 rounded-xl flex items-center justify-center text-2xl mb-4 ${cat.color} transition-transform group-hover:scale-110 duration-200`}>
                  {cat.emoji}
                </div>
                <h3 className="text-sm font-bold text-[var(--text-primary)] mb-1">{cat.label}</h3>
                <p className="text-xs text-[var(--text-muted)] line-clamp-2">{cat.description}</p>
              </Link>
            </ScrollReveal>
          ))}
        </div>
      </div>
    </section>
  );
}
