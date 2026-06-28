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
  addFolder: (name: string, parentId?: string | null, colorId?: number) => Promise<Folder>;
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

import { createClient } from "@/utils/supabase/client";

// ============================================================
// Zustand Store
// ============================================================
export const useFolderStore = create<FolderStore>()(
  (set, get) => ({
    folders: [],
    projects: [],

    // ─── Actions ───

    addFolder: async (name: string, parentId: string | null = null, colorId: number = 0) => {
      const slug = toSlug(name);
      
      const id = crypto.randomUUID();
      const newFolder: Folder = { id, name, slug, createdAt: new Date().toISOString(), parentId, colorId };
      set((s) => ({ folders: [...s.folders, newFolder] }));

      const supabase = createClient();
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return newFolder;

      await supabase.from('folders').insert({
        id, // Use client-generated UUID
        user_id: user.id,
        name,
        slug,
        parent_id: parentId,
        color_id: colorId,
        is_pinned: false
      });

      return newFolder;
    },

    deleteFolder: async (id: string) => {
      // Optimistic
      set((s) => {
        const getDescendants = (folderId: string): string[] => {
          const children = s.folders.filter(f => f.parentId === folderId).map(f => f.id);
          return [...children, ...children.flatMap(childId => getDescendants(childId))];
        };
        const idsToDelete = [id, ...getDescendants(id)];
        return {
          folders: s.folders.filter((f) => !idsToDelete.includes(f.id)),
          projects: s.projects.filter((p) => !(p.folderId && idsToDelete.includes(p.folderId))),
        };
      });

      const supabase = createClient();
      await supabase.from('folders').delete().eq('id', id);
    },

    renameFolder: async (id: string, name: string) => {
      const slug = toSlug(name);
      set((s) => ({ folders: s.folders.map((f) => f.id === id ? { ...f, name, slug } : f) }));
      const supabase = createClient();
      await supabase.from('folders').update({ name, slug }).eq('id', id);
    },

    toggleFolderPin: async (id: string) => {
      const folder = get().folders.find(f => f.id === id);
      if (!folder) return;
      const newPin = !folder.isPinned;
      set((state) => ({ folders: state.folders.map((f) => f.id === id ? { ...f, isPinned: newPin } : f) }));
      const supabase = createClient();
      await supabase.from('folders').update({ is_pinned: newPin }).eq('id', id);
    },

    moveFolderToFolder: async (folderId: string, targetFolderId: string | null) => {
      set((s) => ({ folders: s.folders.map((f) => f.id === folderId ? { ...f, parentId: targetFolderId } : f) }));
      const supabase = createClient();
      await supabase.from('folders').update({ parent_id: targetFolderId }).eq('id', folderId);
    },

    moveProjectToFolder: async (projectId: string, folderId: string | null) => {
      set((s) => ({ projects: s.projects.map((p) => p.id === projectId ? { ...p, folderId } : p) }));
      const supabase = createClient();
      await supabase.from('projects').update({ folder_id: folderId }).eq('id', projectId);
    },

    addProject: async (project: Omit<Project, "id">) => {
      const id = crypto.randomUUID();
      const newProject: Project = { ...project, id };
      set((s) => ({ projects: [...s.projects, newProject] }));

      const supabase = createClient();
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      await supabase.from('projects').insert({
        id, // Use client-generated UUID
        user_id: user.id,
        folder_id: project.folderId,
        title: project.title,
        thumbnail_url: project.thumbnail,
        accent_color: project.accent,
        category_id: project.category,
      });
    },
  })
);

// We will add a fetch function to be called from a global Provider or root layout
export const fetchFoldersAndProjects = async () => {
  const supabase = createClient();

  const [foldersRes, projectsRes] = await Promise.all([
    supabase.from('folders').select('*').order('created_at', { ascending: true }),
    supabase.from('projects').select('*').order('updated_at', { ascending: false })
  ]);

  if (foldersRes.data && projectsRes.data) {
    const folders: Folder[] = foldersRes.data.map(f => ({
      id: f.id,
      name: f.name,
      slug: f.slug,
      createdAt: f.created_at,
      isPinned: f.is_pinned,
      parentId: f.parent_id,
      colorId: f.color_id || 0,
    }));

    const projects: Project[] = projectsRes.data.map(p => ({
      id: p.id,
      title: p.title,
      category: p.category_id || "general",
      lastEdited: p.updated_at,
      thumbnail: p.thumbnail_url || "",
      accent: p.accent_color || "#ffffff",
      folderId: p.folder_id,
    }));

    useFolderStore.setState({ folders, projects });
  }
};
