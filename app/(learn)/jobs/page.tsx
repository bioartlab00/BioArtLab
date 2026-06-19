import { Metadata } from "next";
import { JobsClient } from "@/components/jobs/JobsClient";

export const metadata: Metadata = {
  title: "BioScience Careers | BioArtLab",
  description: "Discover the best opportunities across academia and industry. Listings updated daily.",
};

export default function JobsPage() {
  return <JobsClient />;
}
