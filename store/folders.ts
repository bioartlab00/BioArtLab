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
  { id: "f1", name: "Demo Workspace", slug: "demo-workspace", createdAt: new Date().toISOString(), isPinned: true, parentId: null },
];

const SEED_PROJECTS: Project[] = [];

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
      name: "bioartlab-folders-v2",
      storage: createJSONStorage(() => localStorage),
    }
  )
);
