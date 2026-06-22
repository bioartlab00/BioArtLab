"use client";

import { useEffect } from "react";
import { fetchFoldersAndProjects } from "@/store/folders";
import { fetchNotes } from "@/store/notes";

export function SupabaseDataInitializer() {
  useEffect(() => {
    fetchFoldersAndProjects();
    fetchNotes();
  }, []);

  return null;
}
