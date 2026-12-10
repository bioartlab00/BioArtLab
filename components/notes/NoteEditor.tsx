"use client";

import { createPortal } from "react-dom";
import { useEditor, EditorContent } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import UnderlineExt from "@tiptap/extension-underline";
import ImageExt from "@tiptap/extension-image";
import Subscript from "@tiptap/extension-subscript";
import Superscript from "@tiptap/extension-superscript";
import TextAlign from "@tiptap/extension-text-align";
import Highlight from "@tiptap/extension-highlight";
import { Color } from "@tiptap/extension-color";
import { TextStyle } from "@tiptap/extension-text-style";
import Placeholder from "@tiptap/extension-placeholder";
import Link from "@tiptap/extension-link";
import { Table as TiptapTable } from "@tiptap/extension-table";
import { TableRow } from "@tiptap/extension-table-row";
import { TableCell } from "@tiptap/extension-table-cell";
import { TableHeader } from "@tiptap/extension-table-header";
import {
  Bold, Italic, Underline, Strikethrough, Code, Link2,
  List, ListOrdered, Minus, Undo2, Redo2,
  AlignLeft, AlignCenter, AlignRight,
  Highlighter, Image as ImageIcon, Subscript as SubIcon, Superscript as SupIcon,
  Sparkles, BookOpen, Tag, ChevronDown, Table as TableIcon, Trash2, Type, Download, FileText, Presentation
} from "lucide-react";
import { useCallback, useState, useMemo, useRef, useEffect } from "react";
import "./editor.css";

// Import custom extensions
import { CalloutExtension } from "./extensions/CalloutBlock";
import { SummaryExtension } from "./extensions/SummaryBlock";
import { KeyTermsExtension } from "./extensions/KeyTermsBlock";
import { DiagramExtension } from "./extensions/DiagramBlock";
import { DiagramPickerModal } from "./DiagramPickerModal";
import { exportToPDF } from "@/utils/export-pdf";
import { exportToPPTX } from "@/utils/export-pptx";
import { createClient } from "@/utils/supabase/client";
import { LoginPromptModal } from "@/components/auth/LoginPromptModal";

// ─────────────────────────────────────────────────────────────
// Image compression (same as canvas)
// ─────────────────────────────────────────────────────────────
async function compressForEditor(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      const img = new window.Image();
      img.onload = () => {
        const MAX = 1280;
        const scale = img.naturalWidth > MAX ? MAX / img.naturalWidth : 1;
        const c = document.createElement("canvas");
        c.width = Math.round(img.naturalWidth * scale);
        c.height = Math.round(img.naturalHeight * scale);
        c.getContext("2d")!.drawImage(img, 0, 0, c.width, c.height);
        resolve(c.toDataURL("image/jpeg", 0.82));
      };
      img.onerror = reject;
      img.src = e.target?.result as string;
    };
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

// ─────────────────────────────────────────────────────────────
// Heading Dropdown Selector
// ─────────────────────────────────────────────────────────────
function HeadingDropdown({ editor }: { editor: any }) {
  const [open, setOpen] = useState(false);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const [menuPos, setMenuPos] = useState({ top: 0, left: 0 });

  useEffect(() => {
    if (open && buttonRef.current) {
      const rect = buttonRef.current.getBoundingClientRect();
      let left = rect.left + window.scrollX;
      if (left + 140 > window.innerWidth - 12) {
        left = window.innerWidth - 140 - 12;
      }
      setMenuPos({
        top: rect.bottom + window.scrollY + 4,
        left: Math.max(12, left),
      });
    }
  }, [open]);
  
  const currentHeading = (() => {
    if (editor.isActive("heading", { level: 1 })) return "Heading 1";
    if (editor.isActive("heading", { level: 2 })) return "Heading 2";
    if (editor.isActive("heading", { level: 3 })) return "Heading 3";
    if (editor.isActive("heading", { level: 4 })) return "Heading 4";
    if (editor.isActive("heading", { level: 5 })) return "Heading 5";
    if (editor.isActive("heading", { level: 6 })) return "Heading 6";
    return "Normal text";
  })();

  const setHeading = (level: number | null) => {
    if (level === null) {
      editor.chain().focus().setParagraph().run();
    } else {
      editor.chain().focus().toggleHeading({ level }).run();
    }
    setOpen(false);
  };

  return (
    <div className="relative">
      <button
        ref={buttonRef}
        type="button"
        onClick={() => setOpen(!open)}
        className="flex items-center gap-1.5 h-7 px-2.5 rounded-md text-xs font-semibold hover:bg-[var(--bg-sunken)] transition-all border"
        style={{ color: "var(--text-secondary)", borderColor: "var(--border-subtle)", background: "var(--bg-surface)", cursor: "pointer" }}
      >
        <span>{currentHeading}</span>
        <ChevronDown size={11} className="opacity-60" />
      </button>

      {open && typeof document !== 'undefined' && createPortal(
        <>
          <div className="fixed inset-0 z-[90]" onClick={() => setOpen(false)} />
          <div
            className="absolute rounded-xl border shadow-xl z-[100] py-1 overflow-hidden"
            style={{ 
              top: menuPos.top, left: menuPos.left,
              background: "var(--bg-surface)", borderColor: "var(--border-subtle)", width: 140 
            }}
          >
            {[
              { label: "Normal text", value: null },
              { label: "Heading 1", value: 1 },
              { label: "Heading 2", value: 2 },
              { label: "Heading 3", value: 3 },
              { label: "Heading 4", value: 4 },
              { label: "Heading 5", value: 5 },
              { label: "Heading 6", value: 6 },
            ].map((item) => (
              <button
                key={item.label}
                type="button"
                onClick={() => setHeading(item.value as any)}
                className="w-full text-left px-3 py-1.5 text-xs font-medium hover:bg-[var(--bg-sunken)] transition-colors"
                style={{
                  color: currentHeading === item.label ? "var(--green-800)" : "var(--text-primary)",
                  background: currentHeading === item.label ? "var(--green-50)" : "transparent",
                  cursor: "pointer",
                }}
              >
                {item.label}
              </button>
            ))}
          </div>
        </>,
        document.body
      )}
    </div>
  );
}

// ─────────────────────────────────────────────────────────────
// Toolbar button
// ─────────────────────────────────────────────────────────────
function TB({
  onClick, active, disabled, title, children,
}: {
  onClick: () => void; active?: boolean; disabled?: boolean; title: string; children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      onMouseDown={e => { e.preventDefault(); onClick(); }}
      disabled={disabled}
      title={title}
      className="flex items-center justify-center h-7 px-2 rounded-md text-xs font-semibold transition-all disabled:opacity-30 gap-1.5"
      style={{
        background: active ? "var(--green-100)" : "transparent",
        color: active ? "var(--green-800)" : "var(--text-secondary)",
        cursor: disabled ? "not-allowed" : "pointer",
      }}
    >
      {children}
    </button>
  );
}

function Sep() {
  return <div className="w-px h-5 mx-0.5" style={{ background: "var(--border-subtle)" }} />;
}

// ─────────────────────────────────────────────────────────────
// Main editor
// ─────────────────────────────────────────────────────────────
interface NoteEditorProps {
  content: string;
  onChange?: (json: string, wordCount: number) => void;
  editable?: boolean;
  children?: React.ReactNode;
  title?: string;
  authorName?: string;
  category?: string;
}

const editorExtensions = [
  StarterKit.configure({ heading: { levels: [1, 2, 3, 4, 5, 6] } }),
  UnderlineExt,
  Subscript,
  Superscript,
  TextStyle,
  Color,
  Highlight.configure({ multicolor: true }),
  TextAlign.configure({ types: ["heading", "paragraph"] }),
  Placeholder.configure({ placeholder: "Start writing your research note…" }),
  Link.configure({ openOnClick: false, autolink: true }),
  ImageExt.configure({ inline: false, allowBase64: true }),
  CalloutExtension,
  SummaryExtension,
  KeyTermsExtension,
  DiagramExtension,
  TiptapTable.configure({ resizable: true }),
  TableRow,
  TableHeader,
  TableCell,
];

export function NoteEditor({ content, onChange, editable = true, children, title = "Research Note", authorName = "BioArtLab Author", category = "" }: NoteEditorProps) {
  const [isDiagramModalOpen, setIsDiagramModalOpen] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [showLinkInput, setShowLinkInput] = useState(false);
  const [linkTextVal, setLinkTextVal] = useState("");
  const [linkUrlVal, setLinkUrlVal] = useState("");
  const [showDownloadMenu, setShowDownloadMenu] = useState(false);
  const [isExporting, setIsExporting] = useState(false);
  const saveTimer = useRef<ReturnType<typeof setTimeout>>(null);
  const linkButtonRef = useRef<HTMLDivElement>(null);
  const downloadButtonRef = useRef<HTMLDivElement>(null);
  const [linkMenuPos, setLinkMenuPos] = useState({ top: 0, left: 0 });
  const [downloadMenuPos, setDownloadMenuPos] = useState({ top: 0, left: 0 });
  const [showLoginPrompt, setShowLoginPrompt] = useState(false);
  const [, forceUpdate] = useState({});

  useEffect(() => {
    if (showLinkInput && linkButtonRef.current) {
      const rect = linkButtonRef.current.getBoundingClientRect();
      let left = rect.left + window.scrollX;
      // Popup max-width is 340
      if (left + 340 > window.innerWidth - 12) {
        left = window.innerWidth - 340 - 12;
      }
      setLinkMenuPos({
        top: rect.bottom + window.scrollY + 4,
        left: Math.max(8, left),
      });
    }
  }, [showLinkInput]);

  useEffect(() => {
    if (showDownloadMenu && downloadButtonRef.current) {
      const rect = downloadButtonRef.current.getBoundingClientRect();
      let left = rect.left + window.scrollX;
      if (left + 160 > window.innerWidth - 12) {
        left = window.innerWidth - 160 - 12;
      }
      setDownloadMenuPos({
        top: rect.bottom + window.scrollY + 4,
        left: Math.max(8, left),
      });
    }
  }, [showDownloadMenu]);

  const handleExportPDF = async () => {
    setShowDownloadMenu(false);
    const supabase = createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) {
      setShowLoginPrompt(true);
      return;
    }

    setIsExporting(true);
    
    try {
      const element = document.querySelector('.note-editor-content') || document.querySelector('.note-reader-content');
      if (element) {
        await exportToPDF(element as HTMLElement, title);
      }
    } finally {
      setIsExporting(false);
    }
  };

  const handleExportPPTX = async () => {
    setShowDownloadMenu(false);
    const supabase = createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) {
      setShowLoginPrompt(true);
      return;
    }

    setIsExporting(true);
    try {
      const json = editor?.getJSON();
      if (json) {
        await exportToPPTX(json, title, category, authorName);
      }
    } finally {
      setIsExporting(false);
    }
  };

  const editor = useEditor({
    immediatelyRender: false,
    extensions: editorExtensions,
    content: (() => {
      try { return JSON.parse(content); } catch { return content || "<p></p>"; }
    })(),
    editable,
    onUpdate: ({ editor }) => {
      if (onChange) {
        const json = JSON.stringify(editor.getJSON());
        const text = editor.getText();
        const wc = text.trim() ? text.trim().split(/\s+/).length : 0;
        onChange(json, wc);
      }
    },
    onTransaction: () => {
      forceUpdate({});
    },
    onSelectionUpdate: () => {
      forceUpdate({});
    },
  });

  if (!editor) return null;

  const isMarkActive = (name: string) => {
    return (
      editor.isActive(name) ||
      !!(editor.state.storedMarks &&
        editor.state.storedMarks.some((m: any) => m.type.name === name))
    );
  };

  const can = {
    bold:      isMarkActive("bold"),
    italic:    isMarkActive("italic"),
    underline: isMarkActive("underline"),
    strike:    isMarkActive("strike"),
    code:      isMarkActive("code"),
    para:      editor.isActive("paragraph"),
    ul:        editor.isActive("bulletList"),
    ol:        editor.isActive("orderedList"),
    left:      editor.isActive({ textAlign: "left" }),
    center:    editor.isActive({ textAlign: "center" }),
    right:     editor.isActive({ textAlign: "right" }),
    hl:        isMarkActive("highlight"),
    sub:       isMarkActive("subscript"),
    sup:       isMarkActive("superscript"),
    link:      editor.isActive("link"),
    callout:   editor.isActive("callout"),
    summary:   editor.isActive("summary"),
    keyTerms:  editor.isActive("keyTerms"),
    diagram:   editor.isActive("diagramBlock"),
  };

  return (
    <div className="flex flex-col flex-grow min-h-0 overflow-hidden w-full h-full relative">
      <style dangerouslySetInnerHTML={{ __html: `.hide-scroll::-webkit-scrollbar { display: none; }` }} />
      {editable && (
        <div
          className="flex items-center gap-0.5 px-4 py-2 border-b flex-shrink-0 sticky top-0 z-10 overflow-x-auto whitespace-nowrap hide-scroll"
          style={{ background: "var(--bg-surface)", borderColor: "var(--border-subtle)", msOverflowStyle: "none", scrollbarWidth: "none" }}
        >
          {/* Text Style Dropdown */}
          <HeadingDropdown editor={editor} />

          <Sep />

          {/* Inline marks */}
          <TB onClick={() => editor.chain().focus().toggleBold().run()} active={can.bold} title="Bold (⌘B)">
            <Bold size={13} />
          </TB>
          <TB onClick={() => editor.chain().focus().toggleItalic().run()} active={can.italic} title="Italic (⌘I)">
            <Italic size={13} />
          </TB>
          <TB onClick={() => editor.chain().focus().toggleUnderline().run()} active={can.underline} title="Underline (⌘U)">
            <Underline size={13} />
          </TB>
          <TB onClick={() => editor.chain().focus().toggleStrike().run()} active={can.strike} title="Strikethrough">
            <Strikethrough size={13} />
          </TB>
          <TB onClick={() => editor.chain().focus().toggleCode().run()} active={can.code} title="Inline code">
            <Code size={13} />
          </TB>

          <Sep />

          {/* Scientific */}
          <TB onClick={() => editor.chain().focus().toggleSubscript().run()} active={can.sub} title="Subscript (H₂O)">
            <SubIcon size={13} />
          </TB>
          <TB onClick={() => editor.chain().focus().toggleSuperscript().run()} active={can.sup} title="Superscript (CO²)">
            <SupIcon size={13} />
          </TB>
          <TB onClick={() => editor.chain().focus().toggleHighlight({ color: "#FFF176" }).run()} active={can.hl} title="Highlight">
            <Highlighter size={13} />
          </TB>

          <Sep />

          {/* Lists */}
          <TB onClick={() => editor.chain().focus().toggleBulletList().run()} active={can.ul} title="Bullet list">
            <List size={13} />
          </TB>
          <TB onClick={() => editor.chain().focus().toggleOrderedList().run()} active={can.ol} title="Ordered list">
            <ListOrdered size={13} />
          </TB>
          <TB onClick={() => editor.chain().focus().setHorizontalRule().run()} active={false} title="Divider">
            <Minus size={13} />
          </TB>

          <Sep />

          {/* Alignment */}
          <TB onClick={() => editor.chain().focus().setTextAlign("left").run()} active={can.left} title="Align left">
            <AlignLeft size={13} />
          </TB>
          <TB onClick={() => editor.chain().focus().setTextAlign("center").run()} active={can.center} title="Align center">
            <AlignCenter size={13} />
          </TB>
          <TB onClick={() => editor.chain().focus().setTextAlign("right").run()} active={can.right} title="Align right">
            <AlignRight size={13} />
          </TB>

          <Sep />

          {/* Link */}
          <div className="relative flex items-center" ref={linkButtonRef}>
            <TB
              onClick={() => {
                if (can.link) { editor.chain().focus().unsetLink().run(); return; }
                const { from, to } = editor.state.selection;
                setLinkTextVal(editor.state.doc.textBetween(from, to, ' '));
                setLinkUrlVal("");
                setShowLinkInput(true);
              }}
              active={can.link} title="Link">
              <Link2 size={13} />
            </TB>

            {showLinkInput && typeof document !== 'undefined' && createPortal(
              <>
                <div className="fixed inset-0 z-[90]" onClick={() => setShowLinkInput(false)} />
                <div
                  className="absolute rounded-2xl border shadow-2xl z-[100] flex items-center p-2 sm:p-3"
                  style={{ 
                    top: linkMenuPos.top, left: linkMenuPos.left,
                    background: "var(--bg-surface)", borderColor: "var(--border-subtle)", 
                    width: "calc(100vw - 16px)", maxWidth: 340 
                  }}
                >
                  <div className="flex flex-col gap-2 flex-1">
                     <div className="flex items-center gap-2 px-3 py-2 border rounded-xl" style={{ borderColor: "var(--border-subtle)" }}>
                        <Type size={16} style={{ color: "var(--text-muted)" }} />
                        <input
                           type="text"
                           placeholder="Text"
                           value={linkTextVal}
                           onChange={(e) => setLinkTextVal(e.target.value)}
                           className="flex-1 text-sm focus:outline-none bg-transparent"
                           style={{ color: "var(--text-primary)" }}
                        />
                     </div>
                     <div className="flex items-center gap-2 px-3 py-2 border-2 rounded-xl" style={{ borderColor: "var(--blue-500)", color: "var(--blue-500)" }}>
                        <Link2 size={16} />
                        <input
                           type="url"
                           placeholder="Type or paste a link"
                           value={linkUrlVal}
                           onChange={(e) => setLinkUrlVal(e.target.value)}
                           autoFocus
                           className="flex-1 text-sm focus:outline-none bg-transparent"
                           style={{ color: "var(--text-primary)" }}
                           onKeyDown={(e) => {
                             if (e.key === "Enter") {
                               if (linkUrlVal) {
                                 if (linkTextVal) {
                                   editor.chain().focus().insertContent({ type: 'text', text: linkTextVal, marks: [{ type: 'link', attrs: { href: linkUrlVal } }] }).run();
                                 } else {
                                   editor.chain().focus().setLink({ href: linkUrlVal }).run();
                                 }
                               }
                               setShowLinkInput(false);
                             } else if (e.key === "Escape") {
                               setShowLinkInput(false);
                             }
                           }}
                        />
                     </div>
                  </div>
                  <button
                    onClick={() => {
                       if (linkUrlVal) {
                         if (linkTextVal) {
                           editor.chain().focus().insertContent({ type: 'text', text: linkTextVal, marks: [{ type: 'link', attrs: { href: linkUrlVal } }] }).run();
                         } else {
                           editor.chain().focus().setLink({ href: linkUrlVal }).run();
                         }
                       }
                       setShowLinkInput(false);
                    }}
                    className="px-4 py-2 text-sm font-bold ml-2 transition-opacity hover:opacity-70"
                    style={{ color: "var(--text-muted)" }}
                  >
                    Apply
                  </button>
                </div>
              </>,
              document.body
            )}
          </div>

          <Sep />

          {/* Scientific Blocks */}
          <TB
            onClick={() => editor.chain().focus().insertContent({ 
              type: "callout",
              content: [{ type: "paragraph" }]
            }).run()}
            active={can.callout}
            title="💡 Key Insight"
          >
            <Sparkles size={13} />
            <span>Insight</span>
          </TB>

          <TB
            onClick={() => editor.chain().focus().insertContent({ 
              type: "summary",
              content: [{ type: "text", text: " " }] // Needs some text or TipTap throws if empty sometimes
            }).run()}
            active={can.summary}
            title="📖 Summary"
          >
            <BookOpen size={13} />
            <span>Summary</span>
          </TB>

          <TB
            onClick={() => editor.chain().focus().insertContent({ type: "keyTerms", attrs: { terms: [{ term: "", definition: "" }] } }).run()}
            active={can.keyTerms}
            title="🏷️ Key Terms"
          >
            <Tag size={13} />
            <span>Terms</span>
          </TB>

          <TB
            onClick={() => setIsDiagramModalOpen(true)}
            active={can.diagram}
            title="🖼️ Insert Diagram"
            disabled={uploading}
          >
            <ImageIcon size={13} />
            <span>Diagram</span>
          </TB>

          <Sep />

          {/* Table */}
          <TB
            onClick={() => editor.chain().focus().insertTable({ rows: 3, cols: 3, withHeaderRow: true }).run()}
            title="Insert Table"
            active={editor.isActive("table")}
          >
            <TableIcon size={13} />
            <span>Table</span>
          </TB>
          
          {editor.isActive("table") && (
            <>
              <TB onClick={() => editor.chain().focus().addColumnAfter().run()} title="Add Column">
                 <span className="text-[10px]">Col+</span>
              </TB>
              <TB onClick={() => editor.chain().focus().addRowAfter().run()} title="Add Row">
                 <span className="text-[10px]">Row+</span>
              </TB>
              <TB onClick={() => editor.chain().focus().deleteTable().run()} title="Delete Table">
                 <Trash2 size={11} className="text-red-500" />
              </TB>
            </>
          )}

          <Sep />

          {/* Undo / Redo */}
          <TB onClick={() => editor.chain().focus().undo().run()} active={false} disabled={!editor.can().undo()} title="Undo (⌘Z)">
            <Undo2 size={13} />
          </TB>
          <TB onClick={() => editor.chain().focus().redo().run()} active={false} disabled={!editor.can().redo()} title="Redo (⌘⇧Z)">
            <Redo2 size={13} />
          </TB>

          {uploading && (
            <div className="ml-2 flex items-center gap-1 text-[10px]" style={{ color: "var(--text-muted)" }}>
              <div className="w-3 h-3 border-2 rounded-full animate-spin" style={{ borderColor: "var(--green-400)", borderTopColor: "transparent" }} />
              Uploading…
            </div>
          )}

          {isExporting && (
            <div className="ml-2 flex items-center gap-1 text-[10px]" style={{ color: "var(--green-600)" }}>
              <div className="w-3 h-3 border-2 rounded-full animate-spin" style={{ borderColor: "var(--green-600)", borderTopColor: "transparent" }} />
              Exporting…
            </div>
          )}

          <div className="ml-auto flex items-center relative" ref={downloadButtonRef}>
            <TB
              onClick={() => setShowDownloadMenu(!showDownloadMenu)}
              active={showDownloadMenu}
              title="Export Note"
            >
              <Download size={13} />
              <span className="hidden sm:inline">Export</span>
            </TB>

            {showDownloadMenu && typeof document !== 'undefined' && createPortal(
              <>
                <div className="fixed inset-0 z-[90]" onClick={() => setShowDownloadMenu(false)} />
                <div
                  className="absolute rounded-xl border shadow-xl z-[100] py-1 flex flex-col"
                  style={{
                    top: downloadMenuPos.top, left: downloadMenuPos.left,
                    background: "var(--bg-surface)", borderColor: "var(--border-subtle)", width: 160
                  }}
                >
                  <button
                    onClick={handleExportPDF}
                    className="flex items-center gap-2 px-3 py-2 text-xs font-medium hover:bg-[var(--bg-sunken)] transition-colors text-left"
                    style={{ color: "var(--text-primary)" }}
                  >
                    <FileText size={14} style={{ color: "var(--red-500)" }} />
                    Download PDF
                  </button>
                  <button
                    onClick={handleExportPPTX}
                    className="flex items-center gap-2 px-3 py-2 text-xs font-medium hover:bg-[var(--bg-sunken)] transition-colors text-left"
                    style={{ color: "var(--text-primary)" }}
                  >
                    <Presentation size={14} style={{ color: "var(--orange-500)" }} />
                    Download PPTX
                  </button>
                </div>
              </>,
              document.body
            )}
          </div>
        </div>
      )}

      {/* Editor area - Main Scroll Container */}
      <div className="flex-1 overflow-y-auto flex justify-center w-full bg-base">
        <div className="w-full max-w-[800px] px-8 pt-6 pb-16 flex flex-col gap-4">
          {children}
          <div className="note-editor-content">
            <EditorContent editor={editor} />
          </div>
        </div>
      </div>

      {/* Diagram Picker Modal */}
      <DiagramPickerModal
        isOpen={isDiagramModalOpen}
        onClose={() => setIsDiagramModalOpen(false)}
        onSelectCanvas={(params) => {
          editor.chain().focus().insertContent({
            type: "diagramBlock",
            attrs: {
              type: "canvas",
              ...params,
            },
          }).run();
        }}
        onSelectImage={async (file) => {
          setUploading(true);
          try {
            const src = await compressForEditor(file);
            editor.chain().focus().insertContent({
              type: "diagramBlock",
              attrs: {
                type: "upload",
                src,
              },
            }).run();
          } finally {
            setUploading(false);
          }
        }}
      />
      <LoginPromptModal
        isOpen={showLoginPrompt}
        onClose={() => setShowLoginPrompt(false)}
        title="Sign in to download this note"
        description="Reading and studying notes on BioArtLab is completely free. Log in or create a free account to export notes as PDF or PowerPoint."
      />
    </div>
  );
}
