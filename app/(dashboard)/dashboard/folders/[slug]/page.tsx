"use client";

import { useState } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import {
  FolderOpen, Plus, Clock, MoreVertical, ArrowLeft, Pencil, Trash2, FolderInput,
  ChevronRight, Share2, History, X, Globe, Lock, Edit3, StickyNote, Layers, FolderPlus
} from "lucide-react";
import { useFolderStore } from "@/store/folders";
import { useNotesStore } from "@/store/notes";
import { useParams, useRouter } from "next/navigation";
import type { UserNote } from "@/store/notes";
import type { Project, Folder } from "@/store/folders";
import { CreateFolderModal } from "@/components/dashboard/CreateFolderModal";

function relTime(iso: string) {
  const diff = (Date.now() - new Date(iso).getTime()) / 1000;
  if (diff < 60) return "just now";
  if (diff < 3600) return `${Math.floor(diff / 60)}m ago`;
  if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`;
  if (diff < 604800) return `${Math.floor(diff / 86400)}d ago`;
  return new Date(iso).toLocaleDateString();
}

export default function FolderDetailPage() {
  const params = useParams<{ slug: string }>();
  const router = useRouter();
  const slug = params.slug;

  const folders = useFolderStore((s) => s.folders);
  const projects = useFolderStore((s) => s.projects);
  const deleteFolder = useFolderStore((s) => s.deleteFolder);
  const renameFolder = useFolderStore((s) => s.renameFolder);
  const moveProjectToFolder = useFolderStore((s) => s.moveProjectToFolder);

  const { notes, createNote, deleteNote, updateNote } = useNotesStore();

  const folder = folders.find((f) => f.slug === slug);
  const folderProjects = projects.filter((p) => p.folderId === folder?.id);
  const folderNotes = notes.filter((n) => n.folderId === folder?.id);
  const subfolders = folders.filter((f) => f.parentId === folder?.id);

  const [openMenuId, setOpenMenuId] = useState<string | null>(null);
  const [moveFlyoutId, setMoveFlyoutId] = useState<string | null>(null);
  const [isRenaming, setIsRenaming] = useState(false);
  const [renameName, setRenameName] = useState(folder?.name ?? "");
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);

  const handleDeleteFolder = (f: Folder) => {
    const confirmName = window.prompt(`Are you sure you want to delete "${f.name}" and ALL its subfolders, canvases, and notes?\n\nType the folder name to confirm:`);
    if (confirmName === f.name) {
      deleteFolder(f.id);
      if (f.id === folder?.id) router.push("/dashboard");
    } else if (confirmName !== null) {
      window.alert("Folder name did not match. Deletion cancelled.");
    }
  };

  const handleDelete = () => {
    if (!folder) return;
    handleDeleteFolder(folder);
  };

  const handleRename = (e: React.FormEvent) => {
    e.preventDefault();
    if (!folder || !renameName.trim()) return;
    renameFolder(folder.id, renameName.trim());
    setIsRenaming(false);
  };

  const handleNewNote = () => {
    if (!folder) return;
    const id = createNote({ category: "general", folderId: folder.id });
    router.push(`/notes/create?id=${id}`);
  };

  const toggleNotePublish = (id: string, current: boolean) => {
    updateNote(id, { published: !current });
  };

  const handleMoveNote = (noteId: string, folderId: string | null) => {
    updateNote(noteId, { folderId });
  };

  if (!folder) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center gap-6 p-8">
        <FolderOpen size={64} style={{ color: "var(--text-muted)" }} />
        <h1 className="text-2xl font-bold" style={{ color: "var(--text-primary)" }}>
          Folder not found
        </h1>
        <Link href="/dashboard" className="flex items-center gap-2 px-5 py-2.5 rounded-xl font-bold text-sm" style={{ background: "var(--green-800)", color: "#FFFFFF" }}>
          <ArrowLeft size={16} /> Back to Dashboard
        </Link>
      </div>
    );
  }

  const otherFolders = folders.filter((f) => f.id !== folder.id);

  const getBreadcrumbs = () => {
    const crumbs = [];
    let curr = folder;
    while (curr.parentId) {
      const parent = folders.find(f => f.id === curr.parentId);
      if (parent) {
        crumbs.unshift(parent);
        curr = parent;
      } else {
        break;
      }
    }
    return crumbs;
  };
  const breadcrumbs = getBreadcrumbs();

  return (
    <div className="min-h-screen p-6 md:p-10 w-full max-w-[1200px] mx-auto pb-32">
      <CreateFolderModal isOpen={isCreateModalOpen} onClose={() => setIsCreateModalOpen(false)} parentId={folder.id} />

      {/* Breadcrumb Navigation */}
      <div className="flex items-center gap-2 text-sm font-medium mb-8 flex-wrap" style={{ color: "var(--text-muted)" }}>
        <Link href="/dashboard" className="transition-colors hover:text-[var(--text-primary)]">Dashboard</Link>
        {breadcrumbs.map(crumb => (
          <div key={crumb.id} className="flex items-center gap-2">
            <ChevronRight size={14} />
            <Link href={`/dashboard/folders/${crumb.slug}`} className="transition-colors hover:text-[var(--text-primary)]">{crumb.name}</Link>
          </div>
        ))}
        <ChevronRight size={14} />
        <span style={{ color: "var(--text-primary)" }}>{folder.name}</span>
      </div>

      {/* Folder Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-10">
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl flex items-center justify-center flex-shrink-0" style={{ background: "var(--green-100)" }}>
            <FolderOpen size={24} style={{ color: "var(--green-800)" }} />
          </div>

          {isRenaming ? (
            <form onSubmit={handleRename} className="flex items-center gap-2">
              <input type="text" value={renameName} onChange={(e) => setRenameName(e.target.value)} autoFocus className="text-2xl font-bold py-1 px-2 border rounded max-w-xs" style={{ color: "var(--text-primary)" }} />
              <button type="submit" className="px-4 py-1.5 rounded-lg text-sm font-bold" style={{ background: "var(--green-800)", color: "#FFFFFF" }}>Save</button>
              <button type="button" onClick={() => setIsRenaming(false)} className="px-3 py-1.5 rounded-lg text-sm border">Cancel</button>
            </form>
          ) : (
            <div>
              <h1 className="text-2xl md:text-3xl font-bold tracking-tight" style={{ color: "var(--text-primary)" }}>{folder.name}</h1>
              <p className="text-sm mt-0.5" style={{ color: "var(--text-muted)" }}>
                {subfolders.length} folder{subfolders.length !== 1 ? "s" : ""} • {folderProjects.length} canvas{folderProjects.length !== 1 ? "es" : ""} • {folderNotes.length} note{folderNotes.length !== 1 ? "s" : ""}
              </p>
            </div>
          )}
        </motion.div>

        {/* Folder Actions */}
        {!isRenaming && (
          <div className="flex items-center gap-2">
            <button onClick={() => { setRenameName(folder.name); setIsRenaming(true); }} className="flex items-center gap-2 px-3 py-2 rounded-xl text-sm font-semibold border transition-colors hover:bg-[var(--bg-sunken)]">
              <Pencil size={14} /> Rename
            </button>
            <button onClick={handleDelete} className="flex items-center gap-2 px-3 py-2 rounded-xl text-sm font-semibold border transition-colors hover:bg-red-50 hover:text-red-600">
              <Trash2 size={14} /> Delete
            </button>
          </div>
        )}
      </div>

      {/* Grid */}
      {folderProjects.length === 0 && folderNotes.length === 0 && subfolders.length === 0 ? (
        <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} className="flex flex-col items-center justify-center gap-6 py-24 text-center">
          <div className="w-20 h-20 rounded-3xl flex items-center justify-center" style={{ background: "var(--bg-sunken)" }}>
            <FolderOpen size={36} style={{ color: "var(--text-muted)" }} />
          </div>
          <div>
            <h2 className="text-xl font-bold mb-2" style={{ color: "var(--text-primary)" }}>Empty Folder</h2>
            <p className="text-sm max-w-sm mx-auto" style={{ color: "var(--text-muted)" }}>Start a new folder, canvas or note inside here.</p>
          </div>
          <div className="flex flex-wrap justify-center gap-3">
            <button onClick={() => setIsCreateModalOpen(true)} className="flex items-center gap-2 px-6 py-3 rounded-xl font-bold shadow-sm border transition-all hover:bg-gray-50 text-gray-700">
              <FolderPlus size={18} /> Add Folder
            </button>
            <button onClick={handleNewNote} className="flex items-center gap-2 px-6 py-3 rounded-xl font-bold shadow-sm border transition-all hover:bg-gray-50 text-gray-700">
              <StickyNote size={18} /> Add Note
            </button>
            <Link href="/studio" className="flex items-center gap-2 px-6 py-3 rounded-xl font-bold shadow-sm transition-all hover:opacity-90" style={{ background: "var(--green-800)", color: "#FFFFFF" }}>
              <Layers size={18} /> Add Canvas
            </Link>
          </div>
        </motion.div>
      ) : (
        <>
          <div className="flex gap-3 mb-8">
            <Link href="/studio" className="flex items-center gap-2 px-4 py-2 rounded-xl font-bold text-sm shadow-sm transition-all hover:opacity-90" style={{ background: "var(--green-800)", color: "#FFFFFF" }}>
              <Plus size={16} /> New Canvas
            </Link>
            <button onClick={handleNewNote} className="flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold border bg-white hover:bg-gray-50 transition-colors">
              <Plus size={16} /> New Note
            </button>
            <button onClick={() => setIsCreateModalOpen(true)} className="flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold border bg-white hover:bg-gray-50 transition-colors">
              <FolderPlus size={16} /> New Folder
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {/* SUBFOLDERS */}
            {subfolders.map((f, i) => (
              <motion.div key={f.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.3, delay: i * 0.05 }}>
                <div className="group relative flex items-center justify-between p-3.5 rounded-2xl border bg-white hover:shadow-md transition-all z-10" style={{ borderColor: "var(--border-subtle)" }}>
                  <Link href={`/dashboard/folders/${f.slug}`} className="flex items-center gap-4 flex-1 min-w-0">
                    <div className="w-10 h-10 rounded-xl flex items-center justify-center bg-blue-50 text-blue-500">
                      <FolderOpen size={20} />
                    </div>
                    <div className="min-w-0 flex-1">
                      <h3 className="font-bold text-sm text-gray-800 truncate">{f.name}</h3>
                      <p className="text-[10px] text-gray-400 mt-0.5">{relTime(f.createdAt)}</p>
                    </div>
                  </Link>
                  <div 
                    className="relative flex-shrink-0 ml-2"
                    onMouseEnter={() => setOpenMenuId(f.id)}
                    onMouseLeave={() => setOpenMenuId(null)}
                  >
                    <button onClick={(e) => { e.preventDefault(); setOpenMenuId(openMenuId === f.id ? null : f.id); }} className="p-1.5 rounded-lg transition-all hover:bg-gray-100 text-gray-400">
                      <MoreVertical size={16} />
                    </button>
                    {openMenuId === f.id && (
                      <div className="absolute top-4 right-[-10px] pt-3 z-[100]" onClick={(e) => e.stopPropagation()}>
                        <div className="w-48 bg-white rounded-xl shadow-xl border overflow-hidden flex flex-col py-1">
                          <button onClick={() => { setOpenMenuId(null); const name = window.prompt("Rename:", f.name); if(name) renameFolder(f.id, name); }} className="w-full text-left px-4 py-2.5 text-sm flex items-center gap-2 hover:bg-gray-50 text-gray-700">
                            <Pencil size={14} className="text-gray-400" /> Rename
                          </button>
                          <button onClick={() => { setOpenMenuId(null); handleDeleteFolder(f); }} className="w-full text-left px-4 py-2.5 text-sm flex items-center gap-2 hover:bg-red-50 text-red-600 font-medium">
                            <Trash2 size={14} /> Delete
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </motion.div>
            ))}

            {/* CANVASES */}
            {folderProjects.map((proj, i) => (
              <motion.div key={proj.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.3, delay: (subfolders.length + i) * 0.05 }}>
                <div className="group relative flex items-center justify-between p-3.5 rounded-2xl border bg-white hover:shadow-md transition-all z-10" style={{ borderColor: "var(--border-subtle)" }}>
                  <Link href="/studio" className="flex items-center gap-4 flex-1 min-w-0">
                    <div className="w-10 h-10 rounded-xl flex items-center justify-center relative overflow-hidden bg-gray-50 text-gray-400 group-hover:bg-green-50 group-hover:text-green-600 transition-colors">
                      <Layers size={18} />
                    </div>
                    <div className="min-w-0 flex-1">
                      <h3 className="font-bold text-sm text-gray-800 truncate">{proj.title}</h3>
                      <p className="text-[10px] text-gray-400 mt-0.5">Canvas • {relTime(proj.lastEdited)}</p>
                    </div>
                  </Link>
                  <div 
                    className="relative flex-shrink-0 ml-2"
                    onMouseEnter={() => setOpenMenuId(proj.id)}
                    onMouseLeave={() => setOpenMenuId(null)}
                  >
                    <button onClick={(e) => { e.preventDefault(); setOpenMenuId(openMenuId === proj.id ? null : proj.id); }} className="p-1.5 rounded-lg transition-all hover:bg-gray-100 text-gray-400">
                      <MoreVertical size={16} />
                    </button>
                    {openMenuId === proj.id && (
                      <div className="absolute top-4 right-[-10px] pt-3 z-[100]" onClick={(e) => e.stopPropagation()}>
                        <div className="w-48 bg-white rounded-xl shadow-xl border overflow-hidden flex flex-col py-1">
                          <button onClick={() => { moveProjectToFolder(proj.id, null); setOpenMenuId(null); }} className="w-full text-left px-4 py-2.5 text-sm hover:bg-gray-50 flex items-center gap-2 text-gray-700">
                            <FolderOpen size={14} className="text-gray-400" /> Move to Root
                          </button>
                          <button onClick={() => { if(confirm("Delete canvas?")) useFolderStore.setState(s => ({ projects: s.projects.filter(p => p.id !== proj.id) })); setOpenMenuId(null); }} className="w-full text-left px-4 py-2.5 text-sm flex items-center gap-2 hover:bg-red-50 text-red-600 font-medium">
                            <Trash2 size={14} /> Delete
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </motion.div>
            ))}

            {/* NOTES */}
            {folderNotes.map((note, i) => (
              <motion.div key={note.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.3, delay: (subfolders.length + folderProjects.length + i) * 0.05 }}>
                <div className="group relative flex items-center justify-between p-3.5 rounded-2xl border bg-white hover:shadow-md transition-all z-10" style={{ borderColor: "var(--border-subtle)" }}>
                  <Link href={`/notes/create?id=${note.id}`} className="flex items-center gap-4 flex-1 min-w-0">
                    <div className="w-10 h-10 rounded-xl flex items-center justify-center bg-orange-50 text-xl group-hover:bg-orange-100 transition-colors">
                      {note.coverEmoji}
                    </div>
                    <div className="min-w-0 flex-1">
                      <h3 className="font-bold text-sm text-gray-800 truncate">{note.title}</h3>
                      <p className="text-[10px] text-gray-400 mt-0.5">Note • {relTime(note.updatedAt)}</p>
                    </div>
                  </Link>
                  <div 
                    className="relative flex-shrink-0 ml-2"
                    onMouseEnter={() => setOpenMenuId(note.id)}
                    onMouseLeave={() => setOpenMenuId(null)}
                  >
                    <button onClick={(e) => { e.preventDefault(); setOpenMenuId(openMenuId === note.id ? null : note.id); }} className="p-1.5 rounded-lg transition-all hover:bg-gray-100 text-gray-400">
                      <MoreVertical size={16} />
                    </button>
                    {openMenuId === note.id && (
                      <div className="absolute top-4 right-[-10px] pt-3 z-[100]" onClick={(e) => e.stopPropagation()}>
                        <div className="w-48 bg-white rounded-xl shadow-xl border overflow-hidden flex flex-col py-1">
                          <button onClick={() => { toggleNotePublish(note.id, note.published); setOpenMenuId(null); }} className="w-full text-left px-4 py-2.5 text-sm hover:bg-gray-50 flex items-center gap-2 text-gray-700">
                            {note.published ? <><Lock size={14} className="text-gray-400" /> Make Private</> : <><Globe size={14} className="text-green-600" /> Publish Note</>}
                          </button>
                          <button onClick={() => { handleMoveNote(note.id, null); setOpenMenuId(null); }} className="w-full text-left px-4 py-2.5 text-sm text-gray-700 hover:bg-gray-50 flex items-center gap-2">
                            <FolderOpen size={14} className="text-gray-400" /> Move to Root
                          </button>
                          <button onClick={() => { if(confirm("Delete note?")) deleteNote(note.id); setOpenMenuId(null); }} className="w-full text-left px-4 py-2.5 text-sm flex items-center gap-2 hover:bg-red-50 text-red-600 font-medium">
                            <Trash2 size={14} /> Delete
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </motion.div>
            ))}

          </div>
        </>
      )}
    </div>
  );
}
