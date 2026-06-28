"use client";

import { useEffect, useRef, useState, useCallback } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  ArrowLeft, Save, Trash2, Tag, ChevronDown,
  Check, Clock, Hash, Image as ImageIcon, ExternalLink,
  Globe, Lock, Download,
} from "lucide-react";
import { useNotesStore, ALL_NOTE_CATEGORIES, countWords } from "@/store/notes";
import { useFolderStore } from "@/store/folders";
import dynamic from "next/dynamic";

import { CapybaraLoader } from "@/components/ui/CapybaraLoader";

// Dynamically import editor to avoid SSR issues with TipTap
const NoteEditor = dynamic(
  () => import("@/components/notes/NoteEditor").then(m => ({ default: m.NoteEditor })),
  { ssr: false, loading: () => (
    <div className="flex-1 flex flex-col items-center justify-center">
      <CapybaraLoader />
      <p className="text-sm mt-4 font-medium" style={{ color: "var(--text-muted)" }}>Loading editor…</p>
    </div>
  )}
);

// ─────────────────────────────────────────────────────────────
// Tag input
// ─────────────────────────────────────────────────────────────
function TagInput({ tags, onChange }: { tags: string[]; onChange: (t: string[]) => void }) {
  const [input, setInput] = useState("");
  const addTag = (raw: string) => {
    const t = raw.trim().toLowerCase().replace(/\s+/g, "-");
    if (t && !tags.includes(t)) onChange([...tags, t]);
    setInput("");
  };
  return (
    <div className="flex flex-wrap items-center gap-1.5 px-3 py-2 rounded-xl border min-h-9"
      style={{ background: "var(--bg-sunken)", borderColor: "var(--border-subtle)" }}>
      {tags.map(t => (
        <span key={t}
          className="flex items-center gap-1 text-[11px] font-semibold px-2 py-0.5 rounded-full"
          style={{ background: "var(--green-100)", color: "var(--green-800)" }}>
          #{t}
          <button onClick={() => onChange(tags.filter(x => x !== t))} className="hover:opacity-70">×</button>
        </span>
      ))}
      <input
        value={input}
        onChange={e => setInput(e.target.value)}
        onKeyDown={e => {
          if (e.key === "Enter" || e.key === ",") { e.preventDefault(); addTag(input); }
          if (e.key === "Backspace" && !input && tags.length) onChange(tags.slice(0, -1));
        }}
        placeholder={tags.length === 0 ? "Add tags…" : ""}
        className="bg-transparent text-xs outline-none flex-1 min-w-[60px]"
        style={{ color: "var(--text-primary)" }}
      />
    </div>
  );
}

// ─────────────────────────────────────────────────────────────
// Page Wrapper (Fix Hydration Mismatch & Stale State)
// ─────────────────────────────────────────────────────────────
export default function CreateNotePage() {
  const [isMounted, setIsMounted] = useState(false);
  const isLoaded = useNotesStore(s => s.isLoaded);

  useEffect(() => setIsMounted(true), []);

  if (!isMounted || !isLoaded) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center h-screen" style={{ background: "var(--bg-base)" }}>
        <CapybaraLoader />
        <p className="text-sm mt-4 font-medium" style={{ color: "var(--text-muted)" }}>Loading notes...</p>
      </div>
    );
  }

  return <CreateNotePageInner />;
}

// ─────────────────────────────────────────────────────────────
// Page Content
// ─────────────────────────────────────────────────────────────
function CreateNotePageInner() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const existingId = searchParams.get("id");

  const { createNote, updateNote, deleteNote, getNote } = useNotesStore();

  // Load existing note or init state
  const existing = existingId ? getNote(existingId) : null;
  const noteIdRef = useRef<string | null>(existingId);

  const { folders } = useFolderStore();
  const folder = existing?.folderId ? folders.find(f => f.id === existing.folderId) : null;
  const backUrl = folder ? `/dashboard/folders/${folder.slug}` : "/notes";

  const [title, setTitle]     = useState(existing?.title ?? "Untitled Note");
  const [content, setContent] = useState(existing?.content ?? '{"type":"doc","content":[{"type":"paragraph"}]}');
  const [category, setCategory] = useState(existing?.category ?? "general");
  const [tags, setTags]       = useState<string[]>(existing?.tags ?? []);
  const [wordCount, setWordCount] = useState(existing?.wordCount ?? 0);
  const [publishStatus, setPublishStatus] = useState<"draft" | "in_review" | "published">(existing?.publishStatus ?? "draft");
  const [savedAt, setSavedAt] = useState<Date | null>(null);
  const [saving, setSaving]   = useState(false);
  const [showCatMenu, setShowCatMenu] = useState(false);
  const [showDownloadMenu, setShowDownloadMenu] = useState(false);
  const saveTimer = useRef<ReturnType<typeof setTimeout>>(null);

  const catMeta = ALL_NOTE_CATEGORIES.find(c => c.value === category) ?? ALL_NOTE_CATEGORIES[0];

  // Auto-save on content change
  const handleContentChange = useCallback((json: string, wc: number) => {
    setContent(json);
    setWordCount(wc);
    setSaving(true);
    if (saveTimer.current) clearTimeout(saveTimer.current);
    saveTimer.current = setTimeout(() => {
      save(json, wc);
    }, 1200);
  }, []);

  const save = useCallback((c = content, wc = wordCount) => {
    const patch = { title, content: c, category: category as any, tags, wordCount: wc, publishStatus };
    if (noteIdRef.current) {
      updateNote(noteIdRef.current, patch);
    } else {
      const id = createNote(patch);
      noteIdRef.current = id;
      // Update URL without reload
      window.history.replaceState({}, "", `/notes/create?id=${id}`);
    }
    setSavedAt(new Date());
    setSaving(false);
  }, [title, content, category, tags, wordCount, publishStatus, createNote, updateNote]);

  // Save on title/category/tags/published change (debounced)
  useEffect(() => {
    if (saveTimer.current) clearTimeout(saveTimer.current);
    saveTimer.current = setTimeout(() => { if (noteIdRef.current || title !== "Untitled Note") save(); }, 800);
    return () => { if (saveTimer.current) clearTimeout(saveTimer.current); };
  }, [title, category, tags, publishStatus]);

  const togglePublish = () => {
    let nextStatus: "draft" | "in_review" | "published" = "in_review";
    if (publishStatus === "published" || publishStatus === "in_review") {
      nextStatus = "draft";
    }
    setPublishStatus(nextStatus);
    if (noteIdRef.current) updateNote(noteIdRef.current, { publishStatus: nextStatus });
    
    if (nextStatus === "in_review") {
      alert("Note submitted for review. An admin will review it before publishing.");
    }
  };

  const handleDownload = async (format: "pdf" | "pptx") => {
    const element = document.querySelector(".ProseMirror") as HTMLElement;
    if (!element) return;

    if (format === "pdf") {
      // html2canvas (used by html2pdf) crashes on modern CSS color functions like lab() or oklch()
      // We temporarily monkey-patch getComputedStyle to intercept and fallback these colors
      const originalGetComputedStyle = window.getComputedStyle;
      window.getComputedStyle = function(el, pseudoElt) {
        const style = originalGetComputedStyle(el, pseudoElt);
        return new Proxy(style, {
          get(target, prop) {
            if (prop === 'getPropertyValue') {
              return function(propName: string) {
                const val = target.getPropertyValue(propName);
                if (typeof val === 'string' && (val.includes('lab(') || val.includes('oklch(') || val.includes('color(') || val.includes('lch('))) {
                  return 'rgb(0, 0, 0)'; // fallback for html2canvas
                }
                return val;
              };
            }
            const val = target[prop as keyof CSSStyleDeclaration];
            if (typeof val === 'function') {
              return val.bind(target);
            }
            if (typeof val === 'string' && (val.includes('lab(') || val.includes('oklch(') || val.includes('color(') || val.includes('lch('))) {
              return 'rgb(0, 0, 0)'; // fallback for html2canvas
            }
            return val;
          }
        });
      };

      try {
        document.body.classList.add('pdf-exporting');
        const html2pdf = (await import("html2pdf.js")).default;
        const opt = {
          margin: [0.5, 0.5, 0.5, 0.5],
          filename: `${title.replace(/\s+/g, '_') || 'note'}.pdf`,
          image: { type: 'jpeg' as const, quality: 0.98 },
          html2canvas: { scale: 2, useCORS: true },
          jsPDF: { unit: 'in', format: 'letter', orientation: 'portrait' },
          pagebreak: { avoid: ['img', 'h1', 'h2', 'h3'] }
        };
        await html2pdf().set(opt).from(element).save();
      } finally {
        window.getComputedStyle = originalGetComputedStyle;
        document.body.classList.remove('pdf-exporting');
      }
    } else if (format === "pptx") {
      const pptxgen = (await import("pptxgenjs")).default;
      const pres = new pptxgen();
      
      // Title Slide
      const slide = pres.addSlide();
      slide.addText(title || "Untitled Note", { x: 1, y: 2, w: 8, h: 1.5, fontSize: 36, bold: true, align: pres.AlignH.center });
      slide.addText(`Category: ${category}`, { x: 1, y: 3.5, w: 8, h: 1, fontSize: 18, color: "666666", align: pres.AlignH.center });
      
      let textGroup: any[] = [];
      const flushText = () => {
        if (textGroup.length > 0) {
          const txtSlide = pres.addSlide();
          txtSlide.addText(textGroup, { x: 0.5, y: 0.5, w: 9, h: 4.5, valign: pres.AlignV.top, autoPaged: true });
          textGroup = [];
        }
      };
      
      Array.from(element.children).forEach((child: any) => {
        const imgNode = child.tagName === "IMG" ? child : child.querySelector("img");
        if (imgNode) {
          flushText();
          const src = imgNode.getAttribute("src");
          const alt = imgNode.getAttribute("alt") || "Figure Image";
          if (src) {
            const imgSlide = pres.addSlide();
            imgSlide.background = { fill: "F5F2EC" }; 
            imgSlide.addImage({ path: src, x: 1, y: 0.5, w: 8, h: 3.5, sizing: { type: "contain", w: 8, h: 3.5 } });
            imgSlide.addText(alt, { x: 1, y: 4.2, w: 8, h: 0.5, fontSize: 14, color: "333333", align: pres.AlignH.center, italic: true });
          }
        }

        const text = child.innerText;
        if (!text) return;

        if (child.tagName === "H1" || child.tagName === "H2") {
          textGroup.push({ text: text, options: { fontFace: "Georgia", fontSize: 26, bold: true, color: "1B4332", breakLine: true } });
          textGroup.push({ text: " ", options: { fontSize: 16, breakLine: true } }); // Height management (spacing)
        } else if (child.tagName === "H3") {
          textGroup.push({ text: text, options: { fontFace: "Georgia", fontSize: 20, bold: true, color: "2D6A4F", breakLine: true } });
          textGroup.push({ text: " ", options: { fontSize: 12, breakLine: true } }); // Height management
        } else {
          textGroup.push({ text: text, options: { fontFace: "Arial", fontSize: 14, color: "5C564E", breakLine: true } });
          textGroup.push({ text: " ", options: { fontSize: 14, breakLine: true } }); // Height management
        }
      });
      flushText();
      
      pres.writeFile({ fileName: `${title.replace(/\\s+/g, '_') || 'note'}.pptx` });
    }
  };

  const handleDelete = () => {
    if (!noteIdRef.current) { router.push("/notes"); return; }
    if (!confirm("Delete this note? This cannot be undone.")) return;
    deleteNote(noteIdRef.current);
    router.push("/notes");
  };

  return (
    <div className="flex flex-col h-screen overflow-hidden" style={{ background: "var(--bg-base)" }}>

      {/* ── Top bar ─────────────────────────────────────────── */}
      <div className="flex items-center justify-between px-4 py-3 flex-shrink-0">
        
        {/* Left side actions */}
        <div className="flex items-center gap-2">
          <Link href={backUrl} className="flex items-center justify-center w-8 h-8 rounded-lg transition-all hover:bg-[var(--bg-sunken)]"
            style={{ color: "var(--text-secondary)", cursor: "pointer" }}>
            <ArrowLeft size={18} />
          </Link>
          <div className="flex items-center gap-2 text-[10px] ml-2" style={{ color: "var(--text-muted)" }}>
            {saving ? (
              <><div className="w-3 h-3 border-2 rounded-full animate-spin" style={{ borderColor: "var(--green-400)", borderTopColor: "transparent" }} /> Saving…</>
            ) : savedAt ? (
              <><Clock size={11} /> Saved {savedAt.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}</>
            ) : null}
          </div>
        </div>

        {/* Right side actions */}
        <div className="flex items-center gap-3">
          {/* Category picker */}
          <div className="relative">
            <button onClick={() => setShowCatMenu(v => !v)}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all hover:bg-[var(--bg-sunken)]"
              style={{ color: "var(--text-secondary)", cursor: "pointer" }}>
              {catMeta.emoji} {catMeta.label} <ChevronDown size={12} />
            </button>
            {showCatMenu && (
              <div className="absolute top-10 right-0 rounded-2xl border shadow-xl z-50 py-1.5 overflow-y-auto"
                style={{ background: "var(--bg-surface)", borderColor: "var(--border-subtle)", width: 200, maxHeight: 320 }}>
                {ALL_NOTE_CATEGORIES.map(c => (
                  <button key={c.value} onClick={() => { setCategory(c.value); setShowCatMenu(false); }}
                    className="w-full flex items-center gap-2.5 px-3 py-2 hover:bg-[var(--bg-sunken)] transition-colors text-left"
                    style={{ background: category === c.value ? "var(--green-50)" : "transparent", cursor: "pointer" }}>
                    <span>{c.emoji}</span>
                    <span className="text-xs font-medium" style={{ color: "var(--text-primary)" }}>{c.label}</span>
                    {category === c.value && <Check size={11} style={{ color: "var(--green-600)", marginLeft: "auto" }} />}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Download buttons */}
          <div className="relative border-r pr-3 mr-1 border-[var(--border-subtle)]">
            <button onClick={() => setShowDownloadMenu(v => !v)}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-[11px] font-semibold transition-all hover:bg-[var(--bg-sunken)]"
              title="Download Note"
              style={{ color: "var(--text-secondary)", cursor: "pointer" }}>
              <Download size={14} /> Download <ChevronDown size={12} />
            </button>
            {showDownloadMenu && (
              <div className="absolute top-10 right-3 rounded-xl border shadow-xl z-50 py-1.5 min-w-[140px]"
                style={{ background: "var(--bg-surface)", borderColor: "var(--border-subtle)" }}>
                <button onClick={() => { handleDownload("pdf"); setShowDownloadMenu(false); }}
                  className="w-full flex items-center gap-2.5 px-3 py-2 hover:bg-[var(--bg-sunken)] transition-colors text-left"
                  style={{ color: "var(--text-primary)", cursor: "pointer" }}>
                  <span className="text-xs font-semibold">PDF Document</span>
                </button>
                <button onClick={() => { handleDownload("pptx"); setShowDownloadMenu(false); }}
                  className="w-full flex items-center gap-2.5 px-3 py-2 hover:bg-[var(--bg-sunken)] transition-colors text-left"
                  style={{ color: "var(--text-primary)", cursor: "pointer" }}>
                  <span className="text-xs font-semibold">PowerPoint</span>
                </button>
              </div>
            )}
          </div>

          {/* Publish toggle — only for the 12 bio categories, not "general" */}
          {category !== "general" && (
            <button onClick={togglePublish}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-all"
              title={publishStatus === "published" ? "Published" : publishStatus === "in_review" ? "In Review — click to cancel" : "Draft — click to submit for review"}
              style={publishStatus === "published"
                ? { background: "#E8F5E9", color: "#2E7D32", cursor: "pointer" }
                : publishStatus === "in_review" 
                ? { background: "var(--amber-100)", color: "#92400E", cursor: "pointer" }
                : { background: "var(--bg-sunken)", color: "var(--text-muted)", cursor: "pointer" }
              }>
              {publishStatus === "published" ? <><Globe size={12} /> Published</> 
               : publishStatus === "in_review" ? <><Clock size={12} /> In Review</>
               : <><Lock size={12} /> Submit Review</>}
            </button>
          )}

          {/* Open in new tab (Studio link) */}
          <Link href="/studio" target="_blank"
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all hover:bg-[var(--bg-sunken)]"
            title="Open Figure Studio"
            style={{ color: "var(--text-secondary)", cursor: "pointer" }}>
            <ImageIcon size={13} /> Studio
          </Link>

          {/* Delete */}
          <button onClick={handleDelete}
            className="flex items-center justify-center w-8 h-8 rounded-lg transition-all hover:bg-red-50 hover:text-red-500"
            style={{ color: "var(--text-muted)", cursor: "pointer" }} title="Delete note">
            <Trash2 size={15} />
          </button>
        </div>
      </div>

      {/* ── Editor Area ─────────────────────────── */}
      <NoteEditor
        content={content}
        onChange={handleContentChange}
      >
        {/* Note Header Info (Icon & Title) */}
        <div className="group relative">
          <div className="text-5xl mb-2 select-none opacity-80 hover:opacity-100 transition-opacity cursor-pointer">
            {catMeta.emoji}
          </div>
          <textarea
            value={title}
            onChange={e => {
              setTitle(e.target.value);
              e.target.style.height = 'inherit';
              e.target.style.height = `${e.target.scrollHeight}px`;
            }}
            placeholder="Untitled Note"
            className="w-full text-4xl font-extrabold bg-transparent outline-none resize-none overflow-hidden"
            style={{ color: "var(--text-primary)", lineHeight: 1.2, '--tw-placeholder-color': 'var(--text-muted)' } as any}
            rows={1}
          />
        </div>

        {/* Tag Bar inside the document */}
        <div className="flex items-center gap-2">
          <Hash size={14} style={{ color: "var(--text-muted)", flexShrink: 0 }} />
          <TagInput tags={tags} onChange={setTags} />
          {wordCount > 0 && (
            <span className="text-xs ml-2 opacity-50" style={{ color: "var(--text-muted)" }}>
              {wordCount} words
            </span>
          )}
        </div>
      </NoteEditor>
    </div>
  );
}
