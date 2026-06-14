import Link from "next/link";
import { getRecentJobs } from "@/lib/jobs-data";
import { MapPin, Briefcase, Clock, ChevronRight } from "lucide-react";
import { ScrollReveal } from "@/components/ui/ScrollReveal";

export function JobFeedPreview() {
  const jobs = getRecentJobs(3);

  return (
    <section className="section bg-[var(--bg-panel)] border-b border-[var(--border-subtle)]">
      <div className="container-base max-w-5xl">
        <ScrollReveal>
          <div className="text-center mb-12">
            <p className="text-xs font-bold uppercase tracking-widest text-[var(--amber-500)] mb-3">Live Feed</p>
            <h2 className="text-section mb-4">Scientific Job Board</h2>
            <p className="text-body max-w-xl mx-auto">
              Discover opportunities across academia and industry. Listings updated daily.
            </p>
          </div>
        </ScrollReveal>

        <div className="flex flex-col gap-4">
          {jobs.map((job, i) => (
            <ScrollReveal key={job.id} delay={i * 0.08}>
              <Link
                href={job.url}
                className="group block bg-white p-5 rounded-2xl border border-[var(--border-subtle)] hover:border-[var(--green-400)] hover:shadow-md transition-all duration-200"
              >
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-2">
                      <span className="text-xs font-bold text-[var(--green-800)] bg-[var(--green-50)] px-2 py-0.5 rounded uppercase tracking-wide">
                        {job.category}
                      </span>
                      {job.featured && (
                        <span className="text-xs font-bold text-[#92400E] bg-[var(--amber-100)] px-2 py-0.5 rounded uppercase tracking-wide">
                          Featured
                        </span>
                      )}
                    </div>
                    <h3 className="text-lg font-bold text-[var(--text-primary)] group-hover:text-[var(--green-800)] transition-colors mb-2">
                      {job.title}
                    </h3>
                    <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-sm text-[var(--text-secondary)]">
                      <div className="flex items-center gap-1.5 font-medium">
                        <Briefcase size={14} className="text-[var(--text-muted)]" />
                        {job.organization}
                      </div>
                      <div className="flex items-center gap-1.5">
                        <MapPin size={14} className="text-[var(--text-muted)]" />
                        {job.location}
                      </div>
                      <div className="flex items-center gap-1.5">
                        <Clock size={14} className="text-[var(--text-muted)]" />
                        {job.type}
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 md:pl-4 md:border-l border-[var(--border-subtle)]">
                    <span className="text-sm font-semibold text-[var(--text-primary)] group-hover:text-[var(--green-800)] transition-colors">
                      View Role
                    </span>
                    <div className="w-8 h-8 rounded-full bg-[var(--bg-panel)] flex items-center justify-center group-hover:bg-[var(--green-50)] group-hover:text-[var(--green-800)] transition-colors">
                      <ChevronRight size={16} />
                    </div>
                  </div>
                </div>
              </Link>
            </ScrollReveal>
          ))}
        </div>

        <ScrollReveal delay={0.2}>
          <div className="mt-10 text-center">
            <Link href="/jobs" className="btn btn-secondary bg-white hover:bg-[var(--green-50)]">
              View All Opportunities
            </Link>
          </div>
        </ScrollReveal>
      </div>
    </section>
  );
}
