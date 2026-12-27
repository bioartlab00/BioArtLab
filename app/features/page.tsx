import type { Metadata } from "next";
import { FeaturesClient } from "@/components/features/FeaturesClient";

export const metadata: Metadata = {
  title: "Features | BioArtLab — Life Science Toolkit",
  description:
    "Explore everything BioArtLab offers: an infinite scientific canvas with 2,700+ BioIcons, curated biology notes across 12 disciplines, and PNG, PDF & PowerPoint exports.",
  keywords: [
    "BioArtLab features",
    "scientific figure maker",
    "biology notes",
    "life science canvas",
    "biology diagram tool",
    "export biology notes to ppt",
  ],
  alternates: {
    canonical: "/features",
  },
  openGraph: {
    title: "Features | BioArtLab",
    description: "The complete life science toolkit — canvas, 2,700+ BioIcons, notes, and exports. All free.",
    url: "https://bioartlabs.com/features",
    type: "website",
    images: [{ url: "/Logo/BioArtlab.png", width: 1200, height: 630, alt: "BioArtLab Features" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Features | BioArtLab",
    description: "The complete life science toolkit — canvas, 2,700+ BioIcons, notes, and exports. All free.",
    images: ["/Logo/BioArtlab.png"],
  },
};

export default function FeaturesPage() {
  return <FeaturesClient />;
}
