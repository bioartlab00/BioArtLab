import type { Metadata } from "next";
import { FeaturesClient } from "@/components/features/FeaturesClient";

export const metadata: Metadata = {
  title: "Features | BioArtLab — Life Science Toolkit",
  description:
    "Explore everything BioArtLab offers: an infinite scientific canvas, curated biology notes across 11 disciplines, a 500+ figure library, and publication-ready exports. Built for researchers and students.",
  keywords: ["BioArtLab features", "scientific figure maker", "biology notes", "life science canvas", "biology diagram tool"],
  openGraph: {
    title: "Features | BioArtLab",
    description: "The complete life science toolkit — canvas, notes, library, and exports. All free.",
    type: "website",
  },
};

export default function FeaturesPage() {
  return <FeaturesClient />;
}
