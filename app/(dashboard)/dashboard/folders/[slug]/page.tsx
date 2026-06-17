"use client";

import { useState } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import {
  FolderOpen, Plus, Clock, MoreVertical, ArrowLeft, Pencil, Trash2, FolderInput,
  ChevronRight, Share2, History, X, Globe, Lock, Edit3, StickyNote, Layers
} from "lucide-react";
import { useFolderStore } from "@/store/folders";
import { useNotesStore } from "@/store/notes";
import { useParams, useRouter } from "next/navigation";
import type { UserNote } from "@/store/notes";
import type { Project, Folder } from "@/store/folders";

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

  const [openMenuId, setOpenMenuId] = useState<string | null>(null);
  const [moveFlyoutId, setMoveFlyoutId] = useState<string | null>(null);
  const [isRenaming, setIsRenaming] = useState(false);
  const [renameName, setRenameName] = useState(folder?.name ?? "");

  const handleDelete = () => {
    if (!folder) return;
    if (window.confirm(`Delete "${folder.name}"? Projects and notes inside will be unfiled.`)) {
      deleteFolder(folder.id);
      // We also need to unfile notes
      folderNotes.forEach(n => updateNote(n.id, { folderId: null }));
      router.push("/dashboard");
    }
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

  return (
    <div className="min-h-screen p-6 md:p-10 w-full max-w-[1200px] mx-auto pb-32">
      {/* Breadcrumb */}
      <Link href="/dashboard" className="inline-flex items-center gap-2 text-sm font-medium mb-8 transition-opacity hover:opacity-70" style={{ color: "var(--text-muted)" }}>
        <ArrowLeft size={16} /> Back to Dashboard
      </Link>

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
                {folderProjects.length} canvas{folderProjects.length !== 1 ? "es" : ""} • {folderNotes.length} note{folderNotes.length !== 1 ? "s" : ""}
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
      {folderProjects.length === 0 && folderNotes.length === 0 ? (
        <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} className="flex flex-col items-center justify-center gap-6 py-24 text-center">
          <div className="w-20 h-20 rounded-3xl flex items-center justify-center" style={{ background: "var(--bg-sunken)" }}>
            <FolderOpen size={36} style={{ color: "var(--text-muted)" }} />
          </div>
          <div>
            <h2 className="text-xl font-bold mb-2" style={{ color: "var(--text-primary)" }}>Empty Folder</h2>
            <p className="text-sm max-w-sm mx-auto" style={{ color: "var(--text-muted)" }}>Start a new canvas or note in this folder.</p>
          </div>
          <div className="flex gap-3">
            <button onClick={handleNewNote} className="flex items-center gap-2 px-6 py-3 rounded-xl font-bold shadow-sm border transition-all hover:bg-gray-50">
              <StickyNote size={18} /> Add Note
            </button>
            <Link href="/studio" className="flex items-center gap-2 px-6 py-3 rounded-xl font-bold shadow-sm transition-all hover:opacity-90" style={{ background: "var(--green-800)", color: "#FFFFFF" }}>
              <Layers size={18} /> Add Canvas
            </Link>
          </div>
        </motion.div>
      ) : (
        <>
          <div className="flex gap-3 mb-6">
            <Link href="/studio" className="flex items-center gap-2 px-4 py-2 rounded-xl font-bold text-sm shadow-sm transition-all hover:opacity-90" style={{ background: "var(--green-800)", color: "#FFFFFF" }}>
              <Plus size={16} /> New Canvas
            </Link>
            <button onClick={handleNewNote} className="flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold border bg-white hover:bg-gray-50 transition-colors">
              <Plus size={16} /> New Note
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {/* CANVASES */}
            {folderProjects.map((proj, i) => (
              <motion.div key={proj.id} initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.35, delay: i * 0.05 }}>
                <div className="group relative rounded-2xl border bg-white overflow-visible transition-all hover:shadow-md" style={{ borderColor: "var(--border-subtle)" }}>
                  <Link href="/studio" className="block">
                    <div className="w-full aspect-[4/3] flex items-center justify-center relative overflow-hidden border-b rounded-t-2xl" style={{ background: "var(--bg-sunken)", borderColor: "var(--border-subtle)" }}>
                      <div className="w-16 h-16 rounded-2xl opacity-20 transition-transform duration-500 group-hover:scale-110" style={{ background: proj.accent }} />
                      <Layers size={24} className="absolute opacity-30" style={{ color: proj.accent }} />
                    </div>
                  </Link>
                  <div className="p-4 bg-white rounded-b-2xl relative">
                    <button onClick={(e) => { e.preventDefault(); e.stopPropagation(); setOpenMenuId(openMenuId === proj.id ? null : proj.id); setMoveFlyoutId(null); }} className="absolute right-3 top-4 p-1.5 rounded-lg transition-all hover:bg-gray-100 text-gray-400 z-10">
                      <MoreVertical size={16} />
                    </button>
                    {openMenuId === proj.id && (
                      <div className="absolute right-3 top-10 w-52 rounded-xl bg-white border shadow-lg py-1.5 z-30">
                        <button onClick={() => { moveProjectToFolder(proj.id, null); setOpenMenuId(null); }} className="w-full text-left px-4 py-2 text-sm text-red-500 hover:bg-red-50 flex items-center gap-2.5">
                          <X size={14} /> Remove from folder
                        </button>
                        <button onClick={() => { setMoveFlyoutId(moveFlyoutId === proj.id ? null : proj.id); }} className="w-full text-left px-4 py-2 text-sm flex items-center gap-2.5 hover:bg-gray-50 text-gray-700">
                          <FolderInput size={14} /> Move to... <ChevronRight size={12} className="ml-auto" />
                        </button>
                        {moveFlyoutId === proj.id && (
                          <div className="absolute right-full top-0 mr-1 w-48 rounded-xl bg-white border shadow-lg py-1.5 z-40 max-h-[200px] overflow-y-auto">
                            {otherFolders.map((f) => (
                              <button key={f.id} onClick={() => { moveProjectToFolder(proj.id, f.id); setOpenMenuId(null); setMoveFlyoutId(null); }} className="w-full text-left px-3 py-2 text-sm flex items-center gap-2 hover:bg-gray-50 text-gray-700">
                                {f.name}
                              </button>
                            ))}
                          </div>
                        )}
                        <button onClick={() => { useFolderStore.setState(s => ({ projects: s.projects.filter(p => p.id !== proj.id) })); setOpenMenuId(null); }} className="w-full text-left px-4 py-2 text-sm flex items-center gap-2.5 hover:bg-red-50 text-red-500 border-t mt-1 pt-1">
                          <Trash2 size={14} /> Delete canvas
                        </button>
                      </div>
                    )}
                    <Link href="/studio">
                      <h3 className="font-bold text-sm mb-1 truncate pr-6 text-gray-800">{proj.title}</h3>
                      <div className="flex items-center justify-between mt-3">
                        <span className="text-[10px] font-bold px-2 py-1 rounded-md bg-gray-100 text-gray-600 uppercase tracking-wider">CANVAS</span>
                        <span className="text-[10px] text-gray-400">{relTime(proj.lastEdited)}</span>
                      </div>
                    </Link>
                  </div>
                </div>
              </motion.div>
            ))}

            {/* NOTES */}
            {folderNotes.map((note, i) => (
              <motion.div key={note.id} initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.35, delay: (folderProjects.length + i) * 0.05 }}>
                <div className="group relative rounded-2xl border bg-white overflow-visible transition-all hover:shadow-md" style={{ borderColor: "var(--border-subtle)" }}>
                  <Link href={`/notes/create?id=${note.id}`} className="block">
                    <div className="w-full aspect-[4/3] flex items-center justify-center relative overflow-hidden border-b rounded-t-2xl" style={{ background: "var(--bg-sunken)", borderColor: "var(--border-subtle)" }}>
                      <span className="text-6xl transition-transform duration-500 group-hover:scale-110">{note.coverEmoji}</span>
                      <div className="absolute top-3 left-3">
                        <span className="text-[10px] font-bold px-2 py-1 rounded-full border bg-white/80 backdrop-blur-sm" style={{ borderColor: note.published ? "#4CAF50" : "var(--border-subtle)", color: note.published ? "#2E7D32" : "var(--text-muted)" }}>
                          {note.published ? <><Globe size={10} className="inline mr-1" /> Public</> : <><Lock size={10} className="inline mr-1" /> Private</>}
                        </span>
                      </div>
                    </div>
                  </Link>
                  <div className="p-4 bg-white rounded-b-2xl relative">
                    <button onClick={(e) => { e.preventDefault(); e.stopPropagation(); setOpenMenuId(openMenuId === note.id ? null : note.id); setMoveFlyoutId(null); }} className="absolute right-3 top-4 p-1.5 rounded-lg transition-all hover:bg-gray-100 text-gray-400 z-10">
                      <MoreVertical size={16} />
                    </button>
                    {openMenuId === note.id && (
                      <div className="absolute right-3 top-10 w-52 rounded-xl bg-white border shadow-lg py-1.5 z-30">
                        <button onClick={() => { toggleNotePublish(note.id, note.published); setOpenMenuId(null); }} className="w-full text-left px-4 py-2 text-sm hover:bg-gray-50 flex items-center gap-2.5 text-gray-700">
                          {note.published ? <><Lock size={14} className="text-gray-400" /> Make Private</> : <><Globe size={14} className="text-green-600" /> Publish Note</>}
                        </button>
                        <button onClick={() => { handleMoveNote(note.id, null); setOpenMenuId(null); }} className="w-full text-left px-4 py-2 text-sm text-red-500 hover:bg-red-50 flex items-center gap-2.5">
                          <X size={14} /> Remove from folder
                        </button>
                        <button onClick={() => { setMoveFlyoutId(moveFlyoutId === note.id ? null : note.id); }} className="w-full text-left px-4 py-2 text-sm flex items-center gap-2.5 hover:bg-gray-50 text-gray-700">
                          <FolderInput size={14} /> Move to... <ChevronRight size={12} className="ml-auto" />
                        </button>
                        {moveFlyoutId === note.id && (
                          <div className="absolute right-full top-0 mr-1 w-48 rounded-xl bg-white border shadow-lg py-1.5 z-40 max-h-[200px] overflow-y-auto">
                            {otherFolders.map((f) => (
                              <button key={f.id} onClick={() => { handleMoveNote(note.id, f.id); setOpenMenuId(null); setMoveFlyoutId(null); }} className="w-full text-left px-3 py-2 text-sm flex items-center gap-2 hover:bg-gray-50 text-gray-700">
                                {f.name}
                              </button>
                            ))}
                          </div>
                        )}
                        <button onClick={() => { if(confirm("Delete note?")) deleteNote(note.id); setOpenMenuId(null); }} className="w-full text-left px-4 py-2 text-sm flex items-center gap-2.5 hover:bg-red-50 text-red-500 border-t mt-1 pt-1">
                          <Trash2 size={14} /> Delete note
                        </button>
                      </div>
                    )}
                    <Link href={`/notes/create?id=${note.id}`}>
                      <h3 className="font-bold text-sm mb-1 truncate pr-6 text-gray-800">{note.title}</h3>
                      <div className="flex items-center justify-between mt-3">
                        <span className="text-[10px] font-bold px-2 py-1 rounded-md bg-gray-100 text-gray-600 uppercase tracking-wider">NOTE</span>
                        <span className="text-[10px] text-gray-400">{relTime(note.updatedAt)}</span>
                      </div>
                    </Link>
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
