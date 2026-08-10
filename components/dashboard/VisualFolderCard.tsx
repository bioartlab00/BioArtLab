"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Search, MoreVertical, Layers, StickyNote, Star, Pencil, ExternalLink, Trash2 } from "lucide-react";
import type { Folder as FolderType, Project } from "@/store/folders";
import type { UserNote } from "@/store/notes";
import { DeleteFolderModal } from "./DeleteFolderModal";
import { RenameFolderModal } from "./RenameFolderModal";
import "./VisualFolderCard.css";

export const FOLDER_ACCENTS = [
  { bg: "#B7DFC8", front: "#A2CCB3", text: "#2D6A4F", star: "#2D6A4F" }, // green
  { bg: "#F2B8CB", front: "#E6A8BC", text: "#A0294C", star: "#A0294C" }, // pink
  { bg: "#C5CAE9", front: "#B3B9D9", text: "#3949AB", star: "#3949AB" }, // blue
  { bg: "#FFCC80", front: "#F2BE72", text: "#E65100", star: "#E65100" }, // orange
  { bg: "#CE93D8", front: "#BD84C7", text: "#6A1D94", star: "#6A1D94" }, // purple
  { bg: "#80DEEA", front: "#71CDDA", text: "#00696F", star: "#00696F" }, // teal
];

export function folderAccent(idx: number) {
  return FOLDER_ACCENTS[idx % FOLDER_ACCENTS.length];
}

export function VisualFolderCard({ 
  folder, 
  accent, 
  projects, 
  notes, 
  allFolders, 
  onMoveProject, 
  onMoveNote,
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
  onMoveNote?: (nid: string, fid: string | null) => void;
  onDeleteProject: (pid: string) => void;
  onDeleteNote: (nid: string) => void;
  onTogglePublish: (nid: string, status: "draft" | "in_review" | "published", title?: string) => void;
  onDeleteFolder: () => void;
  onRenameFolder: (name: string) => void;
  onTogglePin: () => void;
  isOpenMenu: boolean;
  searchQuery: string;
  onMenuEnter: () => void;
  onMenuLeave: () => void;
}) {
  const [isOpen, setIsOpen] = useState(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [isRenameModalOpen, setIsRenameModalOpen] = useState(false);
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
  const topItems = allItems.slice(0, 5);

  const handleOpenFolder = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    router.push(`/dashboard/folders/${folder.slug}`);
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = "move";
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    const type = e.dataTransfer.getData("type");
    const id = e.dataTransfer.getData("id");
    
    if (type === "canvas" && id) {
      onMoveProject(id, folder.id);
    } else if (type === "note" && id) {
      if (onMoveNote) onMoveNote(id, folder.id);
    }
  };

  return (
    <div 
      className={`group relative flex flex-col items-center w-[170px] select-none ${isOpenMenu || isOpen ? 'z-[60]' : 'z-10'}`}
      onDragOver={handleDragOver}
      onDrop={handleDrop}
    >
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
                  router.push(isProject ? `/studio/${item.id}` : `/notes/create?id=${item.id}`);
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
            <button className="cursor-pointer w-full text-left px-4 py-2.5 text-sm flex items-center gap-2 hover:bg-gray-50 text-gray-700" onClick={(e) => { e.preventDefault(); onMenuLeave(); handleOpenFolder(e); }}>
              <ExternalLink size={14} className="text-gray-400" /> Open Folder
            </button>
            <button className="cursor-pointer w-full text-left px-4 py-2.5 text-sm flex items-center gap-2 hover:bg-gray-50 text-gray-700 border-t border-gray-100" onClick={(e) => { e.preventDefault(); onMenuLeave(); setIsRenameModalOpen(true); }}>
              <Pencil size={14} className="text-gray-400" /> Rename Folder
            </button>
            <button className="cursor-pointer w-full text-left px-4 py-2.5 text-sm flex items-center gap-2 hover:bg-gray-50 text-gray-700" onClick={(e) => { e.preventDefault(); onMenuLeave(); onTogglePin(); }}>
              <Star size={14} className="text-gray-400" /> {folder.isPinned ? "Unpin Folder" : "Pin Folder"}
            </button>
            <button className="cursor-pointer w-full text-left px-4 py-2.5 text-sm flex items-center gap-2 hover:bg-gray-50 text-gray-700" onClick={(e) => { e.preventDefault(); onMenuLeave(); window.open(`/dashboard/folders/${folder.slug}`, "_blank"); }}>
              <ExternalLink size={14} className="text-gray-400" /> Open in New Tab
            </button>
            <button className="cursor-pointer w-full text-left px-4 py-2.5 text-sm flex items-center gap-2 hover:bg-red-50 text-red-600 font-medium border-t border-gray-100" onClick={(e) => { e.preventDefault(); onMenuLeave(); setIsDeleteModalOpen(true); }}>
              <Trash2 size={14} /> Delete
            </button>
          </div>
        </div>
      )}

      <DeleteFolderModal
        isOpen={isDeleteModalOpen}
        onClose={() => setIsDeleteModalOpen(false)}
        folderName={folder.name}
        onConfirm={onDeleteFolder}
      />

      <RenameFolderModal
        isOpen={isRenameModalOpen}
        onClose={() => setIsRenameModalOpen(false)}
        currentName={folder.name}
        onConfirm={onRenameFolder}
      />
    </div>
  );
}
