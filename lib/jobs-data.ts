import type { JobListing } from "./types";

export const SAMPLE_JOBS: JobListing[] = [
  {
    id: "job-1",
    title: "Research Assistant — Molecular Genetics",
    organization: "Broad Institute",
    location: "Cambridge, MA",
    type: "Full-time",
    category: "genetics",
    postedAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
    url: "#",
    featured: true,
  },
  {
    id: "job-2",
    title: "Bioinformatics Scientist",
    organization: "Illumina",
    location: "San Diego, CA (Hybrid)",
    type: "Full-time",
    category: "bioinformatics",
    postedAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString(),
    url: "#",
  },
  {
    id: "job-3",
    title: "Postdoctoral Fellowship in Plant Biology",
    organization: "Max Planck Institute",
    location: "Tübingen, Germany",
    type: "Fellowship",
    category: "botany",
    postedAt: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString(),
    url: "#",
    featured: true,
  },
  {
    id: "job-4",
    title: "Clinical Microbiologist",
    organization: "Mayo Clinic",
    location: "Rochester, MN",
    type: "Full-time",
    category: "microbiology",
    postedAt: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000).toISOString(),
    url: "#",
  },
  {
    id: "job-5",
    title: "Senior Research Associate - Immunology",
    organization: "Genentech",
    location: "South San Francisco, CA",
    type: "Full-time",
    category: "cell-biology",
    postedAt: new Date(Date.now() - 12 * 24 * 60 * 60 * 1000).toISOString(),
    url: "#",
  },
];

export function getRecentJobs(limit = 5): JobListing[] {
  return SAMPLE_JOBS.slice(0, limit);
}
