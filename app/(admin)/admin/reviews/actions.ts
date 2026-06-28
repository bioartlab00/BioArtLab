"use server";

import { createClient } from "@supabase/supabase-js";
import { revalidatePath } from "next/cache";

const supabaseAdmin = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
);

export async function fetchAdminNotes(status: string) {
  const { data: notes, error: notesError } = await supabaseAdmin
    .from("notes")
    .select("*")
    .eq("publish_status", status)
    .order("updated_at", { ascending: false });

  if (notesError || !notes) {
    console.error("Error fetching admin notes:", notesError);
    return [];
  }

  const userIds = Array.from(new Set(notes.map((n) => n.user_id).filter(Boolean)));
  const userMap: Record<string, string> = {};
  
  await Promise.all(
    userIds.map(async (id) => {
      const { data } = await supabaseAdmin.auth.admin.getUserById(id as string);
      if (data?.user) {
        userMap[id as string] = 
          data.user.user_metadata?.full_name || 
          data.user.user_metadata?.name || 
          data.user.email || 
          "Unknown Author";
      }
    })
  );

  return notes.map((note) => ({
    ...note,
    author_name: userMap[note.user_id] || "Unknown Author",
  }));
}

export async function updateNoteStatus(id: string, status: string) {
  const { error } = await supabaseAdmin.from('notes').update({ publish_status: status }).eq('id', id);
  if (error) {
    console.error("Error updating note status", error);
    throw new Error(error.message);
  }
  revalidatePath('/admin/reviews');
}
