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
import { VisualFolderCard, folderAccent } from "@/components/dashboard/VisualFolderCard";

function relTime(iso: string) {
  const diff = (Date.now() - new Date(iso).getTime()) / 1000;
  if (diff < 60) return "just now";
  if (diff < 3600) return `${Math.floor(diff / 60)}m ago`;
  if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`;
  if (diff < 604800) return `${Math.floor(diff / 86400)}d ago`;
  return new Date(iso).toLocaleDateString();
}

function CanvasCard({ proj, isOpenMenu, onMenuEnter, onMenuLeave, onMoveProject, onDeleteProject }: any) {
  return (
    <div className={`group relative flex flex-col items-center w-[170px] select-none ${isOpenMenu ? 'z-[60]' : 'z-10'}`}>
      <div className="relative w-[170px] h-[130px] flex items-center justify-center cursor-pointer" onClick={() => window.location.href = '/studio'}>
        <div className="absolute w-[150px] h-[110px] bg-white rounded-2xl shadow-sm border border-gray-200 transform transition-all duration-500 group-hover:rotate-6 group-hover:scale-105 group-hover:shadow-xl group-hover:border-green-300">
           <div className="absolute inset-1.5 bg-green-50 rounded-xl border border-green-100 flex items-center justify-center overflow-hidden">
             <Layers className="text-green-200 opacity-60 transition-transform duration-500 group-hover:scale-125 group-hover:rotate-12" size={48} />
             <div className="absolute -bottom-4 -right-4 w-16 h-16 bg-green-300 rounded-full blur-2xl opacity-40"></div>
           </div>
           {/* Top Binder */}
           <div className="absolute top-0 left-1/2 -translate-x-1/2 w-16 h-1.5 bg-gray-200 rounded-b-md"></div>
        </div>
        
        <div 
          className="absolute top-[14px] right-[14px] z-20 cursor-pointer"
          onMouseEnter={onMenuEnter}
          onMouseLeave={onMenuLeave}
        >
          <button onClick={(e) => { e.preventDefault(); e.stopPropagation(); onMenuEnter(); }} className="p-1.5 rounded-full bg-white/60 shadow-sm backdrop-blur-md border border-white/40 transition-all text-gray-600 hover:text-gray-900 hover:bg-white hover:scale-105 cursor-pointer">
            <MoreHorizontal size={16} />
          </button>
          
          {isOpenMenu && (
            <div className="absolute top-6 right-[-10px] z-[100]" onClick={(e) => e.stopPropagation()}>
              <div className="w-48 bg-white rounded-xl shadow-xl border overflow-hidden flex flex-col py-1 animate-in fade-in zoom-in-95 duration-200 text-left">
                <button onClick={(e) => { e.stopPropagation(); onMoveProject(proj.id, null); onMenuLeave(); }} className="w-full text-left px-4 py-2.5 text-sm hover:bg-gray-50 flex items-center gap-2 text-gray-700 cursor-pointer">
                  <FolderOpen size={14} className="text-gray-400" /> Move to Root
                </button>
                <button onClick={(e) => { e.stopPropagation(); if(confirm("Delete canvas?")) onDeleteProject(proj.id); onMenuLeave(); }} className="w-full text-left px-4 py-2.5 text-sm flex items-center gap-2 hover:bg-red-50 text-red-600 font-medium cursor-pointer">
                  <Trash2 size={14} /> Delete
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
      
      <div className="mt-6 text-center cursor-pointer" onClick={() => window.location.href = '/studio'}>
        <p className="text-sm font-extrabold tracking-tight truncate w-[160px]" style={{ color: "var(--text-primary)" }}>{proj.title}</p>
        <p className="text-[10px] font-medium mt-0.5 flex items-center justify-center gap-1 text-gray-500">
          <span className="w-1.5 h-1.5 rounded-full bg-green-500"></span> Canvas • <span suppressHydrationWarning>{relTime(proj.lastEdited)}</span>
        </p>
      </div>
    </div>
  );
}

function NoteCard({ note, isOpenMenu, onMenuEnter, onMenuLeave, onTogglePublish, onMoveNote, onDeleteNote }: any) {
  return (
    <div className={`group relative flex flex-col items-center w-[170px] select-none ${isOpenMenu ? 'z-[60]' : 'z-10'}`}>
      <div className="relative w-[170px] h-[130px] flex items-center justify-center cursor-pointer" onClick={() => window.location.href = `/notes/create?id=${note.id}`}>
        <div className="absolute w-[120px] h-[130px] bg-white rounded-r-2xl rounded-l-md shadow-sm border border-gray-200 transform transition-all duration-500 group-hover:-rotate-6 group-hover:scale-105 group-hover:shadow-xl group-hover:border-orange-300">
           {/* Binding */}
           <div className="absolute left-0 top-0 bottom-0 w-3 bg-gradient-to-b from-orange-400 to-red-500 rounded-l-md border-r border-orange-200"></div>
           
           <div className="absolute inset-0 flex items-center justify-center text-4xl transition-transform duration-500 group-hover:scale-110 ml-2">
             {note.coverEmoji}
           </div>
        </div>
        
        <div 
          className="absolute top-[8px] right-[30px] z-20 cursor-pointer"
          onMouseEnter={onMenuEnter}
          onMouseLeave={onMenuLeave}
        >
          <button onClick={(e) => { e.preventDefault(); e.stopPropagation(); onMenuEnter(); }} className="p-1.5 rounded-full bg-white/60 shadow-sm backdrop-blur-md border border-white/40 transition-all text-gray-600 hover:text-gray-900 hover:bg-white hover:scale-105 cursor-pointer">
            <MoreHorizontal size={16} />
          </button>
          
          {isOpenMenu && (
            <div className="absolute top-6 right-[-10px] z-[100]" onClick={(e) => e.stopPropagation()}>
              <div className="w-48 bg-white rounded-xl shadow-xl border overflow-hidden flex flex-col py-1 animate-in fade-in zoom-in-95 duration-200 text-left">
                <button onClick={(e) => { e.stopPropagation(); onTogglePublish(note.id); onMenuLeave(); }} className="w-full text-left px-4 py-2.5 text-sm hover:bg-gray-50 flex items-center gap-2 text-gray-700 cursor-pointer">
                  {note.published ? <><Lock size={14} className="text-gray-400" /> Make Private</> : <><Globe size={14} className="text-green-600" /> Publish Note</>}
                </button>
                <button onClick={(e) => { e.stopPropagation(); onMoveNote(note.id, null); onMenuLeave(); }} className="w-full text-left px-4 py-2.5 text-sm hover:bg-gray-50 flex items-center gap-2 text-gray-700 cursor-pointer">
                  <FolderOpen size={14} className="text-gray-400" /> Move to Root
                </button>
                <button onClick={(e) => { e.stopPropagation(); if(confirm("Delete note?")) onDeleteNote(note.id); onMenuLeave(); }} className="w-full text-left px-4 py-2.5 text-sm flex items-center gap-2 hover:bg-red-50 text-red-600 font-medium cursor-pointer">
                  <Trash2 size={14} /> Delete
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
      
      <div className="mt-6 text-center cursor-pointer" onClick={() => window.location.href = `/notes/create?id=${note.id}`}>
        <p className="text-sm font-extrabold tracking-tight truncate w-[160px]" style={{ color: "var(--text-primary)" }}>{note.title}</p>
        <p className="text-[10px] font-medium mt-0.5 flex items-center justify-center gap-1 text-gray-500">
          <span className="w-1.5 h-1.5 rounded-full bg-orange-500"></span> Note • <span suppressHydrationWarning>{relTime(note.updatedAt)}</span>
        </p>
      </div>
    </div>
  );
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
            <button onClick={() => setIsCreateModalOpen(true)} className="flex items-center gap-2 px-6 py-3 rounded-full font-bold shadow-sm border transition-all hover:bg-gray-50 text-gray-700 hover:scale-105 cursor-pointer">
              <FolderPlus size={18} /> Add Folder
            </button>
            <button onClick={handleNewNote} className="flex items-center gap-2 px-6 py-3 rounded-full font-bold shadow-sm border transition-all hover:bg-gray-50 text-gray-700 hover:scale-105 cursor-pointer">
              <StickyNote size={18} /> Add Note
            </button>
            <Link href="/studio" className="flex items-center gap-2 px-6 py-3 rounded-full font-bold shadow-sm transition-all hover:scale-105 cursor-pointer" style={{ background: "var(--green-800)", color: "#FFFFFF" }}>
              <Layers size={18} /> Add Canvas
            </Link>
          </div>
        </motion.div>
      ) : (
        <>
          <div className="flex flex-wrap gap-4 mb-10">
            <Link href="/studio" className="flex items-center gap-2 px-6 py-2.5 rounded-full font-bold text-sm shadow-sm transition-all hover:scale-105 cursor-pointer" style={{ background: "var(--green-800)", color: "#FFFFFF" }}>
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
                  onDeleteProject={pid => useFolderStore.setState(s => ({ projects: s.projects.filter(x => x.id !== pid) }))}
                  onDeleteNote={deleteNote}
                  onTogglePublish={nid => { const n = notes.find(x => x.id === nid); if (n) updateNote(nid, { published: !n.published }); }}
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
                  onTogglePublish={(nid: string) => { const n = notes.find(x => x.id === nid); if (n) updateNote(nid, { published: !n.published }); }}
                  onMoveNote={handleMoveNote}
                  onDeleteNote={deleteNote}
                />
              </motion.div>
            ))}

          </div>
        </>
      )}
    </div>
  );
}
