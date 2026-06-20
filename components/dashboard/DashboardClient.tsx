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

        /* ── 3D Folder Card CSS ── */
        .folder-card {
          width: 170px; height: 130px; perspective: 1200px; cursor: pointer;
          display: flex; align-items: center; justify-content: center; position: relative;
          -webkit-tap-highlight-color: transparent; margin: auto;
        }
        .folder-toggle { display: none; }
        .folder-container {
          position: relative; width: 100%; height: 100%; transform-style: preserve-3d;
          transition: transform 0.6s cubic-bezier(0.23, 1, 0.32, 1); backface-visibility: hidden; will-change: transform;
        }
        .folder-toggle:checked ~ .folder-container { transform: rotateX(10deg) rotateY(-5deg); }
        .folder-back { position: absolute; bottom: 0; width: 100%; filter: drop-shadow(0 10px 20px rgba(0, 0, 0, 0.4)); }
        .folder-front-wrapper {
          position: absolute; bottom: -7px; width: 100%; z-index: 90;
          transform-origin: bottom; transition: transform 0.5s cubic-bezier(0.175, 0.885, 0.32, 1.275); border-radius: 12px;
        }
        .folder-label { position: absolute; top: 10px; left: 10px; width: 30px; height: 4px; background: rgba(255, 255, 255, 0.5); border-radius: 10px; }
        .counter {
          position: absolute; top: -95px; right: -50px; background-color: var(--green-600);
          padding: 4px 8px; border-radius: 50px; display: flex; align-items: center; gap: 8px;
          box-shadow: 0 10px 20px rgba(0, 0, 0, 0.3), inset 0 1px 1px rgba(255, 255, 255, 0.2);
          transform: scale(0) translateY(20px); opacity: 0; transition: all 0.5s cubic-bezier(0.34, 1.56, 0.64, 1);
          z-index: 100; pointer-events: auto;
        }
        .folder-toggle:checked ~ .folder-container .counter { transform: scale(1) translateY(0); opacity: 1; transition-delay: 0.2s; }
        .status-dot { width: 6px; height: 6px; background: #34d399; border-radius: 50%; position: relative; box-shadow: 0 0 10px #34d399; }
        .status-dot::after {
          content: ""; position: absolute; top: 0; left: 0; width: 100%; height: 100%; background: #34d399; border-radius: 50%; animation: pulse 2s infinite;
        }
        @keyframes pulse { 0% { transform: scale(1); opacity: 1; } 100% { transform: scale(3); opacity: 0; } }
        .counter-label { font-family: "Inter", sans-serif; font-size: 8px; font-weight: 800; color: black; text-transform: capitalize; }
        .counter-number { font-family: "Inter", sans-serif; font-size: 12px; font-weight: 900; color: #ffffff; text-shadow: 0 0 10px rgba(255, 255, 255, 0.5); }
        .counter:hover { background: rgba(255, 255, 255, 0.2); transform: scale(1.1) translateY(-5px) !important; cursor: help; }
        
        .file {
          position: absolute; bottom: 5px; left: 10%; width: 80%; height: 85px; border-radius: 6px; overflow: hidden;
          box-shadow: inset 0 1px 1px rgba(255, 255, 255, 0.3), 0 4px 12px rgba(0, 0, 0, 0.3);
          transition: all 0.6s cubic-bezier(0.68, -0.55, 0.265, 1.55); z-index: 0;
        }
        .file-1 { background: #ff5f6d; z-index: 25; transition-delay: 0.15s; }
        .file-2 { background: #ffc371; z-index: 24; transition-delay: 0.1s; }
        .file-3 { background: #4facfe; z-index: 23; transition-delay: 0.05s; }
        .file-4 { background: #00f2fe; z-index: 22; transition-delay: 0.02s; }
        .file-5 { background: #a18cd1; z-index: 21; transition-delay: 0s; }
        
        .shine {
          position: absolute; top: 0; left: -100%; width: 50%; height: 100%;
          background: linear-gradient(90deg, transparent, rgba(255, 255, 255, 0.4), transparent);
          transform: skewX(-20deg); transition: none;
        }
        .folder-toggle:checked ~ .folder-container .shine { left: 150%; transition: left 0.8s ease-in-out; transition-delay: 0.3s; }
        .file-text {
          font-family: "Inter", sans-serif; font-size: 9px; color: white; padding: 12px; font-weight: 800;
          text-shadow: 0 1px 3px rgba(0, 0, 0, 0.2); opacity: 0; transform: translateY(5px); transition: all 0.3s ease 0.4s;
        }
        .folder-toggle:checked ~ .folder-container .file-text { opacity: 1; transform: translateY(0); }
        .folder-toggle:checked ~ .folder-container .folder-front-wrapper { transform: rotateX(-50deg); }
        .folder-toggle:checked ~ .folder-container .file-1 { transform: translateY(-70px) rotate(-10deg) translateX(-15px) translateZ(20px); }
        .folder-toggle:checked ~ .folder-container .file-2 { transform: translateY(-55px) rotate(8deg) translateX(18px) translateZ(10px); }
        .folder-toggle:checked ~ .folder-container .file-3 { transform: translateY(-40px) rotate(-15deg) translateX(-8px); }
        .folder-toggle:checked ~ .folder-container .file-4 { transform: translateY(-25px) rotate(12deg) translateX(12px); }
        .folder-toggle:checked ~ .folder-container .file-5 { transform: translateY(-10px) rotate(-5deg); }
        .folder-toggle:checked ~ .folder-container .file:hover { cursor: pointer; filter: brightness(1.1); }
        .folder-toggle:checked ~ .folder-container .file-1:hover { transform: translateY(-80px) rotate(-10deg) translateX(-15px) translateZ(20px); }
        .folder-toggle:checked ~ .folder-container .file-2:hover { transform: translateY(-65px) rotate(8deg) translateX(18px) translateZ(10px); }
        .folder-toggle:checked ~ .folder-container .file-3:hover { transform: translateY(-50px) rotate(-15deg) translateX(-8px); }
        .folder-toggle:checked ~ .folder-container .file-4:hover { transform: translateY(-35px) rotate(12deg) translateX(12px); }
        .folder-toggle:checked ~ .folder-container .file-5:hover { transform: translateY(-20px) rotate(-5deg); }
        
        .file-icon { position: absolute; top: 10px; right: 10px; width: 14px; height: 14px; color: rgba(255, 255, 255, 0.4); transition: color 0.3s ease; }
        .file-tag {
          position: absolute; bottom: 10px; right: 10px; background: rgba(0, 0, 0, 0.5); backdrop-filter: blur(4px);
          color: rgba(255, 255, 255, 0.9); font-size: 7px; font-weight: 700; padding: 3px 6px; border-radius: 4px;
          box-shadow: 0 2px 4px rgba(0, 0, 0, 0.2); opacity: 0; transform: translateX(10px); transition: all 0.3s cubic-bezier(0.34, 1.56, 0.64, 1); pointer-events: none;
        }
        .folder-toggle:checked ~ .folder-container .file:hover .file-icon { color: rgba(255, 255, 255, 0.9); }
        .folder-toggle:checked ~ .folder-container .file-tag { opacity: 1; }

        .folder-actions-wrapper {
          position: absolute; top: -40px; left: 5%; width: 90%; height: 25px;
          display: flex; align-items: center; justify-content: space-between; gap: 8px;
          transition: all 0.5s cubic-bezier(0.68, -0.55, 0.265, 1.55); opacity: 0; z-index: 100; pointer-events: none;
        }
        .folder-toggle:checked ~ .folder-container .folder-actions-wrapper { opacity: 1; top: -80px; pointer-events: auto; }
        
        .folder-search {
          position: relative; flex-grow: 1; height: 25px; background-color: rgba(0,0,0,0.4);
          backdrop-filter: blur(10px); border-radius: 20px; display: flex; align-items: center; padding: 0 8px;
          border: 1px solid rgba(255, 255, 255, 0.2); transition: all 0.4s ease;
        }
        .folder-search:focus-within { background-color: rgba(0,0,0,0.6); }
        .search-icon { width: 12px; height: 12px; flex-shrink: 0; }
        .search-input { background: transparent; border: none; color: #ffffff; font-size: 9px; margin-left: 8px; outline: none; width: 100%; }
        .search-input::placeholder { color: rgba(255,255,255,0.7); }
        
        .folder-more-btn {
          width: 25px; height: 25px; border-radius: 50%; background-color: rgba(255,255,255,0.9); flex-shrink: 0;
          display: flex; align-items: center; justify-content: center; cursor: pointer;
          box-shadow: 0 2px 5px rgba(0,0,0,0.2); transition: all 0.2s;
        }
        .folder-more-btn:hover { background-color: white; transform: scale(1.1); }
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
  isOpenMenu,
  searchQuery,
  onMenuEnter,
  onMenuLeave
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
  isOpenMenu: boolean;
  searchQuery: string;
  onMenuEnter: () => void;
  onMenuLeave: () => void;
}) {
  const [isOpen, setIsOpen] = useState(false);
  const [localSearch, setLocalSearch] = useState("");
  const router = useRouter();

  const allItems = [...projects, ...notes]
    .filter((item) => {
      if (!localSearch) return true;
      return item.title.toLowerCase().includes(localSearch.toLowerCase());
    })
    .sort((a, b) => {
      const q = localSearch.toLowerCase() || searchQuery;
      if (q) {
        const aMatch = a.title.toLowerCase().includes(q);
        const bMatch = b.title.toLowerCase().includes(q);
        if (aMatch && !bMatch) return -1;
        if (!aMatch && bMatch) return 1;
      }
      const aTime = 'lastEdited' in a ? new Date(a.lastEdited).getTime() : 0;
      const bTime = 'lastEdited' in b ? new Date(b.lastEdited).getTime() : 0;
      return bTime - aTime;
    });
  
  const total = allItems.length;
  // The first item in topItems gets mapped to .file-1 which has z-index 25 (front-most)
  // We want the most relevant item at the front.
  const topItems = allItems.slice(0, 5);

  const handleOpenFolder = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    router.push(`/dashboard/folders/${folder.slug}`);
  };

  return (
    <div className={`group relative flex flex-col items-center w-[170px] select-none ${isOpenMenu || isOpen ? 'z-[60]' : 'z-10'}`}>
      
      {/* 3D Folder Card */}
      <label className="folder-card">
        <input 
          type="checkbox" 
          className="folder-toggle" 
          checked={isOpen}
          onChange={(e) => setIsOpen(e.target.checked)}
        />
        
        <div className="folder-container">
          <svg className="folder-back" viewBox="0 0 50 40" fill="none">
            <path d="M0 4C0 1.79086 1.79086 0 4 0H16.524C17.721 0 18.8415 0.54051 19.574 1.4673L22.426 5.0654C23.1585 5.99219 24.279 6.5327 25.476 6.5327H46C48.2091 6.5327 50 8.32356 50 10.5327V36C50 38.2091 48.2091 40 46 40H4C1.79086 40 0 38.2091 0 36V4Z" fill={accent.bg}></path>
          </svg>

          {/* Search & Actions Bar */}
          <div className="folder-actions-wrapper" onClick={e => e.preventDefault()}>
            <div className="folder-search">
              <Search className="search-icon text-white" size={12} />
              <input 
                type="text" 
                placeholder="Search..." 
                className="search-input" 
                value={localSearch}
                onChange={(e) => setLocalSearch(e.target.value)}
              />
            </div>
            
            <div 
              className="relative"
              onMouseEnter={onMenuEnter}
              onMouseLeave={onMenuLeave}
            >
              <div className="folder-more-btn">
                <MoreVertical size={14} color="#000" />
              </div>
            </div>
          </div>

          {/* Files */}
          {topItems.map((item, idx) => {
            const isProject = 'folderId' in item && !('content' in item);
            const title = item.title;
            const tag = isProject ? "Canvas" : "Note";
            const Icon = isProject ? Layers : StickyNote;
            
            return (
              <div 
                key={item.id} 
                className={`file file-${idx + 1}`}
                onClick={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  router.push(isProject ? "/studio" : `/notes/create?id=${item.id}`);
                }}
              >
                <div className="shine"></div>
                <Icon className="file-icon" />
                <div className="file-text truncate pr-6">{title}</div>
                <div className="file-tag">{tag}</div>
              </div>
            );
          })}

          {/* Folder Front & Counter */}
          <div className="folder-front-wrapper">
            <svg className="folder-front" viewBox="0 0 50 34" fill="none">
              <path d="M0 4C0 1.79086 1.79086 0 4 0H46C48.2091 0 50 1.79086 50 4V30C50 32.2091 48.2091 34 46 34H4C1.79086 34 0 32.2091 0 30V4Z" fill={accent.front}></path>
            </svg>
            <div className="folder-label"></div>
            
            <div className="counter" onClick={handleOpenFolder} title="Open Folder">
              <span className="counter-label" style={{ margin: "0 auto", fontSize: "10px", letterSpacing: "1px" }}>OPEN</span>
            </div>
          </div>
        </div>
      </label>

      {/* Label under folder */}
      <div className="mt-8 text-center cursor-pointer" onClick={handleOpenFolder}>
        <p className="text-sm font-extrabold tracking-tight" style={{ color: "var(--text-primary)" }}>
          {folder.name}
          {folder.isPinned && <Star size={10} color={accent.text} fill={accent.text} className="inline ml-1 mb-0.5 opacity-60" />}
        </p>
        <p className="text-[10px] font-medium mt-0.5" style={{ color: "var(--text-muted)" }}>
          {total} file{total !== 1 ? 's' : ''}
          {allFolders.filter(f => f.parentId === folder.id).length > 0 && 
            `, ${allFolders.filter(f => f.parentId === folder.id).length} folder${allFolders.filter(f => f.parentId === folder.id).length !== 1 ? 's' : ''}`
          }
        </p>
      </div>

      {/* 3-Dot Dropdown Menu (Moved outside 3D context) */}
      {isOpenMenu && (
        <div 
          className="absolute top-5 right-[-20px] z-[160]" 
          onMouseEnter={onMenuEnter}
          onMouseLeave={onMenuLeave}
          onClick={(e) => e.stopPropagation()}
        >
          <div className="w-48 bg-white rounded-xl shadow-xl border overflow-hidden flex flex-col py-1 text-left animate-in fade-in zoom-in-95 duration-200">
            <button className="cursor-pointer w-full text-left px-4 py-2.5 text-sm flex items-center gap-2 hover:bg-gray-50 text-gray-700" onClick={(e) => { e.preventDefault(); onMenuLeave(); const name = window.prompt("Rename:", folder.name); if(name) onRenameFolder(name); }}>
              <Pencil size={14} className="text-gray-400" /> Rename Folder
            </button>
            <button className="cursor-pointer w-full text-left px-4 py-2.5 text-sm flex items-center gap-2 hover:bg-gray-50 text-gray-700" onClick={(e) => { e.preventDefault(); onMenuLeave(); onTogglePin(); }}>
              <Star size={14} className="text-gray-400" /> {folder.isPinned ? "Unpin Folder" : "Pin Folder"}
            </button>
            <button className="cursor-pointer w-full text-left px-4 py-2.5 text-sm flex items-center gap-2 hover:bg-gray-50 text-gray-700" onClick={(e) => { e.preventDefault(); onMenuLeave(); window.open(`/dashboard/folders/${folder.slug}`, "_blank"); }}>
              <ExternalLink size={14} className="text-gray-400" /> Open in New Tab
            </button>
            <button className="cursor-pointer w-full text-left px-4 py-2.5 text-sm flex items-center gap-2 hover:bg-red-50 text-red-600 font-medium border-t border-gray-100" onClick={(e) => { e.preventDefault(); onMenuLeave(); if(confirm("Delete folder?")) onDeleteFolder(); }}>
              <Trash2 size={14} /> Delete
            </button>
          </div>
        </div>
      )}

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
  const [openMenuId, setOpenMenuId] = useState<string | null>(null);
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
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5, delay: 0.1 }} className="flex justify-center flex-wrap gap-6 md:gap-10 mb-24 px-4 relative z-30">
        <ActionButton icon={Palette} label="New Canvas" color="#79A384" href="/studio" />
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
                  accent={folderAccent(folder.colorId ?? i)}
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
