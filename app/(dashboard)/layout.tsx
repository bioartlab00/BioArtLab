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

  // PREFETCH ALL DASHBOARD DATA ON SERVER FOR INSTANT LOAD
  const [foldersRes, projectsRes, notesRes] = await Promise.all([
    supabase.from('folders').select('*').order('created_at', { ascending: false }),
    supabase.from('projects').select('*').order('updated_at', { ascending: false }),
    supabase.from('notes').select('*, categories(slug)').order('updated_at', { ascending: false }),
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
    thumbnail: p.thumbnail,
    updatedAt: p.updated_at,
    folderId: p.folder_id,
  }));

  const initialNotes = (notesRes.data || []).map(n => ({
    id: n.id,
    slug: n.slug,
    title: n.title,
    content: typeof n.content === 'object' ? JSON.stringify(n.content) : n.content,
    category: n.category_slug || n.categories?.slug || "general",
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
