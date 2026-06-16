"use client";

import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";

// ============================================================
// Types
// ============================================================
export interface Project {
  id: string;
  title: string;
  category: string;
  lastEdited: string;
  thumbnail: string;
  accent: string;
  folderId: string | null;
}

export interface Folder {
  id: string;
  name: string;
  slug: string;
  createdAt: string;
}

interface FolderStore {
  folders: Folder[];
  projects: Project[];

  // Folder actions
  addFolder: (name: string) => Folder;
  deleteFolder: (id: string) => void;
  renameFolder: (id: string, name: string) => void;

  // Project actions
  moveProjectToFolder: (projectId: string, folderId: string | null) => void;
  addProject: (project: Omit<Project, "id">) => void;
}

// ============================================================
// Helpers
// ============================================================
function toSlug(name: string): string {
  return name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}

// ============================================================
// Seed Data
// ============================================================
const SEED_FOLDERS: Folder[] = [
  { id: "f1", name: "Cell Biology", slug: "cell-biology", createdAt: new Date().toISOString() },
  { id: "f2", name: "Genetics Assignments", slug: "genetics", createdAt: new Date().toISOString() },
  { id: "f3", name: "Research Papers", slug: "research", createdAt: new Date().toISOString() },
];

const SEED_PROJECTS: Project[] = [
  { id: "p1", title: "Cell Membrane Transport Mechanisms", category: "Cell Biology", lastEdited: "2 hours ago", thumbnail: "#E8F5E9", accent: "#4CAF50", folderId: "f1" },
  { id: "p2", title: "DNA Replication Fork Overview", category: "Genetics", lastEdited: "Yesterday", thumbnail: "#FCE4EC", accent: "#E91E63", folderId: "f2" },
  { id: "p3", title: "Krebs Cycle Interactive Diagram", category: "Biochemistry", lastEdited: "3 days ago", thumbnail: "#FFF8E1", accent: "#FFC107", folderId: null },
  { id: "p4", title: "Mitochondrial Structure", category: "Cell Biology", lastEdited: "Last week", thumbnail: "#E3F2FD", accent: "#2196F3", folderId: "f1" },
  { id: "p5", title: "Meiosis vs Mitosis Diagram", category: "Genetics", lastEdited: "2 weeks ago", thumbnail: "#F3E5F5", accent: "#9C27B0", folderId: "f2" },
  { id: "p6", title: "Prokaryote vs Eukaryote", category: "Cell Biology", lastEdited: "3 weeks ago", thumbnail: "#E8EAF6", accent: "#3F51B5", folderId: "f3" },
];

// ============================================================
// Zustand Store
// ============================================================
export const useFolderStore = create<FolderStore>()(
  persist(
    (set, get) => ({
      folders: SEED_FOLDERS,
      projects: SEED_PROJECTS,

      addFolder: (name: string) => {
        const slug = toSlug(name);
        const folder: Folder = {
          id: crypto.randomUUID(),
          name,
          slug,
          createdAt: new Date().toISOString(),
        };
        set((s) => ({ folders: [...s.folders, folder] }));
        return folder;
      },

      deleteFolder: (id: string) => {
        set((s) => ({
          folders: s.folders.filter((f) => f.id !== id),
          // Unassign projects from deleted folder
          projects: s.projects.map((p) =>
            p.folderId === id ? { ...p, folderId: null } : p
          ),
        }));
      },

      renameFolder: (id: string, name: string) => {
        const slug = toSlug(name);
        set((s) => ({
          folders: s.folders.map((f) =>
            f.id === id ? { ...f, name, slug } : f
          ),
        }));
      },

      moveProjectToFolder: (projectId: string, folderId: string | null) => {
        set((s) => ({
          projects: s.projects.map((p) =>
            p.id === projectId ? { ...p, folderId } : p
          ),
        }));
      },

      addProject: (project: Omit<Project, "id">) => {
        const newProject: Project = { ...project, id: crypto.randomUUID() };
        set((s) => ({ projects: [...s.projects, newProject] }));
      },
    }),
    {
      name: "bioartlab-folders-v1",
      storage: createJSONStorage(() => localStorage),
    }
  )
);
