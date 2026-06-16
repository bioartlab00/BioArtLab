"use client";

import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { motion } from "framer-motion";
import { useState } from "react";
import {
  LayoutDashboard,
  FolderOpen,
  Clock,
  BookOpen,
  Plus,
  LogOut,
  Settings,
  User as UserIcon,
  Home,
  Pencil,
  Trash2
} from "lucide-react";
import { createClient } from "@/utils/supabase/client";
import { useFolderStore } from "@/store/folders";
import { CreateFolderModal } from "@/components/dashboard/CreateFolderModal";

interface DashboardSidebarProps {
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
  { label: "Activity Feed", href: "/dashboard/activity", icon: Clock },
  { label: "Saved Notes", href: "/dashboard/notes", icon: BookOpen },
];

export function DashboardSidebar({ user }: DashboardSidebarProps) {
  const pathname = usePathname();
  const supabase = createClient();
  const [isFolderModalOpen, setIsFolderModalOpen] = useState(false);
  const [hoveredFolder, setHoveredFolder] = useState<string | null>(null);

  const folders = useFolderStore((s) => s.folders);
  const deleteFolder = useFolderStore((s) => s.deleteFolder);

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

      <aside
        className="hidden md:flex flex-col w-[260px] fixed top-0 left-0 bottom-0 z-40 border-r"
        style={{ background: "var(--bg-surface)", borderColor: "var(--border-subtle)" }}
      >
        {/* Brand & Logo */}
        <div className="p-6 pb-2">
          <Link href="/" className="flex items-center group w-full mb-8">
            <Image
              src="/Logo/logo-lit.png"
              alt="BioArtLab Logo"
              width={140}
              height={32}
              className="h-7 w-auto object-contain transition-transform duration-200 group-hover:scale-105 rounded-lg show-on-light"
            />
            <Image
              src="/Logo/logo-drk.png"
              alt="BioArtLab Logo"
              width={140}
              height={32}
              className="h-7 w-auto object-contain transition-transform duration-200 group-hover:scale-105 rounded-lg show-on-dark"
            />
          </Link>

          {/* New Project CTA */}
          <Link
            href="/studio"
            className="w-full flex items-center justify-center gap-2 py-2.5 rounded-xl text-sm font-bold shadow-sm transition-all hover:scale-[1.02]"
            style={{ background: "var(--green-800)", color: "#FFFFFF" }}
          >
            <Plus size={16} />
            New Project
          </Link>
        </div>

        {/* Navigation */}
        <div className="flex-1 overflow-y-auto px-4 py-4 flex flex-col gap-1 hide-scrollbar">
          <p className="text-[10px] font-bold uppercase tracking-widest px-2 mb-2" style={{ color: "var(--text-muted)" }}>
            Workspace
          </p>

          {NAV_ITEMS.map((item) => {
            const isActive = item.exact ? pathname === item.href : pathname.startsWith(item.href);
            return (
              <Link
                key={item.label}
                href={item.href}
                className="relative flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-colors group"
                style={{
                  color: isActive ? "var(--green-800)" : "var(--text-secondary)",
                  background: isActive ? "var(--green-50)" : "transparent",
                }}
              >
                <item.icon
                  size={18}
                  style={{ color: isActive ? "var(--green-600)" : "var(--text-muted)" }}
                  className="transition-colors group-hover:text-[var(--green-600)]"
                />
                <span className="flex-1">{item.label}</span>
                {isActive && (
                  <motion.div
                    layoutId="sidebar-active"
                    className="absolute right-0 top-0 bottom-0 w-1 rounded-l-full bg-[var(--green-600)]"
                    initial={false}
                    transition={{ type: "spring", stiffness: 300, damping: 30 }}
                  />
                )}
              </Link>
            );
          })}

          {/* Folders Section */}
          <div className="flex items-center justify-between px-2 mt-6 mb-2">
            <p className="text-[10px] font-bold uppercase tracking-widest" style={{ color: "var(--text-muted)" }}>
              Folders
            </p>
            <button
              onClick={() => setIsFolderModalOpen(true)}
              className="p-1 rounded-md transition-colors hover:text-[var(--green-600)] hover:bg-[var(--green-50)]"
              style={{ color: "var(--text-muted)" }}
              title="Create folder"
            >
              <Plus size={14} />
            </button>
          </div>

          {folders.length === 0 ? (
            <button
              onClick={() => setIsFolderModalOpen(true)}
              className="flex flex-col items-center gap-2 py-6 px-3 rounded-xl border-2 border-dashed transition-colors hover:border-[var(--green-400)] hover:bg-[var(--green-50)] text-center"
              style={{ borderColor: "var(--border-subtle)" }}
            >
              <FolderOpen size={24} style={{ color: "var(--text-muted)" }} />
              <span className="text-xs font-medium" style={{ color: "var(--text-muted)" }}>
                No folders yet. Create one!
              </span>
            </button>
          ) : (
            folders.map((folder) => {
              const href = `/dashboard/folders/${folder.slug}`;
              const isActive = pathname === href;
              return (
                <div
                  key={folder.id}
                  className="group relative flex items-center gap-3 px-3 py-2 rounded-xl text-sm font-medium transition-colors hover:bg-[var(--bg-sunken)]"
                  style={{
                    color: isActive ? "var(--green-800)" : "var(--text-secondary)",
                    background: isActive ? "var(--green-50)" : "transparent",
                  }}
                  onMouseEnter={() => setHoveredFolder(folder.id)}
                  onMouseLeave={() => setHoveredFolder(null)}
                >
                  <Link href={href} className="flex items-center gap-3 flex-1 min-w-0">
                    <FolderOpen
                      size={16}
                      className="flex-shrink-0 transition-colors group-hover:text-[var(--green-600)]"
                      style={{ color: isActive ? "var(--green-600)" : "var(--text-muted)" }}
                    />
                    <span className="flex-1 truncate">{folder.name}</span>
                  </Link>

                  {hoveredFolder === folder.id && (
                    <motion.div
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      className="flex items-center gap-0.5"
                    >
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          const newName = window.prompt("Rename folder:", folder.name);
                          if (newName && newName.trim()) {
                            useFolderStore.getState().renameFolder(folder.id, newName.trim());
                          }
                        }}
                        className="p-1 rounded transition-colors hover:bg-[var(--border-subtle)]"
                        style={{ color: "var(--text-muted)" }}
                        title="Rename"
                      >
                        <Pencil size={12} />
                      </button>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          if (window.confirm(`Delete "${folder.name}"? Projects inside will be unassigned.`)) {
                            deleteFolder(folder.id);
                          }
                        }}
                        className="p-1 rounded transition-colors hover:bg-red-100 hover:text-red-500"
                        style={{ color: "var(--text-muted)" }}
                        title="Delete"
                      >
                        <Trash2 size={12} />
                      </button>
                    </motion.div>
                  )}
                </div>
              );
            })
          )}
        </div>

        {/* User Footer */}
        <div className="p-4 border-t" style={{ borderColor: "var(--border-subtle)", background: "var(--bg-sunken)" }}>
          <div className="flex items-center gap-3 mb-4 px-2">
            <div className="w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 overflow-hidden" style={{ background: "var(--border-subtle)" }}>
              {user?.user_metadata?.avatar_url ? (
                <img src={user.user_metadata.avatar_url} alt="Avatar" className="w-full h-full rounded-full object-cover" />
              ) : (
                <UserIcon size={16} style={{ color: "var(--text-secondary)" }} />
              )}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-bold truncate" style={{ color: "var(--text-primary)" }}>{displayName}</p>
              <p className="text-xs truncate" style={{ color: "var(--text-muted)" }}>{user?.email}</p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => {}}
              className="flex-1 flex items-center justify-center py-2 rounded-lg text-xs font-semibold border transition-colors hover:bg-[var(--bg-surface)]"
              style={{ color: "var(--text-secondary)", borderColor: "var(--border-subtle)" }}
              title="Settings (Sprint 5)"
            >
              <Settings size={14} />
            </button>
            <button
              onClick={handleLogout}
              className="flex-1 flex items-center justify-center gap-2 py-2 rounded-lg text-xs font-semibold border transition-colors hover:bg-red-50 hover:text-red-600 hover:border-red-200"
              style={{ color: "var(--text-secondary)", borderColor: "var(--border-subtle)" }}
            >
              <LogOut size={14} />
              Sign Out
            </button>
          </div>
        </div>
      </aside>
    </>
  );
}
