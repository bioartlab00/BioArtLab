import React, { useState } from "react";
import { createPortal } from "react-dom";
import { Layers, MoreHorizontal, FolderOpen, Trash2, Lock, Globe } from "lucide-react";
import { DeleteNoteModal } from "./DeleteNoteModal";

export function relTime(iso: string) {
  const diff = (Date.now() - new Date(iso).getTime()) / 1000;
  if (diff < 60) return "just now";
  if (diff < 3600) return `${Math.floor(diff / 60)}m ago`;
  if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`;
  if (diff < 604800) return `${Math.floor(diff / 86400)}d ago`;
  return new Date(iso).toLocaleDateString();
}

export function CanvasCard({ proj, isOpenMenu, onMenuEnter, onMenuLeave, onMoveProject, onDeleteProject, allFolders, currentFolderId }: any) {
  const buttonRef = React.useRef<HTMLButtonElement>(null);
  const [menuPos, setMenuPos] = useState({ top: 0, left: 0 });

  React.useEffect(() => {
    if (isOpenMenu && buttonRef.current) {
      const rect = buttonRef.current.getBoundingClientRect();
      setMenuPos({
        top: rect.bottom + window.scrollY + 4,
        left: rect.right - 192 + window.scrollX, // 192px for w-48
      });
    }
  }, [isOpenMenu]);

  return (
    <div 
      className={`group relative flex flex-col items-center w-[170px] select-none ${isOpenMenu ? 'z-[60]' : 'z-10'}`}
      draggable
      onDragStart={(e) => {
        e.dataTransfer.setData("type", "canvas");
        e.dataTransfer.setData("id", proj.id);
      }}
    >
      <div className="relative w-[170px] h-[130px] flex items-center justify-center cursor-pointer" onClick={() => window.location.href = `/studio/${proj.id}`}>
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
          <button ref={buttonRef} onClick={(e) => { e.preventDefault(); e.stopPropagation(); onMenuEnter(); }} className="p-1.5 rounded-full bg-white/60 shadow-sm backdrop-blur-md border border-white/40 transition-all text-gray-600 hover:text-gray-900 hover:bg-white hover:scale-105 cursor-pointer">
            <MoreHorizontal size={16} />
          </button>
          
          {isOpenMenu && typeof document !== 'undefined' && createPortal(
            <div 
              className="absolute z-[100]" 
              style={{ top: menuPos.top, left: menuPos.left }}
              onClick={(e) => e.stopPropagation()}
              onMouseEnter={onMenuEnter}
              onMouseLeave={onMenuLeave}
            >
              <div className="w-48 bg-white rounded-xl shadow-xl border overflow-hidden flex flex-col py-1 animate-in fade-in zoom-in-95 duration-200 text-left">
                <div className="max-h-48 overflow-y-auto">
                  <div className="px-4 py-1.5 text-[10px] font-bold text-gray-400 uppercase tracking-wider bg-gray-50/50">Move to</div>
                  <button onClick={(e) => { e.stopPropagation(); onMoveProject(proj.id, null); onMenuLeave(); }} className="w-full text-left px-4 py-2.5 text-sm hover:bg-gray-50 flex items-center gap-2 text-gray-700 cursor-pointer">
                    <FolderOpen size={14} className="text-gray-400" /> Root Workspace
                  </button>
                  {allFolders?.filter((f: any) => f.id !== currentFolderId).map((f: any) => (
                    <button key={f.id} onClick={(e) => { e.stopPropagation(); onMoveProject(proj.id, f.id); onMenuLeave(); }} className="w-full text-left px-4 py-2 text-sm hover:bg-gray-50 flex items-center gap-2 text-gray-700 cursor-pointer pl-8">
                      {f.name}
                    </button>
                  ))}
                </div>
                <div className="h-px bg-gray-100 my-1"></div>
                <button onClick={(e) => { e.stopPropagation(); if(confirm("Delete canvas?")) onDeleteProject(proj.id); onMenuLeave(); }} className="w-full text-left px-4 py-2.5 text-sm flex items-center gap-2 hover:bg-red-50 text-red-600 font-medium cursor-pointer">
                  <Trash2 size={14} /> Delete
                </button>
              </div>
            </div>,
            document.body
          )}
        </div>
      </div>
      
      <div className="mt-6 text-center cursor-pointer" onClick={() => window.location.href = `/studio/${proj.id}`}>
        <p className="text-sm font-extrabold tracking-tight truncate w-[160px]" style={{ color: "var(--text-primary)" }}>{proj.title}</p>
        <p className="text-[10px] font-medium mt-0.5 flex items-center justify-center gap-1 text-gray-500">
          <span className="w-1.5 h-1.5 rounded-full bg-green-500"></span> Canvas • <span suppressHydrationWarning>{relTime(proj.lastEdited)}</span>
        </p>
      </div>
    </div>
  );
}

export function NoteCard({ note, isOpenMenu, onMenuEnter, onMenuLeave, onTogglePublish, onMoveNote, onDeleteNote, allFolders, currentFolderId }: any) {
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const buttonRef = React.useRef<HTMLButtonElement>(null);
  const [menuPos, setMenuPos] = useState({ top: 0, left: 0 });

  React.useEffect(() => {
    if (isOpenMenu && buttonRef.current) {
      const rect = buttonRef.current.getBoundingClientRect();
      setMenuPos({
        top: rect.bottom + window.scrollY + 4,
        left: rect.right - 192 + window.scrollX, // 192px for w-48
      });
    }
  }, [isOpenMenu]);

  return (
    <div 
      className={`group relative flex flex-col items-center w-[170px] select-none ${isOpenMenu ? 'z-[60]' : 'z-10'}`}
      draggable
      onDragStart={(e) => {
        e.dataTransfer.setData("type", "note");
        e.dataTransfer.setData("id", note.id);
      }}
    >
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
          <button ref={buttonRef} onClick={(e) => { e.preventDefault(); e.stopPropagation(); onMenuEnter(); }} className="p-1.5 rounded-full bg-white/60 shadow-sm backdrop-blur-md border border-white/40 transition-all text-gray-600 hover:text-gray-900 hover:bg-white hover:scale-105 cursor-pointer">
            <MoreHorizontal size={16} />
          </button>
          
          {isOpenMenu && typeof document !== 'undefined' && createPortal(
            <div 
              className="absolute z-[100]" 
              style={{ top: menuPos.top, left: menuPos.left }}
              onClick={(e) => e.stopPropagation()}
              onMouseEnter={onMenuEnter}
              onMouseLeave={onMenuLeave}
            >
              <div className="w-48 bg-white rounded-xl shadow-xl border overflow-hidden flex flex-col py-1 animate-in fade-in zoom-in-95 duration-200 text-left">
                {note.category !== 'general' && (
                  <>
                    {note.publishStatus === 'draft' && (
                      <button onClick={(e) => { e.stopPropagation(); onTogglePublish(note.id, 'in_review', note.title); onMenuLeave(); }} className="w-full text-left px-4 py-2.5 text-sm hover:bg-gray-50 flex items-center gap-2 text-gray-700 cursor-pointer border-b border-gray-50">
                        <Globe size={14} className="text-green-600" /> Submit for Review
                      </button>
                    )}
                    {note.publishStatus === 'in_review' && (
                      <button onClick={(e) => { e.stopPropagation(); onTogglePublish(note.id, 'draft', note.title); onMenuLeave(); }} className="w-full text-left px-4 py-2.5 text-sm hover:bg-gray-50 flex items-center gap-2 text-gray-700 cursor-pointer border-b border-gray-50">
                        <Lock size={14} className="text-gray-400" /> Cancel Review (Draft)
                      </button>
                    )}
                    {note.publishStatus === 'published' && (
                      <button onClick={(e) => { e.stopPropagation(); onTogglePublish(note.id, 'draft', note.title); onMenuLeave(); }} className="w-full text-left px-4 py-2.5 text-sm hover:bg-gray-50 flex items-center gap-2 text-gray-700 cursor-pointer border-b border-gray-50">
                        <Lock size={14} className="text-gray-400" /> Unpublish to Draft
                      </button>
                    )}
                  </>
                )}
                <div className="max-h-48 overflow-y-auto">
                  <div className="px-4 py-1.5 text-[10px] font-bold text-gray-400 uppercase tracking-wider bg-gray-50/50">Move to</div>
                  <button onClick={(e) => { e.stopPropagation(); onMoveNote(note.id, null); onMenuLeave(); }} className="w-full text-left px-4 py-2.5 text-sm hover:bg-gray-50 flex items-center gap-2 text-gray-700 cursor-pointer">
                    <FolderOpen size={14} className="text-gray-400" /> Root Workspace
                  </button>
                  {allFolders?.filter((f: any) => f.id !== currentFolderId).map((f: any) => (
                    <button key={f.id} onClick={(e) => { e.stopPropagation(); onMoveNote(note.id, f.id); onMenuLeave(); }} className="w-full text-left px-4 py-2 text-sm hover:bg-gray-50 flex items-center gap-2 text-gray-700 cursor-pointer pl-8">
                      {f.name}
                    </button>
                  ))}
                </div>
                <div className="h-px bg-gray-100 my-1"></div>
                <button onClick={(e) => { e.stopPropagation(); setIsDeleteModalOpen(true); onMenuLeave(); }} className="w-full text-left px-4 py-2.5 text-sm flex items-center gap-2 hover:bg-red-50 text-red-600 font-medium cursor-pointer">
                  <Trash2 size={14} /> Delete
                </button>
              </div>
            </div>,
            document.body
          )}
        </div>
      </div>
      
      <div className="mt-6 flex flex-col items-center justify-center cursor-pointer" onClick={() => window.location.href = `/notes/create?id=${note.id}`}>
        <p className="text-sm font-extrabold tracking-tight truncate w-[160px] text-center" style={{ color: "var(--text-primary)" }}>{note.title}</p>
        
        {/* Status Badge & Meta */}
        <div className="flex items-center gap-2 mt-1">
          {note.publishStatus === 'published' ? (
            <span className="px-2 py-0.5 bg-green-100 text-green-700 text-[9px] font-bold uppercase tracking-wider rounded-md">Published</span>
          ) : note.publishStatus === 'in_review' ? (
            <span className="px-2 py-0.5 bg-orange-100 text-orange-700 text-[9px] font-bold uppercase tracking-wider rounded-md">In Review</span>
          ) : (
            <span className="px-2 py-0.5 bg-gray-100 text-gray-600 text-[9px] font-bold uppercase tracking-wider rounded-md">Draft</span>
          )}
          <span className="text-[10px] text-gray-400 font-medium whitespace-nowrap" suppressHydrationWarning>{relTime(note.updatedAt)}</span>
        </div>
      </div>

      <DeleteNoteModal 
        isOpen={isDeleteModalOpen} 
        onClose={() => setIsDeleteModalOpen(false)} 
        onConfirm={() => onDeleteNote(note.id)} 
      />
    </div>
  );
}
