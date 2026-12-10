import type { Metadata } from "next";
import { createClient } from "@/utils/supabase/server";
import { ExploreClient } from "@/components/explore/ExploreClient";

export const metadata: Metadata = {
  title: "Explore Resources",
  description:
    "Browse biology study notes, presentation decks, scientific posters, interactive canvas diagrams, and bioscience careers — free without signing up.",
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
