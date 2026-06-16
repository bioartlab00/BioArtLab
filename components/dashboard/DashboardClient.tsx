"use client";

import { useState, useRef, useEffect } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import {
  PenTool,
  Clock,
  MoreVertical,
  Plus,
  Microscope,
  FileText,
  Activity,
  ArrowRight,
  Share2,
  History,
  Eye,
  FolderInput,
  ChevronRight,
  X
} from "lucide-react";
import { useFolderStore } from "@/store/folders";

interface DashboardClientProps {
  user: {
    id: string;
    email?: string;
    user_metadata?: {
      full_name?: string;
      name?: string;
    };
  };
}

// Placeholder chronological activity data
const ACTIVITY_FEED = [
  { id: "a1", action: "Edited project", target: "Cell Membrane Transport Mechanisms", time: "2 hours ago", icon: PenTool, color: "var(--green-600)" },
  { id: "a2", action: "Bookmarked note", target: "Enzyme Kinetics", time: "Yesterday, 4:20 PM", icon: FileText, color: "#B5838D" },
  { id: "a3", action: "Created project", target: "DNA Replication Fork Overview", time: "Yesterday, 1:15 PM", icon: Plus, color: "var(--green-600)" },
  { id: "a4", action: "Read note", target: "Mitosis vs Meiosis", time: "2 days ago", icon: BookOpenIcon, color: "var(--text-secondary)" },
  { id: "a5", action: "Exported project", target: "Krebs Cycle Interactive Diagram", time: "3 days ago", icon: Activity, color: "#E9C46A" },
];

const SAVED_NOTES = [
  { slug: "cell-biology/cell-membrane-structure", title: "Cell Membrane Structure", category: "Cell Biology", emoji: "🔬", readTime: "8 min" },
  { slug: "genetics/dna-replication", title: "DNA Replication", category: "Genetics", emoji: "🧬", readTime: "12 min" },
  { slug: "biochemistry/enzyme-kinetics", title: "Enzyme Kinetics", category: "Biochemistry", emoji: "⚗️", readTime: "10 min" },
];

function BookOpenIcon(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}>
      <path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z" />
      <path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z" />
    </svg>
  );
}

export function DashboardClient({ user }: DashboardClientProps) {
  const [activeTab, setActiveTab] = useState<"projects" | "notes">("projects");
  const [openMenuId, setOpenMenuId] = useState<string | null>(null);
  const [moveFlyoutId, setMoveFlyoutId] = useState<string | null>(null);
  const menuRef = useRef<HTMLDivElement>(null);

  const projects = useFolderStore((s) => s.projects);
  const folders = useFolderStore((s) => s.folders);
  const moveProjectToFolder = useFolderStore((s) => s.moveProjectToFolder);

  const displayName =
    user.user_metadata?.full_name ||
    user.user_metadata?.name ||
    user.email?.split("@")[0] ||
    "Scientist";

  const firstName = displayName.split(" ")[0];

  const getGreeting = () => {
    const h = new Date().getHours();
    if (h < 12) return "Good morning";
    if (h < 17) return "Good afternoon";
    return "Good evening";
  };

  // Close dropdown when clicking outside
  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setOpenMenuId(null);
        setMoveFlyoutId(null);
      }
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  return (
    <div className="min-h-screen p-6 md:p-10 w-full max-w-[1200px] mx-auto">

      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4, ease: "easeOut" }}>
          <h1 className="text-3xl font-bold tracking-tight mb-1" style={{ color: "var(--text-primary)" }}>
            {getGreeting()}, {firstName}
          </h1>
          <p className="text-sm" style={{ color: "var(--text-secondary)" }}>
            Here is what is happening in your workspace today.
          </p>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4, ease: "easeOut", delay: 0.1 }}>
          <Link
            href="/studio"
            className="flex items-center gap-2 px-5 py-2.5 rounded-xl font-bold shadow-sm transition-all hover:opacity-90 hover:-translate-y-0.5"
            style={{ background: "var(--green-800)", color: "#FFFFFF" }}
          >
            <Plus size={18} />
            New Project
          </Link>
        </motion.div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">

        {/* Left Column: Projects / Notes */}
        <div className="lg:col-span-2 flex flex-col gap-6">

          {/* Tab Header */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b pb-4" style={{ borderColor: "var(--border-subtle)" }}>
            <div className="flex items-center gap-6">
              <button
                onClick={() => setActiveTab("projects")}
                className={`text-lg font-bold pb-4 -mb-[17px] border-b-2 transition-colors ${activeTab === "projects" ? "border-[var(--green-600)] text-[var(--text-primary)]" : "border-transparent text-[var(--text-muted)] hover:text-[var(--text-secondary)]"}`}
              >
                Recent Projects
              </button>
              <button
                onClick={() => setActiveTab("notes")}
                className={`text-lg font-bold pb-4 -mb-[17px] border-b-2 transition-colors ${activeTab === "notes" ? "border-[var(--green-600)] text-[var(--text-primary)]" : "border-transparent text-[var(--text-muted)] hover:text-[var(--text-secondary)]"}`}
              >
                Saved Notes
              </button>
            </div>
            {activeTab === "projects" && (
              <Link href="/dashboard/folders/cell-biology" className="text-sm font-semibold transition-colors hover:opacity-80" style={{ color: "var(--green-600)" }}>
                View all folders
              </Link>
            )}
          </div>

          {/* Projects Tab */}
          {activeTab === "projects" && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex flex-col gap-6">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5" ref={menuRef}>
                {projects.map((proj, i) => (
                  <motion.div
                    key={proj.id}
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ duration: 0.4, delay: i * 0.05, ease: "easeOut" }}
                  >
                    <div
                      className="group relative block rounded-2xl border bg-white overflow-visible transition-all hover:shadow-md"
                      style={{ borderColor: "var(--border-subtle)" }}
                    >
                      {/* Thumbnail */}
                      <Link href="/studio" className="block">
                        <div
                          className="w-full aspect-[4/3] flex items-center justify-center relative overflow-hidden border-b rounded-t-2xl"
                          style={{ background: "var(--bg-sunken)", borderColor: "var(--border-subtle)" }}
                        >
                          <div
                            className="w-16 h-16 rounded-2xl opacity-20 transition-transform duration-500 group-hover:scale-110"
                            style={{ background: proj.accent }}
                          />
                          <div className="absolute inset-0 bg-gradient-to-t from-black/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                        </div>
                      </Link>

                      {/* Card Info */}
                      <div className="p-4 bg-white rounded-b-2xl relative">
                        {/* 3-dot menu button */}
                        <button
                          onClick={(e) => {
                            e.preventDefault();
                            e.stopPropagation();
                            if (openMenuId === proj.id) {
                              setOpenMenuId(null);
                              setMoveFlyoutId(null);
                            } else {
                              setOpenMenuId(proj.id);
                              setMoveFlyoutId(null);
                            }
                          }}
                          className="absolute right-3 top-4 p-1.5 rounded-lg transition-all hover:bg-gray-100 text-gray-400 z-10"
                        >
                          <MoreVertical size={16} />
                        </button>

                        {/* Dropdown Menu */}
                        <AnimatePresence>
                          {openMenuId === proj.id && (
                            <motion.div
                              initial={{ opacity: 0, scale: 0.95, y: -4 }}
                              animate={{ opacity: 1, scale: 1, y: 0 }}
                              exit={{ opacity: 0, scale: 0.95, y: -4 }}
                              transition={{ duration: 0.15 }}
                              className="absolute right-3 top-10 w-52 rounded-xl bg-white border shadow-lg py-1.5 z-30"
                              style={{ borderColor: "var(--border-subtle)" }}
                            >
                              <button
                                className="w-full text-left px-4 py-2 text-sm flex items-center gap-2.5 hover:bg-gray-50 transition-colors"
                                style={{ color: "var(--text-primary)" }}
                              >
                                <Share2 size={14} style={{ color: "var(--text-muted)" }} />
                                Share Link
                              </button>
                              <button
                                className="w-full text-left px-4 py-2 text-sm flex items-center gap-2.5 hover:bg-gray-50 transition-colors"
                                style={{ color: "var(--text-primary)" }}
                              >
                                <History size={14} style={{ color: "var(--text-muted)" }} />
                                Version History
                              </button>

                              {/* Move to Folder */}
                              <div className="relative">
                                <button
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    setMoveFlyoutId(moveFlyoutId === proj.id ? null : proj.id);
                                  }}
                                  className="w-full text-left px-4 py-2 text-sm flex items-center gap-2.5 hover:bg-gray-50 transition-colors"
                                  style={{ color: "var(--text-primary)" }}
                                >
                                  <FolderInput size={14} style={{ color: "var(--text-muted)" }} />
                                  Move to Folder
                                  <ChevronRight size={12} className="ml-auto" style={{ color: "var(--text-muted)" }} />
                                </button>

                                {/* Folder flyout submenu */}
                                <AnimatePresence>
                                  {moveFlyoutId === proj.id && (
                                    <motion.div
                                      initial={{ opacity: 0, x: -8 }}
                                      animate={{ opacity: 1, x: 0 }}
                                      exit={{ opacity: 0, x: -8 }}
                                      transition={{ duration: 0.15 }}
                                      className="absolute right-full top-0 mr-1 w-48 rounded-xl bg-white border shadow-lg py-1.5 z-40"
                                      style={{ borderColor: "var(--border-subtle)" }}
                                    >
                                      {/* Remove from folder option */}
                                      {proj.folderId && (
                                        <>
                                          <button
                                            onClick={() => {
                                              moveProjectToFolder(proj.id, null);
                                              setOpenMenuId(null);
                                              setMoveFlyoutId(null);
                                            }}
                                            className="w-full text-left px-3 py-2 text-sm flex items-center gap-2 hover:bg-gray-50 transition-colors"
                                            style={{ color: "var(--text-muted)" }}
                                          >
                                            <X size={12} />
                                            Remove from folder
                                          </button>
                                          <div className="my-1 h-px" style={{ background: "var(--border-subtle)" }} />
                                        </>
                                      )}
                                      {folders.length === 0 ? (
                                        <p className="px-3 py-2 text-xs" style={{ color: "var(--text-muted)" }}>
                                          No folders yet. Create one first.
                                        </p>
                                      ) : (
                                        folders.map((folder) => (
                                          <button
                                            key={folder.id}
                                            onClick={() => {
                                              moveProjectToFolder(proj.id, folder.id);
                                              setOpenMenuId(null);
                                              setMoveFlyoutId(null);
                                            }}
                                            className="w-full text-left px-3 py-2 text-sm flex items-center gap-2 hover:bg-gray-50 transition-colors"
                                            style={{
                                              color: proj.folderId === folder.id ? "var(--green-800)" : "var(--text-primary)",
                                              fontWeight: proj.folderId === folder.id ? 700 : 400,
                                            }}
                                          >
                                            <span className="text-xs">{proj.folderId === folder.id ? "✓" : " "}</span>
                                            {folder.name}
                                          </button>
                                        ))
                                      )}
                                    </motion.div>
                                  )}
                                </AnimatePresence>
                              </div>
                            </motion.div>
                          )}
                        </AnimatePresence>

                        <Link href="/studio">
                          <h3 className="font-bold text-sm mb-1 truncate pr-6" style={{ color: "var(--text-primary)" }}>
                            {proj.title}
                          </h3>
                          <div className="flex items-center justify-between mt-3">
                            <span className="text-[10px] font-bold px-2 py-1 rounded-md bg-gray-100 text-gray-600 uppercase tracking-wider">
                              {proj.category}
                            </span>
                            <span className="text-xs text-gray-400 flex items-center gap-1">
                              <Clock size={12} /> {proj.lastEdited}
                            </span>
                          </div>
                        </Link>
                      </div>
                    </div>
                  </motion.div>
                ))}
              </div>

              {/* Empty project create card */}
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4, delay: 0.3, ease: "easeOut" }}
              >
                <Link
                  href="/studio"
                  className="mt-2 flex flex-col items-center justify-center gap-3 w-full p-8 rounded-2xl border-2 border-dashed transition-all hover:border-[var(--green-400)] hover:bg-[var(--green-50)] group"
                  style={{ borderColor: "var(--border-subtle)", background: "transparent" }}
                >
                  <div className="w-12 h-12 rounded-xl flex items-center justify-center bg-white shadow-sm group-hover:scale-110 transition-transform">
                    <Plus size={24} style={{ color: "var(--green-800)" }} />
                  </div>
                  <p className="font-bold text-sm" style={{ color: "var(--text-primary)" }}>
                    Create a new canvas
                  </p>
                  <p className="text-xs text-center max-w-sm" style={{ color: "var(--text-muted)" }}>
                    Start a blank project or choose from biology templates.
                  </p>
                </Link>
              </motion.div>
            </motion.div>
          )}

          {/* Notes Tab */}
          {activeTab === "notes" && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex flex-col gap-4">
              {SAVED_NOTES.map((note, i) => (
                <motion.div
                  key={note.slug}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.05 }}
                >
                  <Link
                    href={`/notes/${note.slug}`}
                    className="group flex items-center gap-4 p-4 rounded-2xl border bg-white transition-all hover:shadow-sm"
                    style={{ borderColor: "var(--border-subtle)" }}
                  >
                    <div className="w-12 h-12 rounded-xl flex items-center justify-center text-xl flex-shrink-0" style={{ background: "var(--bg-sunken)" }}>
                      {note.emoji}
                    </div>
                    <div className="flex-1 min-w-0">
                      <h3 className="font-bold text-sm mb-1 truncate" style={{ color: "var(--text-primary)" }}>{note.title}</h3>
                      <div className="flex items-center gap-3">
                        <span className="text-[10px] font-bold px-2 py-1 rounded-md bg-gray-100 text-gray-600 uppercase tracking-wider">{note.category}</span>
                        <span className="text-xs text-gray-400 flex items-center gap-1"><Eye size={12} /> {note.readTime} read</span>
                      </div>
                    </div>
                    <BookOpenIcon width={18} height={18} className="text-gray-400 group-hover:text-[var(--green-600)] transition-colors flex-shrink-0" />
                  </Link>
                </motion.div>
              ))}
            </motion.div>
          )}
        </div>

        {/* Right Column: Activity Feed */}
        <div className="flex flex-col gap-6">
          <h2 className="text-lg font-bold" style={{ color: "var(--text-primary)" }}>Recent Activity</h2>

          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.4, delay: 0.1, ease: "easeOut" }}
            className="p-6 border bg-white rounded-2xl shadow-sm"
            style={{ borderColor: "var(--border-subtle)" }}
          >
            <div className="relative">
              <div className="absolute left-4 top-4 bottom-4 w-px bg-gray-100" />
              <div className="flex flex-col gap-6">
                {ACTIVITY_FEED.map((item) => (
                  <div key={item.id} className="relative flex gap-4">
                    <div
                      className="w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 z-10 bg-white border-2"
                      style={{ borderColor: "var(--border-subtle)" }}
                    >
                      <item.icon size={14} style={{ color: item.color }} />
                    </div>
                    <div className="flex-1 pt-1 min-w-0">
                      <p className="text-sm" style={{ color: "var(--text-secondary)" }}>
                        {item.action}{" "}
                        <span className="font-bold" style={{ color: "var(--text-primary)" }}>
                          {item.target}
                        </span>
                      </p>
                      <p className="text-xs mt-0.5" style={{ color: "var(--text-muted)" }}>{item.time}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <button
              className="w-full mt-6 py-2 rounded-lg text-xs font-bold transition-colors hover:bg-gray-50 flex items-center justify-center gap-1"
              style={{ color: "var(--text-secondary)", border: "1px solid var(--border-subtle)" }}
            >
              View all activity <ArrowRight size={12} />
            </button>
          </motion.div>

          {/* Continue Learning widget */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.2, ease: "easeOut" }}
            className="rounded-2xl p-6 relative overflow-hidden text-white shadow-md"
            style={{ background: "var(--green-900)" }}
          >
            <div className="absolute -right-6 -top-6 opacity-10">
              <Microscope size={120} />
            </div>
            <p className="text-[10px] font-bold uppercase tracking-widest text-[#95D5B2] mb-2">
              Continue Learning
            </p>
            <h3 className="font-heading font-bold text-lg mb-2">Cell Biology Basics</h3>
            <p className="text-sm mb-4 text-[#95D5B2]">
              Pick up where you left off in the interactive notes directory.
            </p>
            <Link
              href="/notes/cell-biology"
              className="inline-flex items-center gap-2 bg-[#95D5B2] text-[var(--green-900)] px-4 py-2 rounded-lg text-sm font-bold transition-transform hover:scale-105"
            >
              Resume <ArrowRight size={14} />
            </Link>
          </motion.div>
        </div>
      </div>
    </div>
  );
}
