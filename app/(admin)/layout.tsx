import { redirect, notFound } from "next/navigation";
import { createClient } from "@/utils/supabase/server";
import Link from "next/link";
import { LayoutDashboard, CheckSquare, Home, LogOut, Briefcase } from "lucide-react";
import { ThemeToggle } from "@/components/ui/ThemeToggle";

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  // Super secure admin check: only allow emails listed in ADMIN_EMAILS env variable
  // Or fallback to a hardcoded email if you prefer for testing (using the email from the screenshot):
  const adminEmails = (process.env.ADMIN_EMAILS || "deskprop1@gmail.com,bioartlab00@gmail.com").split(",").map(e => e.trim().toLowerCase());
  
  if (!adminEmails.includes(user.email?.toLowerCase() || "")) {
    notFound();
  }

  return (
    <div className="flex h-screen overflow-hidden" style={{ background: "var(--bg-base)" }}>
      {/* Admin Sidebar */}
      <aside className="w-64 border-r flex flex-col transition-all shrink-0" style={{ borderColor: "var(--border-subtle)", background: "var(--bg-surface)" }}>
        <div className="p-6">
          <div className="flex items-center gap-3 mb-8">
            <div className="w-8 h-8 rounded-lg flex items-center justify-center font-bold text-white shadow-sm" style={{ background: "var(--green-800)" }}>
              A
            </div>
            <h2 className="font-bold text-lg tracking-tight" style={{ color: "var(--text-primary)" }}>BioArtLab Admin</h2>
          </div>

          <nav className="space-y-1">
            <Link href="/admin" className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium hover:bg-[var(--bg-sunken)] transition-colors" style={{ color: "var(--text-primary)" }}>
              <LayoutDashboard size={18} />
              Admin Dashboard
            </Link>
            <Link href="/admin/reviews" className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium hover:bg-[var(--bg-sunken)] transition-colors" style={{ color: "var(--text-primary)" }}>
              <CheckSquare size={18} />
              Review Queue
            </Link>
            <Link href="/admin/jobs" className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium hover:bg-[var(--bg-sunken)] transition-colors" style={{ color: "var(--text-primary)" }}>
              <Briefcase size={18} />
              Manage Jobs
            </Link>
          </nav>
        </div>

        <div className="mt-auto p-4 border-t space-y-4" style={{ borderColor: "var(--border-subtle)" }}>
          <div className="flex items-center justify-between px-2">
            <span className="text-xs font-semibold uppercase tracking-wider" style={{ color: "var(--text-muted)" }}>Theme</span>
            <ThemeToggle />
          </div>
          <Link href="/dashboard" className="flex items-center gap-3 px-3 py-2 rounded-xl text-sm font-medium transition-colors hover:bg-[var(--bg-sunken)] text-gray-500">
            <Home size={16} /> Exit Admin
          </Link>
        </div>
      </aside>

      {/* Admin Content */}
      <main className="flex-1 overflow-y-auto">
        {children}
      </main>
    </div>
  );
}
