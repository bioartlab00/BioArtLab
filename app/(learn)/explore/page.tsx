import type { Metadata } from "next";
import { createClient } from "@/utils/supabase/server";
import { ExploreClient } from "@/components/explore/ExploreClient";

export const metadata: Metadata = {
  title: "Explore Biology Resources",
  description:
    "Browse biology study notes, PPT slide exports, the interactive figure canvas, and bioscience careers — free without signing up.",
  alternates: {
    canonical: "/explore",
  },
  openGraph: {
    title: "Explore Biology Resources | BioArtLab",
    description:
      "Browse biology notes, figure studio canvas, PPT exports, and science jobs — free to explore.",
    url: "https://bioartlabs.com/explore",
    type: "website",
    images: [{ url: "/Logo/BioArtlab.png", width: 1200, height: 630, alt: "BioArtLab Explore" }],
  },
  twitter: {
    card: "summary_large_image",
    images: ["/Logo/BioArtlab.png"],
  },
};

export default async function ExplorePage() {
  let isSignedIn = false;
  try {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();
    isSignedIn = !!user;
  } catch {
    isSignedIn = false;
  }

  return <ExploreClient isSignedIn={isSignedIn} />;
}
