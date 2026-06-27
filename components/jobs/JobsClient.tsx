"use client";

import { useState, useMemo, useEffect } from "react";
import Link from "next/link";
import { JobListing, JobLevel } from "@/lib/types";
import { MapPin, Briefcase, Clock, ArrowUpRight, Search, Filter, ExternalLink } from "lucide-react";
import { ScrollReveal } from "@/components/ui/ScrollReveal";
import { createClient } from "@/utils/supabase/client";

const LOCATIONS = ["All", "Remote", "Hybrid", "Onsite"];
const JOB_TYPES = ["All", "Full-time", "Part-time", "Contract", "Internship", "Fellowship"];
const LEVELS = ["All", "Entry", "Mid-Level", "Senior", "Principal", "Academic"];

function PremiumSearchBar({ value, onChange, placeholder }: { value: string; onChange: (v: string) => void; placeholder: string }) {
  return (
    <div className="w-full max-w-2xl mx-auto relative z-20">
      <style dangerouslySetInnerHTML={{
        __html: `
        .uiverse-container {
          position: relative;
          background: linear-gradient(135deg, #c2d6c4 0%, #a8c4ac 100%);
          border-radius: 100px;
          padding: 8px;
          width: 100%;
          z-index: 0;
        }
        .uiverse-search-container {
          position: relative;
          width: 100%;
          border-radius: 50px;
          background: linear-gradient(135deg, #e8f0e9 0%, #d5e5d7 100%);
          padding: 5px;
          display: flex;
          align-items: center;
        }
        .uiverse-search-container::after, .uiverse-search-container::before {
          content: "";
          width: 100%;
          height: 100%;
          border-radius: inherit;
          position: absolute;
        }
        .uiverse-search-container::before {
          top: -1px;
          left: -1px;
          background: linear-gradient(0deg, #e8f0e9 0%, #ffffff 100%);
          z-index: -1;
        }
        .uiverse-search-container::after {
          bottom: -1px;
          right: -1px;
          background: linear-gradient(0deg, #9bb89f 0%, #c2d6c4 100%);
          box-shadow: rgba(100, 140, 105, 0.4) 3px 3px 5px 0px, rgba(100, 140, 105, 0.4) 5px 5px 20px 0px;
          z-index: -2;
        }
        .uiverse-input {
          padding: 12px 20px;
          width: 100%;
          background: transparent;
          border: none;
          color: #2D6A4F;
          font-size: 16px;
          font-weight: 500;
          border-radius: 50px;
        }
        .uiverse-input::placeholder { color: #729c7d; }
        .uiverse-input:focus { outline: none; }
        .uiverse-search__icon {
          width: 44px;
          height: 44px;
          flex-shrink: 0;
          border-left: 2px solid white;
          border-top: 3px solid transparent;
          border-bottom: 3px solid transparent;
          border-radius: 50%;
          padding: 10px;
          margin-right: 5px;
          margin-left: 5px;
          transition: all 0.2s ease;
        }
        .uiverse-search__icon path { fill: white; }
      `}} />
      <div className="uiverse-container shadow-md">
        <div className="uiverse-search-container">
          <input
            className="uiverse-input"
            type="text"
            placeholder={placeholder}
            value={value}
            onChange={(e) => onChange(e.target.value)}
          />
          <svg viewBox="0 0 24 24" className="uiverse-search__icon">
            <g>
              <path d="M21.53 20.47l-3.66-3.66C19.195 15.24 20 13.214 20 11c0-4.97-4.03-9-9-9s-9 4.03-9 9 4.03 9 9 9c2.215 0 4.24-.804 5.808-2.13l3.66 3.66c.147.146.34.22.53.22s.385-.073.53-.22c.295-.293.295-.767.002-1.06zM3.5 11c0-4.135 3.365-7.5 7.5-7.5s7.5 3.365 7.5 7.5-3.365 7.5-7.5 7.5-7.5-3.365-7.5-7.5z" />
            </g>
          </svg>
        </div>
      </div>
    </div>
  );
}

export function JobsClient() {
  const [jobs, setJobs] = useState<JobListing[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [locationFilter, setLocationFilter] = useState("All");
  const [typeFilter, setTypeFilter] = useState("All");
  const [levelFilter, setLevelFilter] = useState("All");

  useEffect(() => {
    async function fetchJobs() {
      const supabase = createClient();
      const { data, error } = await supabase.from('jobs').select('*').eq('status', 'active').order('created_at', { ascending: false });
      if (!error && data) {
        setJobs(data as JobListing[]);
      }
      setLoading(false);
    }
    fetchJobs();
  }, []);

  const filteredJobs = useMemo(() => {
    return jobs.filter((job) => {
      // Search
      const searchMatch = 
        job.title.toLowerCase().includes(search.toLowerCase()) || 
        job.organization.toLowerCase().includes(search.toLowerCase()) ||
        (job.tags && job.tags.some(tag => tag.toLowerCase().includes(search.toLowerCase())));

      // Location Filter (fuzzy match Remote/Hybrid)
      let locationMatch = true;
      if (locationFilter === "Remote") {
        locationMatch = job.location.toLowerCase().includes("remote");
      } else if (locationFilter === "Hybrid") {
        locationMatch = job.location.toLowerCase().includes("hybrid");
      } else if (locationFilter === "Onsite") {
        locationMatch = !job.location.toLowerCase().includes("remote") && !job.location.toLowerCase().includes("hybrid");
      }

      // Type Filter
      const typeMatch = typeFilter === "All" || job.type === typeFilter;

      // Level Filter
      const levelMatch = levelFilter === "All" || job.level === levelFilter;

      return searchMatch && locationMatch && typeMatch && levelMatch;
    });
  }, [jobs, search, locationFilter, typeFilter, levelFilter]);

  return (
    <div className="min-h-screen bg-[var(--bg-base)] pb-24">
      {/* Hero Section */}
      <section className="pt-32 pb-16 px-6 relative overflow-hidden bg-[var(--bg-panel)] border-b border-[var(--border-subtle)]">
        {/* Subtle background glow */}
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[800px] h-[400px] bg-[var(--green-600)] opacity-[0.03] blur-[120px] pointer-events-none rounded-full" />
        
        <div className="container-base max-w-5xl mx-auto relative z-10 text-center">
          <p className="text-sm font-bold uppercase tracking-widest text-[var(--green-600)] mb-4">BioArtLab Careers</p>
          <h1 className="text-4xl md:text-6xl font-serif text-[var(--text-primary)] mb-6 leading-tight">
            Find Your Next Breakthrough
          </h1>
          <p className="text-lg md:text-xl text-[var(--text-secondary)] max-w-2xl mx-auto mb-10">
            Discover opportunities across academia, biotech, and industry. Curated roles for modern scientists.
          </p>
          
          {/* Main Search Bar */}
          <PremiumSearchBar 
            value={search} 
            onChange={setSearch} 
            placeholder="Search by title, company, or keyword (e.g. CRISPR)" 
          />
        </div>
      </section>

      {/* Main Content Area */}
      <section className="py-12 px-6">
        <div className="container-base max-w-5xl mx-auto">
          
          {/* Filters Bar */}
          <div className="flex flex-col md:flex-row gap-4 mb-10 pb-6 border-b border-[var(--border-subtle)]">
            <div className="flex items-center gap-2 text-[var(--text-primary)] font-semibold mr-4">
              <Filter size={18} />
              <span>Filters</span>
            </div>
            
            <div className="flex flex-wrap gap-3 w-full">
              <select 
                value={typeFilter}
                onChange={(e) => setTypeFilter(e.target.value)}
                className="h-10 px-4 rounded-full border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-primary)] text-sm font-medium focus:outline-none focus:ring-2 focus:ring-[var(--green-400)] cursor-pointer"
              >
                <option value="All">Job Type</option>
                {JOB_TYPES.slice(1).map(type => <option key={type} value={type}>{type}</option>)}
              </select>

              <select 
                value={locationFilter}
                onChange={(e) => setLocationFilter(e.target.value)}
                className="h-10 px-4 rounded-full border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-primary)] text-sm font-medium focus:outline-none focus:ring-2 focus:ring-[var(--green-400)] cursor-pointer"
              >
                <option value="All">Location</option>
                {LOCATIONS.slice(1).map(loc => <option key={loc} value={loc}>{loc}</option>)}
              </select>

              <select 
                value={levelFilter}
                onChange={(e) => setLevelFilter(e.target.value)}
                className="h-10 px-4 rounded-full border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-primary)] text-sm font-medium focus:outline-none focus:ring-2 focus:ring-[var(--green-400)] cursor-pointer"
              >
                <option value="All">Experience Level</option>
                {LEVELS.slice(1).map(level => <option key={level} value={level}>{level}</option>)}
              </select>
            </div>
          </div>

          {/* Results Header */}
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl font-bold text-[var(--text-primary)]">
              {loading ? 'Loading...' : `${filteredJobs.length} ${filteredJobs.length === 1 ? 'Opportunity' : 'Opportunities'}`}
            </h2>
          </div>

          {/* Jobs List */}
          {loading ? (
             <div className="flex justify-center p-12">
               <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-[var(--green-600)]"></div>
             </div>
          ) : filteredJobs.length > 0 ? (
            <div className="flex flex-col gap-4">
              {filteredJobs.map((job, index) => (
                <ScrollReveal key={job.id} delay={index * 0.05}>
                  <a 
                    href={job.apply_url && job.apply_url !== "https://" ? job.apply_url : "#"}
                    target={job.apply_url && job.apply_url !== "https://" ? "_blank" : undefined}
                    rel="noreferrer"
                    className="group block bg-[var(--bg-surface)] border border-[var(--border-subtle)] rounded-2xl p-6 transition-all duration-300 hover:shadow-lg hover:border-[var(--green-400)] hover:-translate-y-1"
                  >
                    <div className="flex flex-col lg:flex-row gap-6 justify-between">
                      {/* Left Side: Main Info */}
                      <div className="flex-1">
                        <div className="flex items-center gap-3 mb-2">
                          <h3 className="text-xl font-bold text-[var(--text-primary)] group-hover:text-[var(--green-600)] transition-colors">
                            {job.title}
                          </h3>
                          {job.featured && (
                            <span className="text-[10px] font-bold text-[#92400E] dark:text-[#FBBF24] bg-[var(--amber-100)] dark:bg-[var(--amber-500)]/20 px-2 py-0.5 rounded uppercase tracking-wide">
                              Featured
                            </span>
                          )}
                        </div>
                        
                        <div className="flex items-center gap-2 mb-4 text-sm font-medium text-[var(--text-secondary)]">
                          <span className="text-[var(--green-600)]">{job.organization}</span>
                          <span className="w-1 h-1 rounded-full bg-[var(--border-subtle)]" />
                          <span className="text-[var(--text-primary)]">{job.salary}</span>
                        </div>
                        
                        <div className="flex flex-wrap items-center gap-4 text-xs md:text-sm text-[var(--text-muted)] mb-3">
                          <div className="flex items-center gap-1.5">
                            <MapPin size={14} />
                            {job.location}
                          </div>
                          <div className="flex items-center gap-1.5">
                            <Briefcase size={14} />
                            {job.type} ({job.level})
                          </div>
                        </div>

                        {job.description && (
                          <p className="text-sm text-[var(--text-secondary)] line-clamp-2 mb-4 leading-relaxed">
                            {job.description}
                          </p>
                        )}

                        {/* Tags */}
                        <div className="flex flex-wrap gap-2">
                          {job.tags && job.tags.map(tag => (
                            <span key={tag} className="text-[10px] md:text-xs font-semibold px-2.5 py-1 rounded-md bg-[var(--bg-base)] border border-[var(--border-muted)] text-[var(--text-secondary)]">
                              {tag}
                            </span>
                          ))}
                        </div>
                      </div>

                      {/* Right Side: Meta / Action */}
                      <div className="flex flex-row lg:flex-col justify-between items-end lg:w-48 shrink-0">
                        <div className="flex items-center gap-1.5 text-xs text-[var(--text-muted)]">
                          <Clock size={12} />
                          {new Date(job.created_at).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}
                        </div>
                        <div className="flex items-center gap-3 mt-auto">
                          <span className="text-sm font-bold text-[var(--green-600)] group-hover:underline">Apply Now</span>
                          <div className="w-10 h-10 rounded-full bg-[var(--bg-base)] border border-[var(--border-subtle)] flex items-center justify-center group-hover:bg-[var(--green-600)] group-hover:text-white group-hover:border-[var(--green-600)] transition-colors">
                            <ExternalLink size={16} />
                          </div>
                        </div>
                      </div>
                    </div>
                  </a>
                </ScrollReveal>
              ))}
            </div>
          ) : (
            <div className="text-center py-20 bg-[var(--bg-surface)] rounded-2xl border border-[var(--border-subtle)] border-dashed">
              <div className="w-16 h-16 rounded-full bg-[var(--bg-base)] flex items-center justify-center mx-auto mb-4 text-[var(--text-muted)]">
                <Search size={24} />
              </div>
              <h3 className="text-xl font-bold text-[var(--text-primary)] mb-2">No jobs found</h3>
              <p className="text-[var(--text-secondary)] max-w-md mx-auto mb-6">
                We couldn't find any positions matching your current filters. Try adjusting your search or clearing the filters.
              </p>
              <button 
                onClick={() => {
                  setSearch("");
                  setLocationFilter("All");
                  setTypeFilter("All");
                  setLevelFilter("All");
                }}
                className="px-6 py-2 bg-[var(--green-600)] text-white font-semibold rounded-full hover:bg-[var(--green-700)] transition-colors"
              >
                Clear Filters
              </button>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
