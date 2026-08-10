"use client";

import { useState, useRef, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import {
  Plus, Folder, Layers, StickyNote, MoreVertical, Edit3, Trash2, Globe, Lock, Search, BookOpen, Clock, Activity, FileText, UploadCloud, Library, Notebook, Star, Share2, ExternalLink, DownloadCloud, Pencil, Palette
} from "lucide-react";
import { useFolderStore } from "@/store/folders";
import { useNotesStore } from "@/store/notes";
import type { Folder as FolderType, Project } from "@/store/folders";
import type { UserNote } from "@/store/notes";
import { VisualFolderCard, folderAccent } from "./VisualFolderCard";
import { PublishConfirmModal } from "./PublishConfirmModal";
import { CanvasCard, NoteCard } from "./ItemCards";
import { CreateFolderModal } from "./CreateFolderModal";

// ─────────────────────────────────────────────────────────────
// Types & Accents
// ─────────────────────────────────────────────────────────────
interface DashboardClientProps {
  user: {
    id: string;
    email?: string;
    user_metadata?: { full_name?: string; name?: string };
  };
}



function relTime(iso: string) {
  const diff = (Date.now() - new Date(iso).getTime()) / 1000;
  if (diff < 60) return "just now";
  if (diff < 3600) return `${Math.floor(diff / 60)}m ago`;
  if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`;
  if (diff < 604800) return `${Math.floor(diff / 86400)}d ago`;
  return new Date(iso).toLocaleDateString();
}

// ─────────────────────────────────────────────────────────────
// Styled Search Bar (Uiverse)
// ─────────────────────────────────────────────────────────────
function DashboardSearchBar({ value, onChange }: { value: string; onChange: (v: string) => void }) {
  return (
    <div className="w-full max-w-lg mx-auto relative z-20">
      <style dangerouslySetInnerHTML={{
        __html: `
        .uiverse-container {
          position: relative;
          background: linear-gradient(135deg, #c2d6c4 0%, #a8c4ac 100%);
          border-radius: 100px;
          padding: 8px;
          width: 100%;
          z-index: 0;
        }
        .uiverse-search-container {
          position: relative;
          width: 100%;
          border-radius: 50px;
          background: linear-gradient(135deg, #e8f0e9 0%, #d5e5d7 100%);
          padding: 5px;
          display: flex;
          align-items: center;
        }
        .uiverse-search-container::after, .uiverse-search-container::before {
          content: "";
          width: 100%;
          height: 100%;
          border-radius: inherit;
          position: absolute;
        }
        .uiverse-search-container::before {
          top: -1px;
          left: -1px;
          background: linear-gradient(0deg, #e8f0e9 0%, #ffffff 100%);
          z-index: -1;
        }
        .uiverse-search-container::after {
          bottom: -1px;
          right: -1px;
          background: linear-gradient(0deg, #9bb89f 0%, #c2d6c4 100%);
          box-shadow: rgba(100, 140, 105, 0.4) 3px 3px 5px 0px, rgba(100, 140, 105, 0.4) 5px 5px 20px 0px;
          z-index: -2;
        }
        .uiverse-input {
          padding: 12px 20px;
          width: 100%;
          background: transparent;
          border: none;
          color: #2D6A4F;
          font-size: 16px;
          font-weight: 500;
          border-radius: 50px;
        }
        .uiverse-input::placeholder { color: #729c7d; }
        .uiverse-input:focus { outline: none; }
        .uiverse-search__icon {
          width: 44px;
          height: 44px;
          flex-shrink: 0;
          border-left: 2px solid white;
          border-top: 3px solid transparent;
          border-bottom: 3px solid transparent;
          border-radius: 50%;
          padding: 10px;
          margin-right: 5px;
          margin-left: 5px;
          transition: all 0.2s ease;
        }
        .uiverse-search__icon path { fill: white; }

        /* ── Hover Tooltip CSS ── */
        .hover-tooltip-container {
          position: relative;
          cursor: pointer;
        }
        .hover-tooltip {
          position: absolute;
          top: -20px;
          left: 50%;
          width: max-content;
          min-width: 140px;
          transform: translateX(-50%);
          padding: 0.5em 1em;
          opacity: 0;
          pointer-events: none;
          transition: all 0.3s cubic-bezier(0.68, -0.55, 0.265, 1.55);
          background: radial-gradient(circle at 20% 30%, rgba(255,255,255,0.15) 0%, transparent 50%), radial-gradient(circle at 80% 80%, rgba(0,0,0,0.1) 0%, transparent 50%), var(--btn-color);
          border-radius: 20px;
          box-shadow: inset 0px 4px 6px rgba(255,255,255,0.3), 0px 10px 20px rgba(0,0,0,0.2);
          border: 4px solid rgba(255,255,255,0.6);
          backdrop-filter: blur(8px);
          z-index: 50;
        }
        .hover-tooltip::before {
          position: absolute;
          content: "";
          height: 16px;
          width: 16px;
          bottom: -10px;
          left: 50%;
          transform: translate(-50%) rotate(45deg);
          background: var(--btn-color);
          border: 4px solid rgba(255,255,255,0.6);
          border-left: none;
          border-top: none;
          border-radius: 4px;
          box-shadow: 4px 4px 0px rgba(0,0,0,0.1);
        }
        .hover-tooltip-container:hover .hover-tooltip {
          top: -90px;
          opacity: 1;
          visibility: visible;
        }
        .hover-tooltip-cell {
          position: absolute;
          border-radius: 50%;
          background-color: var(--btn-color);
          box-shadow: inset -2px -2px 6px rgba(0,0,0,0.2), inset 2px 2px 6px rgba(255,255,255,0.6);
          opacity: 0.9;
          transition: transform 0.6s cubic-bezier(0.34, 1.56, 0.64, 1);
          z-index: 51;
        }
        .hover-tooltip-cell1 { width: 14px; height: 14px; top: 10px; left: 15%; transform: scale(0); }
        .hover-tooltip-cell2 { width: 22px; height: 22px; top: 10px; left: 35%; transform: scale(0); }
        .hover-tooltip-cell3 { width: 10px; height: 10px; top: 10px; left: 65%; transform: scale(0); }
        .hover-tooltip-cell4 { width: 18px; height: 18px; top: 10px; left: 85%; transform: scale(0); }
        
        .hover-tooltip-container:hover .hover-tooltip-cell1 { transform: translate(-10px, -35px) scale(1); }
        .hover-tooltip-container:hover .hover-tooltip-cell2 { transform: translate(10px, -45px) scale(1); }
        .hover-tooltip-container:hover .hover-tooltip-cell3 { transform: translate(-15px, -25px) scale(1); }
        .hover-tooltip-container:hover .hover-tooltip-cell4 { transform: translate(20px, -40px) scale(1); }
        .hover-tooltip .text {
          z-index: 52;
          position: relative;
          font-size: 16px;
          color: #fff;
          font-weight: 800;
          letter-spacing: 0.5px;
          margin: auto;
          text-align: center;
          padding: 8px 4px;
          text-shadow: 0px 2px 4px rgba(0,0,0,0.8), 0px 0px 8px rgba(0,0,0,0.6);
        }
      `}} />
      <div className="uiverse-container shadow-md">
        <div className="uiverse-search-container">
          <input
            className="uiverse-input"
            type="text"
            placeholder="Search workspaces…"
            value={value}
            onChange={(e) => onChange(e.target.value)}
          />
          <svg viewBox="0 0 24 24" className="uiverse-search__icon">
            <g>
              <path d="M21.53 20.47l-3.66-3.66C19.195 15.24 20 13.214 20 11c0-4.97-4.03-9-9-9s-9 4.03-9 9 4.03 9 9 9c2.215 0 4.24-.804 5.808-2.13l3.66 3.66c.147.146.34.22.53.22s.385-.073.53-.22c.295-.293.295-.767.002-1.06zM3.5 11c0-4.135 3.365-7.5 7.5-7.5s7.5 3.365 7.5 7.5-3.365 7.5-7.5 7.5-7.5-3.365-7.5-7.5z" />
            </g>
          </svg>
        </div>
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────
// Circular Action Button
// ─────────────────────────────────────────────────────────────
function ActionButton({ icon: Icon, label, color, onClick, href }: { icon: any, label: string, color: string, onClick?: () => void, href?: string }) {
  const content = (
    <div className="hover-tooltip-container flex flex-col items-center z-10" style={{ '--btn-color': color } as React.CSSProperties}>
      <div 
        className="w-16 h-16 md:w-20 md:h-20 rounded-full flex items-center justify-center shadow-lg transition-transform hover:scale-105 active:scale-95 cursor-pointer relative"
        style={{ background: color, border: "4px solid rgba(255,255,255,0.4)" }}>
        <Icon size={32} color="white" />
        <div className="absolute inset-0 rounded-full shadow-inner opacity-20 pointer-events-none" style={{ boxShadow: "inset 0 4px 6px rgba(0,0,0,0.3)" }} />
      </div>
      
      {/* Tooltip */}
      <div className="hover-tooltip">
        <div className="text">{label}</div>
        <div className="hover-tooltip-cell hover-tooltip-cell1"></div>
        <div className="hover-tooltip-cell hover-tooltip-cell2"></div>
        <div className="hover-tooltip-cell hover-tooltip-cell3"></div>
        <div className="hover-tooltip-cell hover-tooltip-cell4"></div>
      </div>
    </div>
  );
  if (href) return <Link href={href}>{content}</Link>;
  return <div onClick={onClick}>{content}</div>;
}



// ─────────────────────────────────────────────────────────────
// Main Dashboard
// ─────────────────────────────────────────────────────────────
export function DashboardClient({ user }: DashboardClientProps) {
  const router = useRouter();
  const { folders, projects, addFolder, deleteFolder, renameFolder, moveProjectToFolder, toggleFolderPin } = useFolderStore();
  const { notes, createNote, deleteNote, updateNote } = useNotesStore();
  const [search, setSearch] = useState("");
  const [openMenuId, setOpenMenuId] = useState<string | null>(null);
  
  // Publish Modal State
  const [publishModal, setPublishModal] = useState<{
    isOpen: boolean;
    targetStatus: "published" | "in_review" | "draft";
    noteId: string;
    noteTitle: string;
  }>({ isOpen: false, targetStatus: "draft", noteId: "", noteTitle: "" });
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const menuCloseTimeout = useRef<NodeJS.Timeout | null>(null);

  const handleMenuEnter = (id: string) => {
    if (menuCloseTimeout.current) clearTimeout(menuCloseTimeout.current);
    setOpenMenuId(id);
  };

  const handleMenuLeave = () => {
    menuCloseTimeout.current = setTimeout(() => {
      setOpenMenuId(null);
    }, 150);
  };

  const q = search.toLowerCase();
  
  // Only show root folders on the main dashboard, unless actively searching
  const filteredFolders = search 
    ? folders.filter(f => 
        f.name.toLowerCase().includes(q) || 
        projects.some(p => p.folderId === f.id && p.title.toLowerCase().includes(q)) ||
        notes.some(n => n.folderId === f.id && n.title.toLowerCase().includes(q))
      )
    : folders.filter(f => !f.parentId);
  
  // Sort pinned folders to the front
  filteredFolders.sort((a, b) => (b.isPinned ? 1 : 0) - (a.isPinned ? 1 : 0));

  const filteredProjects = q ? projects.filter(p => p.title.toLowerCase().includes(q))  : projects;
  const filteredNotes    = q ? notes.filter(n    => n.title.toLowerCase().includes(q))  : notes;

  const unfiledProjects = projects.filter(p => !p.folderId);
  const unfiledNotes    = notes.filter(n => !n.folderId);

  const handleNewNote = () => {
    const id = createNote({ category: "general", folderId: null });
    router.push(`/notes/create?id=${id}`);
  };

  const handleNewFolder = () => {
    setIsCreateModalOpen(true);
  };

  return (
    <div className="min-h-screen pb-20 pt-10 md:pt-16 w-full max-w-[1200px] mx-auto overflow-x-hidden relative">
      <CreateFolderModal isOpen={isCreateModalOpen} onClose={() => setIsCreateModalOpen(false)} parentId={null} />

      {/* ── Background Decals ── */}
      <div className="fixed top-[-10%] left-[-5%] w-[40vw] h-[40vw] rounded-full opacity-30 blur-[100px] pointer-events-none" style={{ background: "var(--green-200)" }} />
      <div className="fixed top-[40%] right-[-10%] w-[30vw] h-[30vw] rounded-full opacity-20 blur-[100px] pointer-events-none" style={{ background: "var(--green-300)" }} />

      {/* ── Header ── */}
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }} className="text-center px-4 mb-8 relative z-10">
        <h1 className="font-heading font-extrabold mb-6" style={{ fontSize: "clamp(2rem, 5vw, 3.5rem)", letterSpacing: "-0.03em", color: "var(--text-primary)" }}>
          What will you learn Today ?
        </h1>
        
        {/* Search */}
        <DashboardSearchBar value={search} onChange={setSearch} />
      </motion.div>

      {/* ── Action Buttons ── */}
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5, delay: 0.1 }} className="flex justify-center flex-wrap gap-6 md:gap-10 mb-24 px-4 relative z-30">
        <ActionButton icon={Palette} label="New Canvas" color="#79A384" href="/studio/new" />
        <ActionButton icon={Folder} label="New Folder" color="#5CBAE6" onClick={handleNewFolder} />
        <ActionButton icon={FileText} label="New Note" color="#F2BC5E" onClick={handleNewNote} />
        <ActionButton 
          icon={UploadCloud} 
          label="Upload Media" 
          color="#FF8A65" 
          onClick={() => {
            const input = document.createElement("input");
            input.type = "file";
            input.accept = "image/*";
            input.onchange = () => window.alert("File upload will sync to your Supabase storage in Phase 2!");
            input.click();
          }} 
        />
      </motion.div>

      {/* ── Visual Folder Grid ── */}
      <div className="px-6 md:px-10 relative z-20 mt-16">
        {filteredFolders.length > 0 ? (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.5, delay: 0.2 }}
            className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-x-6 gap-y-16 justify-items-center">
            
            {filteredFolders.map((folder, i) => {
              const folderProjects = projects.filter(p => p.folderId === folder.id);
              const folderNotes    = notes.filter(n => n.folderId === folder.id);
              return (
                <VisualFolderCard 
                  key={folder.id} 
                  folder={folder} 
                  accent={folderAccent(folder.colorId ?? 0)}
                  projects={folderProjects}
                  notes={folderNotes}
                  allFolders={folders}
                  onMoveProject={moveProjectToFolder}
                  onMoveNote={(nid: string, fid: string | null) => updateNote(nid, { folderId: fid })}
                  onDeleteProject={pid => useFolderStore.setState(s => ({ projects: s.projects.filter(x => x.id !== pid) }))}
                  onDeleteNote={deleteNote}
                  onTogglePublish={(nid: string, status: "draft" | "in_review" | "published", title?: string) => setPublishModal({ isOpen: true, targetStatus: status, noteId: nid, noteTitle: title || "Untitled" })}
                  onDeleteFolder={() => deleteFolder(folder.id)}
                  onRenameFolder={(n) => renameFolder(folder.id, n)}
                  onTogglePin={() => toggleFolderPin(folder.id)}
                  isOpenMenu={openMenuId === folder.id}
                  searchQuery={q}
                  onMenuEnter={() => handleMenuEnter(folder.id)}
                  onMenuLeave={handleMenuLeave}
                />
              );
            })}

          </motion.div>
        ) : (
          !search && (
            <div className="text-center py-10 opacity-60 font-medium">
              <Folder size={48} className="mx-auto mb-3" style={{ color: "var(--text-muted)" }} />
              <p>No folders yet. Create your first workspace above.</p>
            </div>
          )
        )}
      </div>

      {/* ── Unfiled Items (Only show if there are some) ── */}
      {(!search && (unfiledProjects.length > 0 || unfiledNotes.length > 0)) && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.4 }} className="px-6 md:px-10 mt-20 relative z-10">
          <div className="flex items-center gap-2 mb-4">
            <h2 className="text-sm font-bold uppercase tracking-widest text-gray-400">Unfiled Docs</h2>
            <div className="h-px bg-gray-200 flex-1" />
          </div>
          <style dangerouslySetInnerHTML={{ __html: `.hide-scroll::-webkit-scrollbar { display: none; }` }} />
          <div 
            className="flex overflow-x-auto gap-5 pb-6 pt-2 hide-scroll -mx-6 px-6 md:-mx-10 md:px-10" 
            style={{ scrollbarWidth: 'none', msOverflowStyle: 'none', scrollSnapType: 'x mandatory' }}
          >
            {unfiledProjects.map(proj => (
              <motion.div key={proj.id} initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} className="flex-none snap-start">
                <CanvasCard 
                  proj={proj}
                  isOpenMenu={openMenuId === proj.id}
                  onMenuEnter={() => handleMenuEnter(proj.id)}
                  onMenuLeave={handleMenuLeave}
                  onMoveProject={moveProjectToFolder}
                  onDeleteProject={(pid: string) => useFolderStore.setState(s => ({ projects: s.projects.filter(x => x.id !== pid) }))}
                  allFolders={folders}
                  currentFolderId={null}
                />
              </motion.div>
            ))}
            {unfiledNotes.map(note => (
              <motion.div key={note.id} initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} className="flex-none snap-start">
                <NoteCard 
                  note={note}
                  isOpenMenu={openMenuId === note.id}
                  onMenuEnter={() => handleMenuEnter(note.id)}
                  onMenuLeave={handleMenuLeave}
                  onTogglePublish={(nid: string, status: "draft" | "in_review" | "published", title?: string) => setPublishModal({ isOpen: true, targetStatus: status, noteId: nid, noteTitle: title || "Untitled" })}
                  onMoveNote={(nid: string, fid: string | null) => updateNote(nid, { folderId: fid })}
                  onDeleteNote={deleteNote}
                  allFolders={folders}
                  currentFolderId={null}
                />
              </motion.div>
            ))}
          </div>
        </motion.div>
      )}

      <PublishConfirmModal 
        isOpen={publishModal.isOpen}
        onClose={() => setPublishModal(prev => ({ ...prev, isOpen: false }))}
        targetStatus={publishModal.targetStatus}
        itemName={publishModal.noteTitle}
        onConfirm={() => {
          updateNote(publishModal.noteId, { publishStatus: publishModal.targetStatus });
        }}
      />
    </div>
  );
}
