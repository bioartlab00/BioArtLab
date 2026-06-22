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

  return (
    <div className="flex h-screen bg-[var(--bg-base)]">
      <SupabaseDataInitializer />
      <DashboardSidebar user={user} />
      <DashboardMobileNav user={user} />
      <main className="flex-1 md:ml-[260px] h-screen overflow-y-auto pb-20 md:pb-0">
        {children}
      </main>
    </div>
  );
}
