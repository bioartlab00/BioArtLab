"use client";

import { useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  FolderOpen,
  Plus,
  Clock,
  MoreVertical,
  ArrowLeft,
  Pencil,
  Trash2,
  FolderInput,
  ChevronRight,
  Share2,
  History,
  X
} from "lucide-react";
import { useFolderStore } from "@/store/folders";
import { useParams, useRouter } from "next/navigation";

export default function FolderDetailPage() {
  const params = useParams<{ slug: string }>();
  const router = useRouter();
  const slug = params.slug;

  const folders = useFolderStore((s) => s.folders);
  const projects = useFolderStore((s) => s.projects);
  const deleteFolder = useFolderStore((s) => s.deleteFolder);
  const renameFolder = useFolderStore((s) => s.renameFolder);
  const moveProjectToFolder = useFolderStore((s) => s.moveProjectToFolder);

  const folder = folders.find((f) => f.slug === slug);
  const folderProjects = projects.filter((p) => p.folderId === folder?.id);

  const [openMenuId, setOpenMenuId] = useState<string | null>(null);
  const [moveFlyoutId, setMoveFlyoutId] = useState<string | null>(null);
  const [isRenaming, setIsRenaming] = useState(false);
  const [renameName, setRenameName] = useState(folder?.name ?? "");

  const handleDelete = () => {
    if (!folder) return;
    if (window.confirm(`Delete "${folder.name}"? Projects inside will be unassigned.`)) {
      deleteFolder(folder.id);
      router.push("/dashboard");
    }
  };

  const handleRename = (e: React.FormEvent) => {
    e.preventDefault();
    if (!folder || !renameName.trim()) return;
    renameFolder(folder.id, renameName.trim());
    setIsRenaming(false);
  };

  if (!folder) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center gap-6 p-8">
        <FolderOpen size={64} style={{ color: "var(--text-muted)" }} />
        <h1 className="text-2xl font-bold" style={{ color: "var(--text-primary)" }}>
          Folder not found
        </h1>
        <p style={{ color: "var(--text-secondary)" }}>
          This folder may have been deleted or does not exist.
        </p>
        <Link
          href="/dashboard"
          className="flex items-center gap-2 px-5 py-2.5 rounded-xl font-bold text-sm"
          style={{ background: "var(--green-800)", color: "#FFFFFF" }}
        >
          <ArrowLeft size={16} /> Back to Dashboard
        </Link>
      </div>
    );
  }

  return (
    <div className="min-h-screen p-6 md:p-10 w-full max-w-[1200px] mx-auto">

      {/* Breadcrumb */}
      <Link
        href="/dashboard"
        className="inline-flex items-center gap-2 text-sm font-medium mb-8 transition-opacity hover:opacity-70"
        style={{ color: "var(--text-muted)" }}
      >
        <ArrowLeft size={16} />
        Back to Dashboard
      </Link>

      {/* Folder Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-10">
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex items-center gap-4"
        >
          <div
            className="w-12 h-12 rounded-2xl flex items-center justify-center flex-shrink-0"
            style={{ background: "var(--green-100)" }}
          >
            <FolderOpen size={24} style={{ color: "var(--green-800)" }} />
          </div>

          {isRenaming ? (
            <form onSubmit={handleRename} className="flex items-center gap-2">
              <input
                type="text"
                value={renameName}
                onChange={(e) => setRenameName(e.target.value)}
                autoFocus
                className="input text-2xl font-bold py-1 px-2 max-w-xs"
                style={{ color: "var(--text-primary)" }}
              />
              <button
                type="submit"
                className="px-4 py-1.5 rounded-lg text-sm font-bold"
                style={{ background: "var(--green-800)", color: "#FFFFFF" }}
              >
                Save
              </button>
              <button
                type="button"
                onClick={() => setIsRenaming(false)}
                className="px-3 py-1.5 rounded-lg text-sm border"
                style={{ color: "var(--text-secondary)", borderColor: "var(--border-subtle)" }}
              >
                Cancel
              </button>
            </form>
          ) : (
            <div>
              <h1 className="text-2xl md:text-3xl font-bold tracking-tight" style={{ color: "var(--text-primary)" }}>
                {folder.name}
              </h1>
              <p className="text-sm mt-0.5" style={{ color: "var(--text-muted)" }}>
                {folderProjects.length} project{folderProjects.length !== 1 ? "s" : ""}
              </p>
            </div>
          )}
        </motion.div>

        {/* Folder Actions */}
        {!isRenaming && (
          <div className="flex items-center gap-2">
            <button
              onClick={() => {
                setRenameName(folder.name);
                setIsRenaming(true);
              }}
              className="flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold border transition-colors hover:bg-[var(--bg-sunken)]"
              style={{ color: "var(--text-secondary)", borderColor: "var(--border-subtle)" }}
            >
              <Pencil size={14} />
              Rename
            </button>
            <button
              onClick={handleDelete}
              className="flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold border transition-colors hover:bg-red-50 hover:text-red-600 hover:border-red-200"
              style={{ color: "var(--text-secondary)", borderColor: "var(--border-subtle)" }}
            >
              <Trash2 size={14} />
              Delete
            </button>
            <Link
              href="/studio"
              className="flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-bold shadow-sm transition-all hover:opacity-90"
              style={{ background: "var(--green-800)", color: "#FFFFFF" }}
            >
              <Plus size={16} />
              Add Project
            </Link>
          </div>
        )}
      </div>

      {/* Projects Grid */}
      {folderProjects.length === 0 ? (
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex flex-col items-center justify-center gap-6 py-24 text-center"
        >
          <div
            className="w-20 h-20 rounded-3xl flex items-center justify-center"
            style={{ background: "var(--bg-sunken)" }}
          >
            <FolderOpen size={36} style={{ color: "var(--text-muted)" }} />
          </div>
          <div>
            <h2 className="text-xl font-bold mb-2" style={{ color: "var(--text-primary)" }}>
              No projects here yet
            </h2>
            <p className="text-sm max-w-sm mx-auto" style={{ color: "var(--text-muted)" }}>
              Start a new project in the Studio, or move existing projects into this folder using the three-dot menu on project cards.
            </p>
          </div>
          <Link
            href="/studio"
            className="flex items-center gap-2 px-6 py-3 rounded-xl font-bold shadow-sm transition-all hover:opacity-90"
            style={{ background: "var(--green-800)", color: "#FFFFFF" }}
          >
            <Plus size={18} />
            Create your first project
          </Link>
        </motion.div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {folderProjects.map((proj, i) => {
            const otherFolders = folders.filter((f) => f.id !== folder.id);
            return (
              <motion.div
                key={proj.id}
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.35, delay: i * 0.05 }}
              >
                <div
                  className="group relative rounded-2xl border bg-white overflow-visible transition-all hover:shadow-md"
                  style={{ borderColor: "var(--border-subtle)" }}
                >
                  <Link href="/studio" className="block">
                    <div
                      className="w-full aspect-[4/3] flex items-center justify-center relative overflow-hidden border-b rounded-t-2xl"
                      style={{ background: "var(--bg-sunken)", borderColor: "var(--border-subtle)" }}
                    >
                      <div
                        className="w-16 h-16 rounded-2xl opacity-20 transition-transform duration-500 group-hover:scale-110"
                        style={{ background: proj.accent }}
                      />
                    </div>
                  </Link>

                  <div className="p-4 bg-white rounded-b-2xl relative">
                    {/* 3-dot menu */}
                    <button
                      onClick={(e) => {
                        e.preventDefault();
                        e.stopPropagation();
                        setOpenMenuId(openMenuId === proj.id ? null : proj.id);
                        setMoveFlyoutId(null);
                      }}
                      className="absolute right-3 top-4 p-1.5 rounded-lg transition-all hover:bg-gray-100 text-gray-400 z-10"
                    >
                      <MoreVertical size={16} />
                    </button>

                    {openMenuId === proj.id && (
                      <div
                        className="absolute right-3 top-10 w-52 rounded-xl bg-white border shadow-lg py-1.5 z-30"
                        style={{ borderColor: "var(--border-subtle)" }}
                      >
                        <button className="w-full text-left px-4 py-2 text-sm flex items-center gap-2.5 hover:bg-gray-50" style={{ color: "var(--text-primary)" }}>
                          <Share2 size={14} style={{ color: "var(--text-muted)" }} /> Share Link
                        </button>
                        <button className="w-full text-left px-4 py-2 text-sm flex items-center gap-2.5 hover:bg-gray-50" style={{ color: "var(--text-primary)" }}>
                          <History size={14} style={{ color: "var(--text-muted)" }} /> Version History
                        </button>
                        <div className="relative">
                          <button
                            onClick={() => setMoveFlyoutId(moveFlyoutId === proj.id ? null : proj.id)}
                            className="w-full text-left px-4 py-2 text-sm flex items-center gap-2.5 hover:bg-gray-50"
                            style={{ color: "var(--text-primary)" }}
                          >
                            <FolderInput size={14} style={{ color: "var(--text-muted)" }} />
                            Move to Folder
                            <ChevronRight size={12} className="ml-auto" style={{ color: "var(--text-muted)" }} />
                          </button>
                          {moveFlyoutId === proj.id && (
                            <div
                              className="absolute right-full top-0 mr-1 w-48 rounded-xl bg-white border shadow-lg py-1.5 z-40"
                              style={{ borderColor: "var(--border-subtle)" }}
                            >
                              <button
                                onClick={() => { moveProjectToFolder(proj.id, null); setOpenMenuId(null); setMoveFlyoutId(null); }}
                                className="w-full text-left px-3 py-2 text-sm flex items-center gap-2 hover:bg-gray-50"
                                style={{ color: "var(--text-muted)" }}
                              >
                                <X size={12} /> Remove from folder
                              </button>
                              {otherFolders.length > 0 && <div className="my-1 h-px" style={{ background: "var(--border-subtle)" }} />}
                              {otherFolders.map((f) => (
                                <button
                                  key={f.id}
                                  onClick={() => { moveProjectToFolder(proj.id, f.id); setOpenMenuId(null); setMoveFlyoutId(null); }}
                                  className="w-full text-left px-3 py-2 text-sm flex items-center gap-2 hover:bg-gray-50"
                                  style={{ color: "var(--text-primary)" }}
                                >
                                  {f.name}
                                </button>
                              ))}
                            </div>
                          )}
                        </div>
                      </div>
                    )}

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
            );
          })}
        </div>
      )}
    </div>
  );
}
