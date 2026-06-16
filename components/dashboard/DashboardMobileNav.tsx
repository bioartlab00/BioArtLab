"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import {
  LayoutDashboard,
  FolderOpen,
  Clock,
  BookOpen,
  Menu,
  X,
  LogOut,
  Settings,
  User as UserIcon,
  Home,
  Plus,
  PenTool
} from "lucide-react";
import { createClient } from "@/utils/supabase/client";
import { useCanvasStore } from "@/store/canvas";

interface DashboardMobileNavProps {
  user: {
    email?: string;
    user_metadata?: {
      full_name?: string;
      name?: string;
      avatar_url?: string;
    };
  } | null;
}

const NAV_ITEMS = [
  { label: "Home", href: "/", icon: Home, exact: true },
  { label: "Overview", href: "/dashboard", icon: LayoutDashboard, exact: true },
  { label: "Notes", href: "/dashboard/notes", icon: BookOpen },
];

const FOLDERS = [
  { label: "Cell Biology", href: "/dashboard/folders/cell-biology" },
  { label: "Genetics Assignments", href: "/dashboard/folders/genetics" },
  { label: "Research Papers", href: "/dashboard/folders/research" },
];

export function DashboardMobileNav({ user }: DashboardMobileNavProps) {
  const pathname = usePathname();
  const supabase = createClient();
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  const handleLogout = async () => {
    await supabase.auth.signOut();
    window.location.href = "/";
  };

  const displayName = user?.user_metadata?.full_name || user?.user_metadata?.name || user?.email?.split("@")[0] || "Scientist";

  return (
    <>
      {/* Bottom Navigation Bar */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 z-[45] h-16 bg-white border-t flex items-center justify-around px-2" style={{ borderColor: "var(--border-subtle)" }}>
        
        {/* Left items */}
        {NAV_ITEMS.slice(0, 2).map((item) => {
          const isActive = item.exact ? pathname === item.href : pathname.startsWith(item.href);
          return (
            <Link
              key={item.label}
              href={item.href}
              className="flex flex-col items-center justify-center w-16 h-full gap-1 transition-colors"
              style={{ color: isActive ? "var(--green-600)" : "var(--text-muted)" }}
              onClick={() => setIsMenuOpen(false)}
            >
              <item.icon size={20} />
              <span className="text-[10px] font-medium">{item.label}</span>
            </Link>
          );
        })}

        {/* Center Canvas FAB */}
        <div className="relative -top-5 flex justify-center w-16">
          <button
            onClick={() => useCanvasStore.getState().openCanvas()}
            className="flex items-center justify-center w-14 h-14 rounded-full shadow-lg transition-transform active:scale-95"
            style={{ background: "var(--green-800)", color: "white" }}
          >
            <PenTool size={24} />
          </button>
        </div>

        {/* Right items */}
        {NAV_ITEMS.slice(2).map((item) => {
          const isActive = item.exact ? pathname === item.href : pathname.startsWith(item.href);
          return (
            <Link
              key={item.label}
              href={item.href}
              className="flex flex-col items-center justify-center w-16 h-full gap-1 transition-colors"
              style={{ color: isActive ? "var(--green-600)" : "var(--text-muted)" }}
              onClick={() => setIsMenuOpen(false)}
            >
              <item.icon size={20} />
              <span className="text-[10px] font-medium">{item.label}</span>
            </Link>
          );
        })}

        <button
          onClick={() => setIsMenuOpen(true)}
          className="flex flex-col items-center justify-center w-16 h-full gap-1 transition-colors"
          style={{ color: isMenuOpen ? "var(--green-600)" : "var(--text-muted)" }}
        >
          <Menu size={20} />
          <span className="text-[10px] font-medium">Menu</span>
        </button>
      </nav>

      {/* Hamburger Drawer Overlay */}
      <AnimatePresence>
        {isMenuOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsMenuOpen(false)}
              className="md:hidden fixed inset-0 z-40 bg-black/40 backdrop-blur-sm"
            />
            <motion.div
              initial={{ y: "100%" }}
              animate={{ y: 0 }}
              exit={{ y: "100%" }}
              transition={{ type: "spring", bounce: 0, duration: 0.4 }}
              className="md:hidden fixed bottom-16 left-0 right-0 z-50 bg-white rounded-t-3xl shadow-xl border-t overflow-hidden flex flex-col max-h-[80vh]"
              style={{ borderColor: "var(--border-subtle)" }}
            >
              <div className="p-4 flex items-center justify-between border-b" style={{ borderColor: "var(--border-subtle)" }}>
                <h3 className="font-bold text-lg" style={{ color: "var(--text-primary)" }}>Menu</h3>
                <button onClick={() => setIsMenuOpen(false)} className="p-2 rounded-full hover:bg-gray-100 transition-colors" style={{ color: "var(--text-secondary)" }}>
                  <X size={20} />
                </button>
              </div>

              <div className="flex-1 overflow-y-auto p-4 flex flex-col gap-6">
                
                {/* New Project CTA Mobile */}
                <Link
                  href="/studio"
                  onClick={() => setIsMenuOpen(false)}
                  className="w-full flex items-center justify-center gap-2 py-3 rounded-xl font-bold shadow-sm transition-all active:scale-[0.98]"
                  style={{ background: "var(--green-800)", color: "#FFFFFF" }}
                >
                  <Plus size={18} />
                  New Project
                </Link>

                {/* Activity Feed Link */}
                <Link
                  href="/dashboard/activity"
                  onClick={() => setIsMenuOpen(false)}
                  className="flex items-center gap-3 px-4 py-3 rounded-xl font-medium border transition-colors active:bg-gray-50"
                  style={{ color: "var(--text-primary)", borderColor: "var(--border-subtle)" }}
                >
                  <Clock size={18} style={{ color: "var(--green-600)" }} />
                  Activity Feed
                </Link>

                {/* Folders Section */}
                <div>
                  <div className="flex items-center justify-between mb-3 px-1">
                    <p className="text-[10px] font-bold uppercase tracking-widest" style={{ color: "var(--text-muted)" }}>
                      Folders
                    </p>
                    <button className="text-[var(--text-muted)] active:text-[var(--green-600)] transition-colors">
                      <Plus size={16} />
                    </button>
                  </div>
                  
                  <div className="flex flex-col gap-1">
                    {FOLDERS.map((item) => (
                      <Link
                        key={item.label}
                        href={item.href}
                        onClick={() => setIsMenuOpen(false)}
                        className="flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-colors active:bg-[var(--bg-sunken)]"
                        style={{ color: "var(--text-secondary)" }}
                      >
                        <FolderOpen size={18} className="text-[var(--text-muted)]" />
                        <span className="flex-1 truncate">{item.label}</span>
                      </Link>
                    ))}
                  </div>
                </div>

              </div>

              {/* User Footer Mobile */}
              <div className="p-4 border-t bg-gray-50" style={{ borderColor: "var(--border-subtle)" }}>
                <div className="flex items-center gap-3 mb-4 px-1">
                  <div className="w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0" style={{ background: "var(--border-subtle)" }}>
                     {user?.user_metadata?.avatar_url ? (
                       <img src={user.user_metadata.avatar_url} alt="Avatar" className="w-full h-full rounded-full" />
                     ) : (
                       <UserIcon size={20} style={{ color: "var(--text-secondary)" }} />
                     )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-bold truncate" style={{ color: "var(--text-primary)" }}>{displayName}</p>
                    <p className="text-xs truncate" style={{ color: "var(--text-muted)" }}>{user?.email}</p>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    onClick={() => setIsMenuOpen(false)}
                    className="flex-1 flex items-center justify-center py-2.5 rounded-xl text-sm font-semibold border transition-colors active:bg-[var(--bg-surface)]"
                    style={{ color: "var(--text-secondary)", borderColor: "var(--border-subtle)", background: "white" }}
                  >
                    <Settings size={16} />
                  </button>
                  <button
                    onClick={handleLogout}
                    className="flex-[2] flex items-center justify-center gap-2 py-2.5 rounded-xl text-sm font-semibold border transition-colors active:bg-red-50 text-red-600 border-red-200"
                    style={{ background: "white" }}
                  >
                    <LogOut size={16} />
                    Sign Out
                  </button>
                </div>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </>
  );
}
