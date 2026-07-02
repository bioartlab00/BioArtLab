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
  PenTool,
  ChevronRight,
  Microscope
} from "lucide-react";
import { createClient } from "@/utils/supabase/client";
import { useCanvasStore } from "@/store/canvas";
import { useFolderStore } from "@/store/folders";
import { CreateFolderModal } from "@/components/dashboard/CreateFolderModal";
import { ThemeToggle } from "@/components/ui/ThemeToggle";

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
  { label: "Notes", href: "/notes", icon: BookOpen },
];

export function DashboardMobileNav({ user }: DashboardMobileNavProps) {
  const pathname = usePathname();
  const supabase = createClient();
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isFolderModalOpen, setIsFolderModalOpen] = useState(false);
  const [imgError, setImgError] = useState(false);

  const folders = useFolderStore((s) => s.folders);

  const handleLogout = async () => {
    await supabase.auth.signOut();
    window.location.href = "/";
  };

  const displayName =
    user?.user_metadata?.full_name ||
    user?.user_metadata?.name ||
    user?.email?.split("@")[0] ||
    "Scientist";

  return (
    <>
      <CreateFolderModal
        isOpen={isFolderModalOpen}
        onClose={() => setIsFolderModalOpen(false)}
      />

      {/* Bottom Navigation Bar */}
      <nav
        className="md:hidden fixed bottom-0 left-0 right-0 z-[45] h-16 bg-white border-t flex items-center justify-around px-2"
        style={{ borderColor: "var(--border-subtle)" }}
      >
        {/* Left items */}
        {NAV_ITEMS.slice(0, 2).map((item) => {
          const isActive = item.exact
            ? pathname === item.href
            : pathname.startsWith(item.href);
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
          const isActive = item.exact
            ? pathname === item.href
            : pathname.startsWith(item.href);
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
              <div
                className="p-4 flex items-center justify-between border-b"
                style={{ borderColor: "var(--border-subtle)" }}
              >
                <h3 className="font-bold text-lg" style={{ color: "var(--text-primary)" }}>
                  Menu
                </h3>
                <button
                  onClick={() => setIsMenuOpen(false)}
                  className="p-2 rounded-full hover:bg-gray-100 transition-colors"
                  style={{ color: "var(--text-secondary)" }}
                >
                  <X size={20} />
                </button>
              </div>

              <div className="flex-1 overflow-y-auto p-4 flex flex-col gap-5">

                {/* New Project CTA Mobile */}
                <Link
                  href="/studio/new"
                  onClick={() => setIsMenuOpen(false)}
                  className="w-full flex items-center justify-center gap-2 py-3 rounded-xl font-bold shadow-sm transition-all active:scale-[0.98]"
                  style={{ background: "var(--green-800)", color: "#FFFFFF" }}
                >
                  <Plus size={18} />
                  New Project
                </Link>

                {/* Additional Navigation */}
                <div>
                  <div className="flex items-center justify-between mb-2 px-1">
                    <p
                      className="text-[10px] font-bold uppercase tracking-widest"
                      style={{ color: "var(--text-muted)" }}
                    >
                      Navigation
                    </p>
                  </div>
                  <div className="flex flex-col gap-1">
                    <Link
                      href="/jobs"
                      onClick={() => setIsMenuOpen(false)}
                      className="flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-colors active:bg-[var(--bg-sunken)]"
                      style={{ color: pathname.startsWith("/jobs") ? "var(--green-800)" : "var(--text-secondary)", background: pathname.startsWith("/jobs") ? "var(--green-50)" : "transparent" }}
                    >
                      <Microscope size={18} style={{ color: pathname.startsWith("/jobs") ? "var(--green-600)" : "var(--text-muted)" }} />
                      <span className="flex-1 truncate">Careers & Jobs</span>
                    </Link>
                  </div>
                </div>



                {/* Folders Section */}
                <div>
                  <div className="flex items-center justify-between mb-2 px-1">
                    <p
                      className="text-[10px] font-bold uppercase tracking-widest"
                      style={{ color: "var(--text-muted)" }}
                    >
                      Folders
                    </p>
                    <button
                      onClick={() => {
                        setIsMenuOpen(false);
                        setIsFolderModalOpen(true);
                      }}
                      className="flex items-center gap-1 text-xs font-semibold transition-colors"
                      style={{ color: "var(--green-600)" }}
                    >
                      <Plus size={14} /> New
                    </button>
                  </div>

                  <div className="flex flex-col gap-1">
                    {folders.length === 0 ? (
                      <button
                        onClick={() => {
                          setIsMenuOpen(false);
                          setIsFolderModalOpen(true);
                        }}
                        className="py-4 text-sm text-center rounded-xl border-2 border-dashed transition-colors"
                        style={{ borderColor: "var(--border-subtle)", color: "var(--text-muted)" }}
                      >
                        No folders yet. Create one!
                      </button>
                    ) : (
                      folders.map((folder) => (
                        <Link
                          key={folder.id}
                          href={`/dashboard/folders/${folder.slug}`}
                          onClick={() => setIsMenuOpen(false)}
                          className="flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-colors active:bg-[var(--bg-sunken)]"
                          style={{ color: "var(--text-secondary)" }}
                        >
                          <FolderOpen size={18} style={{ color: "var(--text-muted)" }} />
                          <span className="flex-1 truncate">{folder.name}</span>
                          <ChevronRight size={14} style={{ color: "var(--text-muted)" }} />
                        </Link>
                      ))
                    )}
                  </div>
                </div>
              </div>

              {/* User Footer Mobile */}
              <div
                className="p-4 border-t"
                style={{ borderColor: "var(--border-subtle)", background: "var(--bg-sunken)" }}
              >
                <div className="flex items-center gap-3 mb-4 px-1">
                  <div
                    className="w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0 overflow-hidden bg-gray-100"
                    style={{ background: "var(--border-subtle)" }}
                  >
                    {user?.user_metadata?.avatar_url && !imgError ? (
                      <img
                        src={user.user_metadata.avatar_url}
                        alt="Avatar"
                        className="w-full h-full rounded-full object-cover"
                        onError={() => setImgError(true)}
                      />
                    ) : (
                      <span className="text-sm font-bold text-gray-500 uppercase">
                        {displayName.charAt(0)}
                      </span>
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-bold truncate" style={{ color: "var(--text-primary)" }}>
                      {displayName}
                    </p>
                    <p className="text-xs truncate" style={{ color: "var(--text-muted)" }}>
                      {user?.email}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <Link href="/dashboard/settings"
                    className="flex items-center justify-center p-2.5 rounded-xl text-sm font-semibold border transition-colors"
                    style={{
                      color: "var(--text-secondary)",
                      borderColor: "var(--border-subtle)",
                      background: "white",
                    }}
                  >
                    <Settings size={16} />
                  </Link>
                  <div className="flex items-center justify-center bg-white border rounded-xl" style={{ borderColor: "var(--border-subtle)", padding: "4px" }}>
                    <ThemeToggle />
                  </div>
                  <button
                    onClick={handleLogout}
                    className="flex-1 flex items-center justify-center gap-2 py-2.5 rounded-xl text-sm font-semibold border text-red-600 border-red-200 transition-colors active:bg-red-50"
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
