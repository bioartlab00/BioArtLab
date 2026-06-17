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
  Heading1, Heading2, Heading3,
  Highlighter, Image as ImageIcon, Subscript as SubIcon, Superscript as SupIcon,
  Pilcrow,
} from "lucide-react";
import { useCallback, useRef, useState } from "react";
import "./editor.css";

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
      className="flex items-center justify-center w-7 h-7 rounded-md text-xs transition-all disabled:opacity-30"
      style={{
        background: active ? "var(--green-100)" : "transparent",
        color: active ? "var(--green-800)" : "var(--text-secondary)",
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
  onChange: (json: string, wordCount: number) => void;
  editable?: boolean;
}

export function NoteEditor({ content, onChange, editable = true }: NoteEditorProps) {
  const fileRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);

  const editor = useEditor({
    extensions: [
      StarterKit.configure({ heading: { levels: [1, 2, 3] } }),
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
    ],
    content: (() => {
      try { return JSON.parse(content); } catch { return content || "<p></p>"; }
    })(),
    editable,
    onUpdate: ({ editor }) => {
      const json = JSON.stringify(editor.getJSON());
      const text = editor.getText();
      const wc = text.trim() ? text.trim().split(/\s+/).length : 0;
      onChange(json, wc);
    },
  });

  const insertImage = useCallback(async (file: File) => {
    if (!editor) return;
    setUploading(true);
    try {
      const src = await compressForEditor(file);
      editor.chain().focus().setImage({ src }).run();
    } finally { setUploading(false); }
  }, [editor]);

  if (!editor) return null;

  const can = {
    bold:      editor.isActive("bold"),
    italic:    editor.isActive("italic"),
    underline: editor.isActive("underline"),
    strike:    editor.isActive("strike"),
    code:      editor.isActive("code"),
    h1:        editor.isActive("heading", { level: 1 }),
    h2:        editor.isActive("heading", { level: 2 }),
    h3:        editor.isActive("heading", { level: 3 }),
    para:      editor.isActive("paragraph"),
    ul:        editor.isActive("bulletList"),
    ol:        editor.isActive("orderedList"),
    left:      editor.isActive({ textAlign: "left" }),
    center:    editor.isActive({ textAlign: "center" }),
    right:     editor.isActive({ textAlign: "right" }),
    hl:        editor.isActive("highlight"),
    sub:       editor.isActive("subscript"),
    sup:       editor.isActive("superscript"),
    link:      editor.isActive("link"),
  };

  return (
    <div className="flex flex-col flex-1 min-h-0">
      {editable && (
        <div
          className="flex flex-wrap items-center gap-0.5 px-4 py-2 border-b sticky top-0 z-10"
          style={{ background: "var(--bg-surface)", borderColor: "var(--border-subtle)" }}
        >
          {/* Paragraph styles */}
          <TB onClick={() => editor.chain().focus().setParagraph().run()} active={can.para} title="Paragraph">
            <Pilcrow size={13} />
          </TB>
          <TB onClick={() => editor.chain().focus().toggleHeading({ level: 1 }).run()} active={can.h1} title="Heading 1">
            <Heading1 size={13} />
          </TB>
          <TB onClick={() => editor.chain().focus().toggleHeading({ level: 2 }).run()} active={can.h2} title="Heading 2">
            <Heading2 size={13} />
          </TB>
          <TB onClick={() => editor.chain().focus().toggleHeading({ level: 3 }).run()} active={can.h3} title="Heading 3">
            <Heading3 size={13} />
          </TB>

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
          <TB
            onClick={() => {
              if (can.link) { editor.chain().focus().unsetLink().run(); return; }
              const url = window.prompt("Enter URL:");
              if (url) editor.chain().focus().setLink({ href: url }).run();
            }}
            active={can.link} title="Link">
            <Link2 size={13} />
          </TB>

          {/* Image upload */}
          <TB onClick={() => fileRef.current?.click()} active={false} title="Insert image" disabled={uploading}>
            <ImageIcon size={13} />
          </TB>
          <input ref={fileRef} type="file" accept="image/*" className="hidden"
            onChange={async e => { const f = e.target.files?.[0]; if (f) await insertImage(f); e.target.value = ""; }} />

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

      {/* Editor area */}
      <div className="flex-1 overflow-y-auto">
        <EditorContent editor={editor} className="note-editor-content" />
      </div>
    </div>
  );
}
