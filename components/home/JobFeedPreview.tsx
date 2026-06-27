import Link from "next/link";
import { createClient } from "@/utils/supabase/server";
import { MapPin, Briefcase, Clock, ChevronRight, ArrowUpRight } from "lucide-react";
import { ScrollReveal } from "@/components/ui/ScrollReveal";

export async function JobFeedPreview() {
  const supabase = await createClient();
  const { data: jobs } = await supabase.from('jobs').select('*').eq('status', 'active').order('created_at', { ascending: false }).limit(5);

  const displayJobs = jobs || [];

  return (
    <section className="section bg-[var(--bg-base)] border-b border-[var(--border-subtle)]">
      <div className="container-base max-w-6xl">
        <ScrollReveal>
          <div className="flex flex-col md:flex-row md:items-end justify-between mb-12 gap-4">
            <div className="max-w-xl">
              <p className="text-xs font-bold uppercase tracking-widest text-[var(--amber-500)] mb-3">Live Feed</p>
              <h2 className="text-section mb-3">Scientific Job Board</h2>
              <p className="text-body max-w-sm">
                Discover opportunities across academia and industry. Listings updated daily.
              </p>
            </div>
            <Link
              href="/jobs"
              className="text-sm font-semibold text-[var(--amber-600)] hover:text-[var(--amber-700)] transition-colors flex items-center gap-1"
            >
              View All Opportunities
              <ArrowUpRight size={16} />
            </Link>
          </div>
        </ScrollReveal>

        {/* Bento Grid */}
        <div className="grid grid-cols-1 md:grid-cols-4 lg:grid-cols-6 gap-4 md:gap-5 auto-rows-[minmax(180px,auto)]">
          {displayJobs.map((job, i) => {
            // Determine bento spans based on index
            let bentoClasses = "";
            let isHero = false;

            if (i === 0) {
              bentoClasses = "md:col-span-4 lg:col-span-4 lg:row-span-2";
              isHero = true;
            } else if (i === 1 || i === 2) {
              bentoClasses = "md:col-span-2 lg:col-span-2 lg:row-span-1";
            } else {
              bentoClasses = "md:col-span-2 lg:col-span-3 lg:row-span-1";
            }

            return (
              <ScrollReveal key={job.id} delay={i * 0.1} className={bentoClasses}>
                <a
                  href={job.apply_url && job.apply_url !== "https://" ? job.apply_url : "#"}
                  target={job.apply_url && job.apply_url !== "https://" ? "_blank" : undefined}
                  rel="noreferrer"
                  className={`group relative block h-full rounded-[20px] border border-[var(--border-subtle)] overflow-hidden transition-all duration-300 hover:-translate-y-1 hover:shadow-xl ${
                    isHero ? "bg-gradient-to-br from-[var(--bg-surface)] to-[var(--green-50)] dark:to-[var(--green-900)]" : "bg-[var(--bg-surface)]"
                  }`}
                >
                  {/* Premium Hover gradient glow */}
                  <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500 bg-gradient-to-tr from-transparent via-transparent to-[var(--green-50)] dark:to-[var(--green-900)/40]" />

                  <div className={`flex flex-col h-full justify-between z-10 relative ${isHero ? "p-8 md:p-10" : "p-6"}`}>
                    
                    <div>
                      <div className="flex items-center justify-between mb-4">
                        <div className="flex items-center gap-2">
                          <span className={`text-[10px] md:text-xs font-bold px-2.5 py-1 rounded-md uppercase tracking-wide ${
                            isHero ? "text-[var(--green-800)] dark:text-[var(--green-200)] bg-white/80 dark:bg-black/40 backdrop-blur" : "text-[var(--text-secondary)] bg-[var(--bg-panel)]"
                          }`}>
                            {job.category}
                          </span>
                          {job.featured && (
                            <span className="text-[10px] md:text-xs font-bold text-[#92400E] dark:text-[#FBBF24] bg-[var(--amber-100)] dark:bg-[var(--amber-500)]/20 px-2.5 py-1 rounded-md uppercase tracking-wide">
                              Featured
                            </span>
                          )}
                        </div>
                        <div className="w-8 h-8 rounded-full bg-white/50 dark:bg-black/30 backdrop-blur border border-[var(--border-subtle)] flex items-center justify-center group-hover:bg-[var(--green-600)] group-hover:text-white group-hover:border-[var(--green-600)] transition-colors shadow-sm">
                          <ArrowUpRight size={16} />
                        </div>
                      </div>

                      <h3 className={`font-bold text-[var(--text-primary)] group-hover:text-[var(--green-600)] dark:group-hover:text-[var(--green-400)] transition-colors ${
                        isHero ? "text-2xl md:text-4xl mb-4 leading-tight" : "text-lg mb-3 leading-snug"
                      }`}>
                        {job.title}
                      </h3>
                    </div>

                    <div className={`flex flex-wrap items-center gap-x-4 gap-y-2 text-[var(--text-secondary)] ${
                      isHero ? "text-sm md:text-base mt-8" : "text-xs mt-4"
                    }`}>
                      <div className="flex items-center gap-1.5 font-medium text-[var(--text-primary)]">
                        <Briefcase size={isHero ? 16 : 14} className="text-[var(--green-600)]" />
                        {job.organization}
                      </div>
                      <div className="flex items-center gap-1.5">
                        <MapPin size={isHero ? 16 : 14} className="opacity-70" />
                        {job.location}
                      </div>
                      <div className="flex items-center gap-1.5">
                        <Clock size={isHero ? 16 : 14} className="opacity-70" />
                        {job.type}
                      </div>
                    </div>
                    
                  </div>
                </a>
              </ScrollReveal>
            );
          })}
        </div>
      </div>
    </section>
  );
}
