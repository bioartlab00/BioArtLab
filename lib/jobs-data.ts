import type { JobListing } from "./types";

export const SAMPLE_JOBS: JobListing[] = [
  {
    id: "job-1",
    title: "Research Assistant — Molecular Genetics",
    organization: "Broad Institute",
    location: "Cambridge, MA",
    type: "Full-time",
    level: "Entry",
    category: "genetics",
    salary: "$65,000 - $80,000",
    tags: ["CRISPR", "PCR", "Cell Culture"],
    created_at: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
    apply_url: "#",
    status: "active",
    featured: true,
  },
  {
    id: "job-2",
    title: "Bioinformatics Scientist",
    organization: "Illumina",
    location: "San Diego, CA (Hybrid)",
    type: "Full-time",
    level: "Mid-Level",
    category: "bioinformatics",
    salary: "$120,000 - $150,000",
    tags: ["Python", "R", "NGS Data"],
    created_at: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString(),
    apply_url: "#",
    status: "active",
  }
];
