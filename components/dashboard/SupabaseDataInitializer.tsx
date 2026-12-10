"use client";

import { useEffect } from "react";
import { useFolderStore, fetchFoldersAndProjects, type Folder, type Project } from "@/store/folders";
import { useNotesStore, fetchNotes, type UserNote } from "@/store/notes";

interface Props {
  initialFolders?: Folder[];
  initialProjects?: any[];
  initialNotes?: UserNote[];
}

export function SupabaseDataInitializer({ initialFolders, initialProjects, initialNotes }: Props) {
  useEffect(() => {
    // If server pre-fetched data is available, hydrate immediately without a round trip
    if (initialFolders && initialProjects) {
      const projects: Project[] = initialProjects.map((p: any) => ({
        id: p.id,
        title: p.title,
        category: p.category || "general",
        lastEdited: p.updatedAt || new Date().toISOString(),
        thumbnail: p.thumbnail || "",
        accent: p.accent || "#4CAF50",
        folderId: p.folderId || null,
      }));
      useFolderStore.setState({ folders: initialFolders, projects });
    } else {
      fetchFoldersAndProjects();
    }

    if (initialNotes) {
      useNotesStore.setState({ notes: initialNotes, isLoaded: true });
    } else {
      fetchNotes();
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return null;
}
