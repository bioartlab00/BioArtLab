import { Metadata } from "next";
import { JobsClient } from "@/components/jobs/JobsClient";

export const metadata: Metadata = {
  title: "BioScience Careers & Jobs | BioArtLab",
  description: "Discover life science, biotech, and academic research job opportunities updated regularly.",
  alternates: {
    canonical: "/jobs",
  },
  openGraph: {
    title: "BioScience Careers & Jobs | BioArtLab",
    description: "Discover life science, biotech, and academic research opportunities.",
    url: "https://bioartlabs.com/jobs",
    type: "website",
    images: [{ url: "/Logo/BioArtlab.png", width: 1200, height: 630, alt: "BioArtLab Careers" }],
  },
  twitter: {
    card: "summary_large_image",
    images: ["/Logo/BioArtlab.png"],
  },
};

export default function JobsPage() {
  return <JobsClient />;
}
