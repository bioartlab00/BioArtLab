"use client";

import { useState } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import { Plus, MoreHorizontal, Layers, StickyNote, FolderOpen, FolderPlus, Pencil, Trash2, Lock, Globe, ArrowLeft, FolderInput, ChevronRight, Share2, History, X, Edit3 } from "lucide-react";
import { useFolderStore } from "@/store/folders";
import { useNotesStore } from "@/store/notes";
import { useParams, useRouter } from "next/navigation";
import type { UserNote } from "@/store/notes";
import type { Project, Folder } from "@/store/folders";
import { CreateFolderModal } from "@/components/dashboard/CreateFolderModal";
import { DeleteFolderModal } from "@/components/dashboard/DeleteFolderModal";
import { PublishConfirmModal } from "@/components/dashboard/PublishConfirmModal";
import { CanvasCard, NoteCard, relTime } from "@/components/dashboard/ItemCards";
import { VisualFolderCard, folderAccent } from "@/components/dashboard/VisualFolderCard";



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
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [isRedirecting, setIsRedirecting] = useState(false);
  const [publishModal, setPublishModal] = useState<{
    isOpen: boolean;
    targetStatus: "published" | "in_review" | "draft";
    noteId: string;
    noteTitle: string;
  }>({ isOpen: false, targetStatus: "draft", noteId: "", noteTitle: "" });

  const handleDelete = () => {
    if (!folder) return;
    setIsDeleteModalOpen(true);
  };

  const performDelete = () => {
    if (!folder) return;
    setIsRedirecting(true);
    deleteFolder(folder.id);
    router.replace("/dashboard");
  };

  const handleRename = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!folder || !renameName.trim()) return;
    
    const newName = renameName.trim();
    const newSlug = newName.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");
    
    if (newSlug !== folder.slug) {
      setIsRedirecting(true);
      renameFolder(folder.id, newName);
      router.replace(`/dashboard/folders/${newSlug}`);
    } else {
      renameFolder(folder.id, newName);
      setIsRenaming(false);
    }
  };

  const handleNewNote = () => {
    if (!folder) return;
    const id = createNote({ category: "general", folderId: folder.id });
    router.push(`/notes/create?id=${id}`);
  };

  const toggleNotePublish = (id: string, status: "published" | "in_review" | "draft", title: string) => {
    setPublishModal({ isOpen: true, targetStatus: status, noteId: id, noteTitle: title || "Untitled" });
  };

  const handleMoveNote = (noteId: string, folderId: string | null) => {
    updateNote(noteId, { folderId });
  };

  if (!folder) {
    if (isRedirecting) {
      return (
        <div className="min-h-screen flex flex-col items-center justify-center" style={{ background: "var(--bg-base)" }}>
          <div className="w-8 h-8 border-2 rounded-full animate-spin" style={{ borderColor: "var(--green-400)", borderTopColor: "transparent" }} />
        </div>
      );
    }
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
      <DeleteFolderModal isOpen={isDeleteModalOpen} onClose={() => setIsDeleteModalOpen(false)} folderName={folder.name} onConfirm={performDelete} />

      <PublishConfirmModal 
        isOpen={publishModal.isOpen}
        onClose={() => setPublishModal(prev => ({ ...prev, isOpen: false }))}
        targetStatus={publishModal.targetStatus}
        itemName={publishModal.noteTitle}
        onConfirm={() => {
          updateNote(publishModal.noteId, { publishStatus: publishModal.targetStatus });
        }}
      />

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
            <button onClick={() => setIsCreateModalOpen(true)} className="flex items-center gap-2 px-6 py-3 rounded-full font-bold shadow-sm border transition-all hover:bg-gray-50 text-gray-700 hover:scale-105 cursor-pointer">
              <FolderPlus size={18} /> Add Folder
            </button>
            <button onClick={handleNewNote} className="flex items-center gap-2 px-6 py-3 rounded-full font-bold shadow-sm border transition-all hover:bg-gray-50 text-gray-700 hover:scale-105 cursor-pointer">
              <StickyNote size={18} /> Add Note
            </button>
            <Link href="/studio/new" className="flex items-center gap-2 px-6 py-3 rounded-full font-bold shadow-sm transition-all hover:scale-105 cursor-pointer" style={{ background: "var(--green-800)", color: "#FFFFFF" }}>
              <Layers size={18} /> Add Canvas
            </Link>
          </div>
        </motion.div>
      ) : (
        <>
          <div className="flex flex-wrap gap-4 mb-10">
            <Link href="/studio/new" className="flex items-center gap-2 px-6 py-2.5 rounded-full font-bold text-sm shadow-sm transition-all hover:scale-105 cursor-pointer" style={{ background: "var(--green-800)", color: "#FFFFFF" }}>
              <Plus size={18} /> New Canvas
            </Link>
            <button onClick={handleNewNote} className="flex items-center gap-2 px-6 py-2.5 rounded-full font-bold text-sm bg-white text-gray-800 border transition-all hover:scale-105 hover:border-orange-300 hover:text-orange-600 shadow-sm cursor-pointer">
              <Plus size={18} /> New Note
            </button>
            <button onClick={() => setIsCreateModalOpen(true)} className="flex items-center gap-2 px-6 py-2.5 rounded-full font-bold text-sm bg-white text-gray-800 border transition-all hover:scale-105 hover:border-blue-300 hover:text-blue-600 shadow-sm cursor-pointer">
              <FolderPlus size={18} /> New Folder
            </button>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-x-6 gap-y-16 justify-items-center">
            {/* SUBFOLDERS */}
            {subfolders.map((f, i) => (
              <motion.div key={f.id} initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.3, delay: i * 0.05 }} className="w-full flex justify-center">
                <VisualFolderCard 
                  folder={f} 
                  accent={folderAccent(f.colorId ?? i)}
                  projects={projects.filter(p => p.folderId === f.id)}
                  notes={notes.filter(n => n.folderId === f.id)}
                  allFolders={folders}
                  onMoveProject={moveProjectToFolder}
                  onMoveNote={handleMoveNote}
                  onDeleteProject={pid => useFolderStore.setState(s => ({ projects: s.projects.filter(x => x.id !== pid) }))}
                  onDeleteNote={deleteNote}
                  onTogglePublish={(nid, status, title) => toggleNotePublish(nid, status, title || "Untitled")}
                  onDeleteFolder={() => deleteFolder(f.id)}
                  onRenameFolder={(n) => renameFolder(f.id, n)}
                  onTogglePin={() => useFolderStore.getState().toggleFolderPin(f.id)}
                  isOpenMenu={openMenuId === f.id}
                  searchQuery={""}
                  onMenuEnter={() => setOpenMenuId(f.id)}
                  onMenuLeave={() => setOpenMenuId(null)}
                />
              </motion.div>
            ))}

            {/* CANVASES */}
            {folderProjects.map((proj, i) => (
              <motion.div key={proj.id} initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.3, delay: (subfolders.length + i) * 0.05 }} className="w-full flex justify-center">
                <CanvasCard 
                  proj={proj}
                  isOpenMenu={openMenuId === proj.id}
                  onMenuEnter={() => setOpenMenuId(proj.id)}
                  onMenuLeave={() => setOpenMenuId(null)}
                  onMoveProject={moveProjectToFolder}
                  onDeleteProject={(pid: string) => useFolderStore.setState(s => ({ projects: s.projects.filter(x => x.id !== pid) }))}
                  allFolders={folders}
                  currentFolderId={folder.id}
                />
              </motion.div>
            ))}

            {/* NOTES */}
            {folderNotes.map((note, i) => (
              <motion.div key={note.id} initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.3, delay: (subfolders.length + folderProjects.length + i) * 0.05 }} className="w-full flex justify-center">
                <NoteCard 
                  note={note}
                  isOpenMenu={openMenuId === note.id}
                  onMenuEnter={() => setOpenMenuId(note.id)}
                  onMenuLeave={() => setOpenMenuId(null)}
                  onTogglePublish={(nid: string, status: any, title: string) => toggleNotePublish(nid, status, title)}
                  onMoveNote={handleMoveNote}
                  onDeleteNote={deleteNote}
                  allFolders={folders}
                  currentFolderId={folder.id}
                />
              </motion.div>
            ))}

          </div>
        </>
      )}
    </div>
  );
}
