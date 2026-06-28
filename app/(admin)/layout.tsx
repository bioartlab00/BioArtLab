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
      {/* Admin Sidebar (Desktop) */}
      <aside className="hidden md:flex w-[220px] lg:w-64 border-r flex-col transition-all shrink-0 z-10" style={{ borderColor: "var(--border-subtle)", background: "var(--bg-surface)" }}>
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
      <main className="flex-1 overflow-y-auto pb-20 md:pb-0 relative z-0">
        {children}
      </main>

      {/* Admin Mobile Nav (Bottom) */}
      <nav 
        className="md:hidden fixed bottom-0 left-0 right-0 border-t flex items-center justify-around px-2 py-3 z-50 pb-safe"
        style={{ background: "var(--bg-surface)", borderColor: "var(--border-subtle)" }}
      >
        <Link href="/admin" className="flex flex-col items-center gap-1 text-gray-500 hover:text-gray-900 transition-colors">
          <LayoutDashboard size={20} />
          <span className="text-[10px] font-medium">Dashboard</span>
        </Link>
        <Link href="/admin/reviews" className="flex flex-col items-center gap-1 text-green-700 font-bold">
          <CheckSquare size={20} />
          <span className="text-[10px]">Reviews</span>
        </Link>
        <Link href="/admin/jobs" className="flex flex-col items-center gap-1 text-gray-500 hover:text-gray-900 transition-colors">
          <Briefcase size={20} />
          <span className="text-[10px] font-medium">Jobs</span>
        </Link>
        <Link href="/dashboard" className="flex flex-col items-center gap-1 text-gray-500 hover:text-gray-900 transition-colors">
          <Home size={20} />
          <span className="text-[10px] font-medium">Exit Admin</span>
        </Link>
      </nav>
    </div>
  );
}
