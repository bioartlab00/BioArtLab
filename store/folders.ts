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
}

interface FolderStore {
  folders: Folder[];
  projects: Project[];

  // Folder actions
  addFolder: (name: string, parentId?: string | null) => Folder;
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
  { id: "f1", name: "Bio Practical 2024",   slug: "bio-practical-2024",   createdAt: new Date().toISOString(), isPinned: true, parentId: null },
  { id: "f2", name: "Genetics Unit",         slug: "genetics-unit",         createdAt: new Date().toISOString(), parentId: null },
  { id: "f3", name: "Exam Prep – June",      slug: "exam-prep-june",        createdAt: new Date().toISOString(), parentId: null },
  { id: "f4", name: "Ecology Field Study",   slug: "ecology-field-study",   createdAt: new Date().toISOString(), parentId: null },
];

const SEED_PROJECTS: Project[] = [
  // Bio Practical 2024
  { id: "p1", title: "Osmosis in Potato Cells – Lab Diagram",     category: "Cell Biology",  lastEdited: "2 hours ago",  thumbnail: "#E8F5E9", accent: "#4CAF50", folderId: "f1" },
  { id: "p2", title: "Photosynthesis Rate Apparatus Setup",        category: "Botany",        lastEdited: "Yesterday",    thumbnail: "#E8F0FE", accent: "#4A6CF7", folderId: "f1" },

  // Genetics Unit
  { id: "p3", title: "Meiosis vs Mitosis – Annotated Diagram",    category: "Genetics",      lastEdited: "3 days ago",   thumbnail: "#FCE4EC", accent: "#E91E63", folderId: "f2" },
  { id: "p4", title: "Mendelian Punnett Square Chart",             category: "Genetics",      lastEdited: "Last week",    thumbnail: "#F3E5F5", accent: "#9C27B0", folderId: "f2" },

  // Exam Prep
  { id: "p5", title: "Krebs Cycle – Full Pathway Map",             category: "Biochemistry",  lastEdited: "4 days ago",   thumbnail: "#FFF8E1", accent: "#FFC107", folderId: "f3" },
  { id: "p6", title: "Cell Membrane Transport Summary",            category: "Cell Biology",  lastEdited: "5 days ago",   thumbnail: "#E3F2FD", accent: "#2196F3", folderId: "f3" },

  // Ecology
  { id: "p7", title: "Food Web – Grassland Ecosystem",             category: "Ecology",       lastEdited: "2 weeks ago",  thumbnail: "#E8F5E9", accent: "#2E7D32", folderId: "f4" },

  // Unfiled
  { id: "p8", title: "Prokaryote vs Eukaryote – Quick Sketch",    category: "Cell Biology",  lastEdited: "3 weeks ago",  thumbnail: "#E8EAF6", accent: "#3F51B5", folderId: null },
];

// ============================================================
// Zustand Store
// ============================================================
export const useFolderStore = create<FolderStore>()(
  persist(
    (set, get) => ({
      folders: SEED_FOLDERS,
      projects: SEED_PROJECTS,

      addFolder: (name: string, parentId: string | null = null) => {
        const slug = toSlug(name);
        const folder: Folder = {
          id: crypto.randomUUID(),
          name,
          slug,
          createdAt: new Date().toISOString(),
          parentId,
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
      name: "bioartlab-folders-v1",
      storage: createJSONStorage(() => localStorage),
    }
  )
);
