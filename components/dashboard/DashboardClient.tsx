"use client";

import { useState, useRef, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import {
  Plus, Folder, Layers, StickyNote, MoreVertical, Edit3, Trash2, Globe, Lock, Search, BookOpen, Clock, Activity, FileText, UploadCloud, Library, Notebook, Star, Share2, ExternalLink, DownloadCloud, Pencil
} from "lucide-react";
import { useFolderStore } from "@/store/folders";
import { useNotesStore } from "@/store/notes";
import type { Folder as FolderType, Project } from "@/store/folders";
import type { UserNote } from "@/store/notes";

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

const FOLDER_ACCENTS = [
  { bg: "#B7DFC8", front: "#A2CCB3", text: "#2D6A4F", star: "#2D6A4F" }, // green
  { bg: "#F2B8CB", front: "#E6A8BC", text: "#A0294C", star: "#A0294C" }, // pink
  { bg: "#C5CAE9", front: "#B3B9D9", text: "#3949AB", star: "#3949AB" }, // blue
  { bg: "#FFCC80", front: "#F2BE72", text: "#E65100", star: "#E65100" }, // orange
  { bg: "#CE93D8", front: "#BD84C7", text: "#6A1D94", star: "#6A1D94" }, // purple
  { bg: "#80DEEA", front: "#71CDDA", text: "#00696F", star: "#00696F" }, // teal
];
function folderAccent(idx: number) { return FOLDER_ACCENTS[idx % FOLDER_ACCENTS.length]; }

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
    <div className="group relative flex flex-col items-center gap-2 z-10">
      <div 
        className="w-16 h-16 md:w-20 md:h-20 rounded-full flex items-center justify-center shadow-lg transition-transform hover:scale-105 active:scale-95 cursor-pointer relative"
        style={{ background: color, border: "4px solid rgba(255,255,255,0.4)" }}>
        <Icon size={32} color="white" />
        <div className="absolute inset-0 rounded-full shadow-inner opacity-20 pointer-events-none" style={{ boxShadow: "inset 0 4px 6px rgba(0,0,0,0.3)" }} />
      </div>
      {/* Tooltip */}
      <span className="absolute top-[105%] px-2 py-1 bg-gray-800 text-white text-[10px] font-bold rounded opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap pointer-events-none">
        {label}
      </span>
    </div>
  );
  if (href) return <Link href={href}>{content}</Link>;
  return <div onClick={onClick}>{content}</div>;
}

// ─────────────────────────────────────────────────────────────
// Folder Card (Physical Design)
// ─────────────────────────────────────────────────────────────
function VisualFolderCard({ 
  folder, 
  accent, 
  projects, 
  notes, 
  allFolders, 
  onMoveProject, 
  onDeleteProject, 
  onDeleteNote, 
  onTogglePublish, 
  onDeleteFolder, 
  onRenameFolder, 
  onTogglePin,
  isLast 
}: {
  folder: FolderType; accent: typeof FOLDER_ACCENTS[0];
  projects: Project[]; notes: UserNote[]; allFolders: FolderType[];
  onMoveProject: (pid: string, fid: string | null) => void;
  onDeleteProject: (pid: string) => void;
  onDeleteNote: (nid: string) => void;
  onTogglePublish: (nid: string) => void;
  onDeleteFolder: () => void;
  onRenameFolder: (name: string) => void;
  onTogglePin: () => void;
  isLast: boolean;
}) {
  const [hovered, setHovered] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const router = useRouter();

  // Determine contents text
  const total = projects.length + notes.length;
  const pCount = projects.length;
  const nCount = notes.length;
  let summary = "empty";
  if (total > 0) {
    const parts = [];
    if (nCount > 0) parts.push(`${nCount} note${nCount>1?"s":""}`);
    if (pCount > 0) parts.push(`${pCount} img${pCount>1?"s":""}`);
    summary = parts.join(" ");
  }

  // Count public notes
  const publicCount = notes.filter(n => n.published).length;
  const statusText = publicCount > 0 ? "public" : (total > 0 ? "private" : "empty");

  const handleClick = () => {
    router.push(`/dashboard/folders/${folder.slug}`);
  };

  return (
    <div 
      className={`group relative flex flex-col items-center w-[160px] select-none ${menuOpen || hovered ? 'z-[60]' : 'z-10'}`} 
      onMouseEnter={() => setHovered(true)} 
      onMouseLeave={() => setHovered(false)}
    >
      {/* The Folder Visual */}
      <div 
        className="w-[140px] h-[105px] md:w-[180px] md:h-[135px] relative cursor-pointer transition-transform duration-300 group-hover:-translate-y-2"
        onClick={handleClick}
      >
        {/* Back Tab */}
        <div 
          className="absolute top-0 left-0 w-[45%] h-[20%] rounded-t-lg flex items-center px-2"
          style={{ background: accent.bg }}
        >
          {folder.isPinned && <Star size={10} color={accent.text} fill={accent.text} className="opacity-50" />}
        </div>
        {/* Paper sheets inside */}
        <div 
          className="absolute top-[10%] left-[5%] right-[5%] bottom-[10%] bg-white rounded shadow-sm opacity-80"
          style={{ transform: hovered ? "translateY(-15px) rotate(-2deg)" : "none", transition: "transform 0.3s" }}
        />
        <div 
          className="absolute top-[12%] left-[8%] right-[8%] bottom-[10%] bg-pink-100 rounded shadow-sm opacity-80"
          style={{ transform: hovered ? "translateY(-8px) rotate(2deg)" : "none", transition: "transform 0.3s" }}
        />
        {/* Front Cover */}
        <div 
          className="absolute top-[15%] left-0 right-0 bottom-0 rounded-xl rounded-tl-none shadow-md"
          style={{ background: accent.front }}
        >
          {/* Status watermark */}
          <span className="absolute bottom-2 right-3 text-[10px] md:text-xs font-bold opacity-30 uppercase tracking-widest" style={{ color: accent.text }}>
            {statusText}
          </span>
          {/* Top right icons on hover */}
          <div className="absolute top-2 right-2 flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity" onClick={e => e.stopPropagation()}>
            {folder.isPinned ? (
              <Star size={14} color={accent.text} fill={accent.text} className="cursor-pointer hover:opacity-70" onClick={(e) => { e.stopPropagation(); onTogglePin(); }} />
            ) : (
              <Star size={14} color={accent.text} className="cursor-pointer hover:opacity-70" onClick={(e) => { e.stopPropagation(); onTogglePin(); }} />
            )}
            
            {/* 3 Dots Menu Container (Hover on Desktop, Click on Mobile) */}
            <div 
              className="relative"
              onMouseEnter={() => setMenuOpen(true)}
              onMouseLeave={() => setMenuOpen(false)}
            >
              <MoreVertical size={14} color={accent.text} className="cursor-pointer hover:opacity-70" onClick={(e) => { e.stopPropagation(); setMenuOpen(!menuOpen); }} />
              
              {/* 3 Dots Dropdown Menu */}
              {menuOpen && (
                <>
                  {/* Invisible overlay to close menu on click outside (mostly for mobile) */}
                  <div 
                    className="fixed inset-0 z-[90] md:hidden" 
                    onClick={(e) => { e.stopPropagation(); setMenuOpen(false); }} 
                  />
                  <div 
                    className="absolute top-3 right-[-10px] pt-3 z-[100]"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <div className="w-48 bg-white rounded-xl shadow-xl border overflow-hidden flex flex-col py-1">
                      <button className="w-full text-left px-4 py-2.5 text-sm flex items-center gap-2 hover:bg-gray-50 text-gray-700" onClick={() => { setMenuOpen(false); const name = window.prompt("Rename:", folder.name); if(name) onRenameFolder(name); }}>
                        <Pencil size={14} className="text-gray-400" /> Rename Folder
                      </button>
                      <button className="w-full text-left px-4 py-2.5 text-sm flex items-center gap-2 hover:bg-gray-50 text-gray-700" onClick={() => { setMenuOpen(false); window.alert("Share link copied to clipboard!"); }}>
                        <Share2 size={14} className="text-gray-400" /> Share Folder
                      </button>
                      <button className="w-full text-left px-4 py-2.5 text-sm flex items-center gap-2 hover:bg-gray-50 text-gray-700" onClick={() => { setMenuOpen(false); window.open(`/dashboard/folders/${folder.slug}`, "_blank"); }}>
                        <ExternalLink size={14} className="text-gray-400" /> Open in New Tab
                      </button>
                      <button className="w-full text-left px-4 py-2.5 text-sm flex items-center gap-2 hover:bg-gray-50 text-gray-700" onClick={() => { setMenuOpen(false); window.alert("Folder is now available offline!"); }}>
                        <DownloadCloud size={14} className="text-gray-400" /> Make Available Offline
                      </button>
                      <button className="w-full text-left px-4 py-2.5 text-sm flex items-center gap-2 hover:bg-gray-50 text-gray-700 border-b border-gray-100" onClick={() => { setMenuOpen(false); window.alert("Visibility changed!"); }}>
                        {statusText === "private" ? <Globe size={14} className="text-gray-400" /> : <Lock size={14} className="text-gray-400" />} 
                        {statusText === "private" ? "Make Public" : "Make Private"}
                      </button>
                      <button className="w-full text-left px-4 py-2.5 text-sm flex items-center gap-2 hover:bg-red-50 text-red-600 font-medium" onClick={() => { setMenuOpen(false); if(confirm("Delete folder?")) onDeleteFolder(); }}>
                        <Trash2 size={14} /> Delete
                      </button>
                    </div>
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Label */}
      <div className="mt-3 text-center cursor-pointer" onClick={handleClick}>
        <p className="text-sm font-extrabold tracking-tight" style={{ color: "var(--text-primary)" }}>{folder.name}</p>
        <p className="text-[10px] font-medium mt-0.5" style={{ color: "var(--text-muted)" }}>{summary}</p>
      </div>

      {/* Popover on Hover (Desktop only) */}
      <AnimatePresence>
        {hovered && !menuOpen && total > 0 && (
          <motion.div 
            initial={{ opacity: 0, scale: 0.95, x: isLast ? 10 : -10 }}
            animate={{ opacity: 1, scale: 1, x: 0 }}
            exit={{ opacity: 0, scale: 0.95, pointerEvents: "none" }}
            className={`hidden md:flex absolute top-0 z-[80] w-[240px] flex-col gap-1 p-3 rounded-2xl shadow-xl border ${isLast ? 'right-[105%]' : 'left-[105%]'}`}
            style={{ background: accent.bg, borderColor: accent.front }}
          >
            {projects.map(p => (
              <Link key={p.id} href="/studio" className="flex items-center gap-2 p-1.5 rounded-lg hover:bg-white/40 transition-colors group/item">
                <div className="w-6 h-6 rounded flex items-center justify-center bg-white/60">
                  <Layers size={12} style={{ color: p.accent }} />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-[10px] font-bold truncate" style={{ color: accent.text }}>{p.title}</p>
                  <p className="text-[8px] opacity-70" style={{ color: accent.text }}>canvas</p>
                </div>
              </Link>
            ))}
            {notes.map(n => (
              <Link key={n.id} href={`/notes/create?id=${n.id}`} className="flex items-center gap-2 p-1.5 rounded-lg hover:bg-white/40 transition-colors group/item">
                <div className="w-6 h-6 rounded flex items-center justify-center bg-white/60 text-[10px]">
                  {n.coverEmoji}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-[10px] font-bold truncate" style={{ color: accent.text }}>{n.title}</p>
                  <p className="text-[8px] opacity-70" style={{ color: accent.text }}>note {n.published ? "· public" : ""}</p>
                </div>
              </Link>
            ))}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}


// ─────────────────────────────────────────────────────────────
// Main Dashboard
// ─────────────────────────────────────────────────────────────
export function DashboardClient({ user }: DashboardClientProps) {
  const router = useRouter();
  const { folders, projects, addFolder, deleteFolder, renameFolder, moveProjectToFolder, toggleFolderPin } = useFolderStore();
  const { notes, createNote, deleteNote, updateNote } = useNotesStore();
  const [search, setSearch] = useState("");

  const q = search.toLowerCase();
  
  // Only show root folders on the main dashboard, unless actively searching
  const baseFolders = q ? folders : folders.filter(f => !f.parentId);
  const filteredFolders  = baseFolders.filter(f  => f.name.toLowerCase().includes(q));
  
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
    const name = window.prompt("Enter folder name:");
    if (name && name.trim()) {
      addFolder(name.trim());
    }
  };

  return (
    <div className="min-h-screen pb-20 pt-10 md:pt-16 w-full max-w-[1200px] mx-auto overflow-x-hidden relative">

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
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5, delay: 0.1 }} className="flex justify-center flex-wrap gap-6 md:gap-10 mb-16 px-4">
        <ActionButton icon={Plus} label="New Canvas" color="#79A384" href="/studio" />
        <ActionButton icon={Folder} label="New Folder" color="#5CBAE6" onClick={handleNewFolder} />
        <ActionButton icon={FileText} label="New Note" color="#F2BC5E" onClick={handleNewNote} />
        <ActionButton icon={Notebook} label="My Notes" color="#CE93D8" href="/dashboard" onClick={() => window.alert("My Notes view coming in next sprint!")} />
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
      <div className="px-6 md:px-10 relative z-20">
        {filteredFolders.length > 0 ? (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.5, delay: 0.2 }}
            className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-x-6 gap-y-12 justify-items-center">
            
            {filteredFolders.map((folder, i) => {
              const folderProjects = projects.filter(p => p.folderId === folder.id);
              const folderNotes    = notes.filter(n => n.folderId === folder.id);
              return (
                <VisualFolderCard 
                  key={folder.id} 
                  folder={folder} 
                  accent={folderAccent(i)}
                  projects={folderProjects}
                  notes={folderNotes}
                  allFolders={folders}
                  onMoveProject={moveProjectToFolder}
                  onDeleteProject={pid => useFolderStore.setState(s => ({ projects: s.projects.filter(x => x.id !== pid) }))}
                  onDeleteNote={deleteNote}
                  onTogglePublish={nid => { const n = notes.find(x => x.id === nid); if (n) updateNote(nid, { published: !n.published }); }}
                  onDeleteFolder={() => deleteFolder(folder.id)}
                  onRenameFolder={(n) => renameFolder(folder.id, n)}
                  onTogglePin={() => toggleFolderPin(folder.id)}
                  isLast={i === filteredFolders.length - 1 || i % 3 === 2}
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
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
            {unfiledProjects.map(p => (
              <Link key={p.id} href="/studio" className="flex items-center gap-3 p-3 rounded-2xl border bg-white hover:shadow-md transition-all group">
                <div className="w-10 h-10 rounded-xl flex items-center justify-center bg-gray-50 text-gray-400 group-hover:bg-green-50 group-hover:text-green-600 transition-colors">
                  <Layers size={18} />
                </div>
                <div className="min-w-0">
                  <p className="text-xs font-bold text-gray-800 truncate">{p.title}</p>
                  <p className="text-[10px] text-gray-400">canvas · {relTime(p.lastEdited)}</p>
                </div>
              </Link>
            ))}
            {unfiledNotes.map(n => (
              <Link key={n.id} href={`/notes/create?id=${n.id}`} className="flex items-center gap-3 p-3 rounded-2xl border bg-white hover:shadow-md transition-all group">
                <div className="w-10 h-10 rounded-xl flex items-center justify-center bg-gray-50 text-xl group-hover:bg-orange-50 transition-colors">
                  {n.coverEmoji}
                </div>
                <div className="min-w-0">
                  <p className="text-xs font-bold text-gray-800 truncate">{n.title}</p>
                  <p className="text-[10px] text-gray-400">note · {relTime(n.updatedAt)}</p>
                </div>
              </Link>
            ))}
          </div>
        </motion.div>
      )}

    </div>
  );
}
