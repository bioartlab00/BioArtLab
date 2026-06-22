"use client";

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
import {
  Bold, Italic, Underline, Strikethrough, Code, Link2,
  List, ListOrdered, Minus, Undo2, Redo2,
  AlignLeft, AlignCenter, AlignRight,
  Highlighter, Image as ImageIcon, Subscript as SubIcon, Superscript as SupIcon,
  Sparkles, BookOpen, Tag, ChevronDown
} from "lucide-react";
import { useCallback, useState, useMemo } from "react";
import "./editor.css";

// Import custom extensions
import { CalloutExtension } from "./extensions/CalloutBlock";
import { SummaryExtension } from "./extensions/SummaryBlock";
import { KeyTermsExtension } from "./extensions/KeyTermsBlock";
import { DiagramExtension } from "./extensions/DiagramBlock";
import { DiagramPickerModal } from "./DiagramPickerModal";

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
        type="button"
        onClick={() => setOpen(!open)}
        className="flex items-center gap-1.5 h-7 px-2.5 rounded-md text-xs font-semibold hover:bg-[var(--bg-sunken)] transition-all border"
        style={{ color: "var(--text-secondary)", borderColor: "var(--border-subtle)", background: "var(--bg-surface)", cursor: "pointer" }}
      >
        <span>{currentHeading}</span>
        <ChevronDown size={11} className="opacity-60" />
      </button>

      {open && (
        <>
          <div className="fixed inset-0 z-40" onClick={() => setOpen(false)} />
          <div
            className="absolute top-8 left-0 rounded-xl border shadow-xl z-50 py-1 overflow-hidden"
            style={{ background: "var(--bg-surface)", borderColor: "var(--border-subtle)", width: 140 }}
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
        </>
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
}

export function NoteEditor({ content, onChange, editable = true, children }: NoteEditorProps) {
  const [isDiagramModalOpen, setIsDiagramModalOpen] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [showLinkInput, setShowLinkInput] = useState(false);
  const [, forceUpdate] = useState({});

  const extensions = useMemo(() => [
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
  ], []);

  const editor = useEditor({
    immediatelyRender: false,
    extensions,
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
    <div className="flex flex-col flex-grow min-h-0 overflow-hidden w-full h-full">
      {editable && (
        <div
          className="flex flex-wrap items-center gap-0.5 px-4 py-2 border-b flex-shrink-0 sticky top-0 z-10"
          style={{ background: "var(--bg-surface)", borderColor: "var(--border-subtle)" }}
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
          <div className="relative flex items-center">
            <TB
              onClick={() => {
                if (can.link) { editor.chain().focus().unsetLink().run(); return; }
                setShowLinkInput(true);
              }}
              active={can.link} title="Link">
              <Link2 size={13} />
            </TB>

            {showLinkInput && (
              <>
                <div className="fixed inset-0 z-40" onClick={() => setShowLinkInput(false)} />
                <div
                  className="absolute top-8 left-0 rounded-xl border shadow-xl z-50 p-2 flex items-center gap-2"
                  style={{ background: "var(--bg-surface)", borderColor: "var(--border-subtle)", width: 260 }}
                >
                  <input
                    type="url"
                    placeholder="https://..."
                    className="flex-1 text-xs px-2 py-1.5 rounded border focus:outline-none"
                    style={{ background: "var(--bg-base)", borderColor: "var(--border-subtle)", color: "var(--text-primary)" }}
                    autoFocus
                    onKeyDown={(e) => {
                      if (e.key === "Enter") {
                        const val = e.currentTarget.value;
                        if (val) editor.chain().focus().setLink({ href: val }).run();
                        setShowLinkInput(false);
                      } else if (e.key === "Escape") {
                        setShowLinkInput(false);
                      }
                    }}
                  />
                  <button
                    onClick={(e) => {
                      const input = e.currentTarget.previousElementSibling as HTMLInputElement;
                      const val = input.value;
                      if (val) editor.chain().focus().setLink({ href: val }).run();
                      setShowLinkInput(false);
                    }}
                    className="px-3 py-1.5 rounded text-xs font-semibold text-white transition-all hover:opacity-90"
                    style={{ background: "var(--green-600)" }}
                  >
                    Add
                  </button>
                </div>
              </>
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
    </div>
  );
}
