import { createClient } from "@/utils/supabase/server";
import { redirect } from "next/navigation";
import { SupabaseDataInitializer } from "@/components/dashboard/SupabaseDataInitializer";

export default async function StudioLayout({ children }: { children: React.ReactNode }) {
  // Auth check: redirect to login if not signed in
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) {
    redirect("/login");
  }

  // Prefetch folders + projects from Supabase so the store is hydrated before paint
  const [foldersRes, projectsRes] = await Promise.all([
    supabase.from("folders").select("*").order("created_at", { ascending: true }),
    supabase.from("projects").select("id, title, folder_id, thumbnail_url, accent_color, updated_at").order("updated_at", { ascending: false }),
  ]);

  const initialFolders = (foldersRes.data || []).map((f: any) => ({
    id: f.id,
    name: f.name,
    slug: f.slug || f.name?.toLowerCase().replace(/\s+/g, "-") || f.id,
    createdAt: f.created_at,
    isPinned: f.is_pinned || false,
    parentId: f.parent_id || null,
    colorId: f.color_id || 0,
  }));

  const initialProjects = (projectsRes.data || []).map((p: any) => ({
    id: p.id,
    title: p.title,
    category: "general",
    updatedAt: p.updated_at,
    thumbnail: p.thumbnail_url || "",
    accent: p.accent_color || "#4CAF50",
    folderId: p.folder_id || null,
  }));

  return (
    // Full screen, no navbar, no sidebar — studio is isolated
    <div className="fixed inset-0 flex flex-col overflow-hidden">
      {/* Hydrate Zustand store with server data before any client render */}
      <SupabaseDataInitializer
        initialFolders={initialFolders}
        initialProjects={initialProjects}
      />
      {children}
    </div>
  );
}

