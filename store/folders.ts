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
  isPinned?: boolean;
  parentId?: string | null;
  colorId?: number;
}

interface FolderStore {
  folders: Folder[];
  projects: Project[];

  // Folder actions
  addFolder: (name: string, parentId?: string | null, colorId?: number) => Folder;
  deleteFolder: (id: string) => void;
  renameFolder: (id: string, newName: string) => void;
  toggleFolderPin: (id: string) => void;
  moveFolderToFolder: (folderId: string, targetFolderId: string | null) => void;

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
  { id: "f1", name: "Genetics Lab", slug: "genetics-lab", createdAt: new Date().toISOString(), isPinned: true, parentId: null, colorId: 0 },
  { id: "f2", name: "Cell Structure", slug: "cell-structure", createdAt: new Date().toISOString(), isPinned: false, parentId: null, colorId: 1 },
  { id: "f3", name: "Microbiology", slug: "microbiology", createdAt: new Date().toISOString(), isPinned: true, parentId: null, colorId: 2 },
  { id: "f4", name: "Plant Biology", slug: "plant-biology", createdAt: new Date().toISOString(), isPinned: false, parentId: null, colorId: 3 },
  { id: "f5", name: "Human Anatomy", slug: "human-anatomy", createdAt: new Date().toISOString(), isPinned: false, parentId: null, colorId: 4 },
];

const SEED_PROJECTS: Project[] = [
  { id: "p1", title: "DNA Double Helix", category: "genetics", lastEdited: new Date().toISOString(), thumbnail: "", accent: "#ff5f6d", folderId: "f1" },
  { id: "p2", title: "CRISPR Diagram", category: "genetics", lastEdited: new Date().toISOString(), thumbnail: "", accent: "#ffc371", folderId: "f1" },
  { id: "p3", title: "Mitochondria Cross Section", category: "cell-biology", lastEdited: new Date().toISOString(), thumbnail: "", accent: "#4facfe", folderId: "f2" },
  { id: "p4", title: "Chloroplast", category: "cell-biology", lastEdited: new Date().toISOString(), thumbnail: "", accent: "#00f2fe", folderId: "f2" },
  { id: "p5", title: "Virus Structure", category: "microbiology", lastEdited: new Date().toISOString(), thumbnail: "", accent: "#a18cd1", folderId: "f3" },
  { id: "p6", title: "Bacteria Growth", category: "microbiology", lastEdited: new Date().toISOString(), thumbnail: "", accent: "#ff5f6d", folderId: "f3" },
  { id: "p7", title: "Leaf Anatomy", category: "botany", lastEdited: new Date().toISOString(), thumbnail: "", accent: "#ffc371", folderId: "f4" },
  { id: "p8", title: "Heart Chambers", category: "anatomy", lastEdited: new Date().toISOString(), thumbnail: "", accent: "#4facfe", folderId: "f5" },
];

// ============================================================
// Zustand Store
// ============================================================
export const useFolderStore = create<FolderStore>()(
  persist(
    (set, get) => ({
      folders: SEED_FOLDERS,
      projects: SEED_PROJECTS,

      addFolder: (name: string, parentId: string | null = null, colorId: number = 0) => {
        const slug = toSlug(name);
        const folder: Folder = {
          id: crypto.randomUUID(),
          name,
          slug,
          createdAt: new Date().toISOString(),
          parentId,
          colorId,
        };
        set((s) => ({ folders: [...s.folders, folder] }));
        return folder;
      },

      deleteFolder: (id: string) => {
        set((s) => {
          // Find all descendant folder IDs recursively
          const getDescendants = (folderId: string): string[] => {
            const children = s.folders.filter(f => f.parentId === folderId).map(f => f.id);
            return [...children, ...children.flatMap(childId => getDescendants(childId))];
          };
          const idsToDelete = [id, ...getDescendants(id)];

          return {
            folders: s.folders.filter((f) => !idsToDelete.includes(f.id)),
            // Also delete all projects within these folders
            projects: s.projects.filter((p) => !(p.folderId && idsToDelete.includes(p.folderId))),
          };
        });
      },

      renameFolder: (id: string, name: string) => {
        const slug = toSlug(name);
        set((s) => ({
          folders: s.folders.map((f) =>
            f.id === id ? { ...f, name, slug } : f
          ),
        }));
      },

      toggleFolderPin: (id: string) => {
        set((state) => ({
          folders: state.folders.map((f) => f.id === id ? { ...f, isPinned: !f.isPinned } : f)
        }));
      },

      moveFolderToFolder: (folderId: string, targetFolderId: string | null) => {
        set((s) => ({
          folders: s.folders.map((f) => f.id === folderId ? { ...f, parentId: targetFolderId } : f)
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
      name: "bioartlab-folders-v4",
      storage: createJSONStorage(() => localStorage),
    }
  )
);
