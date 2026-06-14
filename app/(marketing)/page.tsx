import type { Metadata } from "next";
import { HeroSlider } from "@/components/home/HeroSlider";
import { SocialProofStrip } from "@/components/home/SocialProofStrip";
import { FeaturesBento } from "@/components/home/FeaturesBento";
import { CategoryGrid } from "@/components/home/CategoryGrid";
import { Testimonials } from "@/components/home/Testimonials";
import { JobFeedPreview } from "@/components/home/JobFeedPreview";
import { FinalCTA } from "@/components/home/FinalCTA";

export const metadata: Metadata = {
  title: "BioArtLab | Life Science Figure Maker & Biology Notes",
  description:
    "BioArtLab is the #1 free Life Science Figure Maker. Create publication-ready scientific diagrams, explore curated biology notes across 11 disciplines, and build your ideas on an infinite scientific canvas.",
  keywords: [
    "Life Science Figure Maker",
    "Biology Diagram Tool",
    "Scientific Figure Software",
    "Biology Notes Online",
    "Scientific Canvas",
    "BioArtLab",
    "Research Figure Creator",
    "Publication Ready Diagrams",
    "Biology Study Notes",
    "Molecular Biology Figures",
  ],
  openGraph: {
    title: "BioArtLab | Life Science Figure Maker & Biology Notes",
    description:
      "The premium free workspace for life science researchers and students. Create scientific figures, explore biology notes, and build on an infinite canvas.",
    type: "website",
    siteName: "BioArtLab",
  },
  twitter: {
    card: "summary_large_image",
    title: "BioArtLab | Life Science Figure Maker",
    description:
      "Create publication-ready scientific figures and explore curated biology notes — completely free.",
  },
  robots: {
    index: true,
    follow: true,
    googleBot: { index: true, follow: true },
  },
};

// JSON-LD structured data
const jsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "WebSite",
      name: "BioArtLab",
      url: "https://bioartlab.com",
      description:
        "Free life science figure maker and biology notes platform for researchers and students.",
      potentialAction: {
        "@type": "SearchAction",
        target: "https://bioartlab.com/notes?q={search_term_string}",
        "query-input": "required name=search_term_string",
      },
    },
    {
      "@type": "SoftwareApplication",
      name: "BioArtLab Figure Studio",
      applicationCategory: "EducationApplication",
      operatingSystem: "Web",
      offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
      aggregateRating: {
        "@type": "AggregateRating",
        ratingValue: "4.9",
        ratingCount: "248",
        bestRating: "5",
      },
    },
  ],
};

export default function HomePage() {
  return (
    <>
      {/* JSON-LD */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      <main className="flex flex-col w-full">
        {/* 1. Hero — dark, full-viewport */}
        <HeroSlider />

        {/* 2. Social Proof Strip — animated stats + trusted-by */}
        <SocialProofStrip />

        {/* 3. Features Bento — three product pillars */}
        <FeaturesBento />

        {/* 4. Category Grid — 11 biology disciplines */}
        <CategoryGrid />

        {/* 5. Testimonials — review cards from researchers */}
        <Testimonials />

        {/* 6. Science Job Feed — live roles */}
        <JobFeedPreview />

        {/* 7. Final CTA — dark, matches hero */}
        <FinalCTA />
      </main>
    </>
  );
}
