import type { Metadata } from "next";
import { HeroSlider } from "@/components/home/HeroSlider";
import { UseCaseTabs } from "@/components/home/UseCaseTabs";
import { CategoryGrid } from "@/components/home/CategoryGrid";
import { JobFeedPreview } from "@/components/home/JobFeedPreview";
import { FinalCTA } from "@/components/home/FinalCTA";
import { Testimonials } from "@/components/home/Testimonials";

export const metadata: Metadata = {
  title: "BioArtLab | Free Biology Figure Maker, Canvas & Study Notes",
  description:
    "BioArtLab is the free life science figure maker and biology study workspace. Create publication-ready diagrams with 2,700+ BioIcons, explore biology notes across 12 disciplines, and export to PNG, PDF, and PPT.",
  keywords: [
    "Life Science Figure Maker",
    "Free BioRender Alternative",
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
  alternates: {
    canonical: "/",
  },
  openGraph: {
    title: "BioArtLab | Free Biology Figure Maker, Canvas & Study Notes",
    description:
      "Create publication-ready scientific figures with 2,700+ BioIcons, explore curated biology notes, and export to PNG, PDF, and PPTX — completely free.",
    url: "https://bioartlabs.com",
    type: "website",
    siteName: "BioArtLab",
    images: [
      {
        url: "/Logo/BioArtlab.png",
        width: 1200,
        height: 630,
        alt: "BioArtLab — Where Biology Meets Art",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "BioArtLab | Free Biology Figure Maker & Canvas",
    description:
      "Create publication-ready scientific figures and explore curated biology notes — completely free.",
    images: ["/Logo/BioArtlab.png"],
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
      "@type": "Organization",
      name: "BioArtLab",
      url: "https://bioartlabs.com",
      logo: "https://bioartlabs.com/Logo/BioArtlab.png",
    },
    {
      "@type": "WebSite",
      name: "BioArtLab",
      url: "https://bioartlabs.com",
      description:
        "Free life science figure maker, scientific canvas, and biology notes platform for researchers and students.",
      potentialAction: {
        "@type": "SearchAction",
        target: "https://bioartlabs.com/notes?q={search_term_string}",
        "query-input": "required name=search_term_string",
      },
    },
    {
      "@type": "SoftwareApplication",
      name: "BioArtLab Figure Studio",
      url: "https://bioartlabs.com/studio/new",
      applicationCategory: "EducationalApplication",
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

        {/* 2. Use-Case Tabs — Premium SaaS Workflow alternative */}
        <UseCaseTabs />

        {/* 4. Category Grid — 11 biology disciplines */}
        <CategoryGrid />


        {/* 6. Science Job Feed — live roles */}
        <JobFeedPreview />
        <Testimonials />

        {/* 7. Final CTA — dark, matches hero */}
        <FinalCTA />
      </main>
    </>
  );
}
