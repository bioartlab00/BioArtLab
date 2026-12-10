import { createClient } from "@/utils/supabase/server";
import { redirect } from "next/navigation";
import { DashboardSidebar } from "@/components/dashboard/DashboardSidebar";
import { DashboardMobileNav } from "@/components/dashboard/DashboardMobileNav";
import { SupabaseDataInitializer } from "@/components/dashboard/SupabaseDataInitializer";

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  // PREFETCH LIGHTWEIGHT DASHBOARD METADATA ON SERVER (excludes heavy shapes & note content blobs)
  const [foldersRes, projectsRes, notesRes] = await Promise.all([
    supabase
      .from('folders')
      .select('id, name, slug, color_id, parent_id, created_at, is_pinned')
      .eq('user_id', user.id)
      .order('created_at', { ascending: false }),
    supabase
      .from('projects')
      .select('id, title, thumbnail_url, accent_color, updated_at, folder_id')
      .eq('user_id', user.id)
      .order('updated_at', { ascending: false }),
    supabase
      .from('notes')
      .select('id, slug, title, category_slug, tags, cover_emoji, created_at, updated_at, word_count, reading_time_min, publish_status, folder_id')
      .eq('user_id', user.id)
      .order('updated_at', { ascending: false }),
  ]);

  const initialFolders = (foldersRes.data || []).map(f => ({
    id: f.id,
    name: f.name,
    slug: f.slug,
    colorId: f.color_id || 0,
    parentId: f.parent_id || null,
    createdAt: f.created_at,
    isPinned: f.is_pinned || false
  }));

  const initialProjects = (projectsRes.data || []).map(p => ({
    id: p.id,
    title: p.title,
    thumbnail: p.thumbnail_url || "",
    accent: p.accent_color || "#4CAF50",
    updatedAt: p.updated_at,
    folderId: p.folder_id,
  }));

  const initialNotes = (notesRes.data || []).map(n => ({
    id: n.id,
    slug: n.slug,
    title: n.title,
    content: "",
    category: n.category_slug || "general",
    tags: n.tags || [],
    coverEmoji: n.cover_emoji || "📓",
    createdAt: n.created_at,
    updatedAt: n.updated_at,
    wordCount: n.word_count || 0,
    readingTimeMin: n.reading_time_min || (n.word_count ? Math.max(1, Math.ceil(n.word_count / 200)) : 1),
    publishStatus: n.publish_status || "draft",
    folderId: n.folder_id,
  }));

  return (
    <div className="flex h-screen bg-[var(--bg-base)]">
      <SupabaseDataInitializer 
        initialFolders={initialFolders} 
        initialProjects={initialProjects} 
        initialNotes={initialNotes} 
      />
      <DashboardSidebar user={user} />
      <DashboardMobileNav user={user} />
      <main className="flex-1 md:ml-[260px] h-screen overflow-y-auto pb-20 md:pb-0">
        {children}
      </main>
    </div>
  );
}
