"use client";

import { useStudioStore, type Tool } from "@/store/studio";
import { useFolderStore } from "@/store/folders";
import {
  MousePointer2, Spline, ZoomIn, ZoomOut,
  Maximize2, Undo2, Redo2, Download, Save,
  ChevronDown, Layers, Trash2, LayoutTemplate, AppWindow, Cloud,
} from "lucide-react";
import { useRef, useState, useEffect, useCallback } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter, useParams, useSearchParams } from "next/navigation";

const TOOLS: { id: Tool; icon: React.ElementType; label: string; shortcut: string }[] = [
  { id: "select",     icon: MousePointer2, label: "Select",     shortcut: "V" },
  { id: "connection", icon: Spline,        label: "Connect",    shortcut: "L" },
];

const RATIOS = [
  { label: "16:9",  sublabel: "Widescreen",    width: 1280, height: 720  },
  { label: "4:3",   sublabel: "Standard",       width: 1024, height: 768  },
  { label: "1:1",   sublabel: "Square",         width: 800,  height: 800  },
  { label: "9:16",  sublabel: "Portrait",       width: 720,  height: 1280 },
  { label: "3:4",   sublabel: "Portrait 3:4",   width: 768,  height: 1024 },
  { label: "A4",    sublabel: "Print Portrait",  width: 794,  height: 1123 },
  { label: "A4 ↔",  sublabel: "Print Landscape", width: 1123, height: 794  },
];

export function StudioToolbar() {
  const { tool, setTool, stageConfig, setStageConfig, undo, redo, historyIndex, history, projectName, setProjectName, shapes, clearCanvas, canvasBackground, setCanvasBackground, slideSize, setSlideSize } = useStudioStore();
  const folders = useFolderStore((s) => s.folders);
  const addProject = useFolderStore((s) => s.addProject);
  const updateProject = useFolderStore((s) => s.updateProject); // Let's assume this doesn't exist yet, we will add it if needed, or we can just use set() in folders.
  
  const [isNaming, setIsNaming] = useState(false);
  const [nameVal, setNameVal] = useState(projectName);
  // Keep nameVal in sync when projectName changes from store (e.g., loaded from DB)
  useEffect(() => {
    if (!isNaming) setNameVal(projectName);
  }, [projectName, isNaming]);
  const [showExportMenu, setShowExportMenu] = useState(false);
  const [editingZoom, setEditingZoom] = useState(false);
  const [zoomInput, setZoomInput] = useState("");
  const [showBgPicker, setShowBgPicker] = useState(false);
  const [showRatioPicker, setShowRatioPicker] = useState(false);
  const stageRef = useRef<any>(null);

  const router = useRouter();
  const params = useParams();
  const searchParams = useSearchParams();
  const slug = params?.slug as string;
  const folderId = searchParams?.get("folderId");

  const zoom = Math.round(stageConfig.scale * 100);
  const canUndo = historyIndex > 0;
  const canRedo = historyIndex < history.length - 1;

  const handleZoom = (direction: "in" | "out") => {
    const cur = useStudioStore.getState().stageConfig.scale;
    const newScale = direction === "in"
      ? Math.min(2, cur * 1.25)    // max 200%
      : Math.max(0.2, cur / 1.25); // min 20%
    window.dispatchEvent(new CustomEvent("studio:zoom-to", { detail: { scale: newScale } }));
  };

  const handleResetZoom = () =>
    window.dispatchEvent(new CustomEvent("studio:fit-view"));

  const handleExportPNG = () => {
    window.dispatchEvent(new CustomEvent("studio:export-png"));
    setShowExportMenu(false);
  };

  const autoSaveRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [isDirty, setIsDirty] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  // Warn user if trying to close with unsaved changes
  useEffect(() => {
    const handleBeforeUnload = (e: BeforeUnloadEvent) => {
      if (isDirty) {
        e.preventDefault();
        e.returnValue = "You have unsaved changes. Are you sure you want to leave?";
        return e.returnValue;
      }
    };
    window.addEventListener("beforeunload", handleBeforeUnload);
    return () => window.removeEventListener("beforeunload", handleBeforeUnload);
  }, [isDirty]);

  // Ensure fresh canvas starts with "Untitled Project"
  useEffect(() => {
    if (slug === "new") {
      setProjectName("Untitled Project");
      setNameVal("Untitled Project");
    }
  }, [slug, setProjectName]);

  // The perfect auto-save architecture: Use refs to hold the latest state, 
  // bypassing any React closure or Next.js router delay staleness.
  const currentIdRef = useRef(slug);
  const latestDataRef = useRef({ projectName, shapes, folderId });
  
  useEffect(() => {
    currentIdRef.current = slug;
  }, [slug]);

  useEffect(() => {
    latestDataRef.current = { projectName, shapes, folderId };
  }, [projectName, shapes, folderId]);

  const triggerAutoSave = useCallback(() => {
    setIsDirty(true);
    if (autoSaveRef.current) clearTimeout(autoSaveRef.current);
    
    autoSaveRef.current = setTimeout(async () => {
      setIsSaving(true);
      try {
        const { projectName: name, shapes: currentShapes, folderId: fId } = latestDataRef.current;
        const actualSlug = currentIdRef.current;
        
        if (actualSlug === "new") {
          const newProj = await addProject({
            title: name,
            category: "biology",
            lastEdited: new Date().toISOString(),
            thumbnail: "",
            accent: "#ff5f6d",
            folderId: fId || null,
            shapes: currentShapes
          });
          if (newProj?.id) {
            currentIdRef.current = newProj.id; // Instantly mark as saved so subsequent saves do an update, even if router is slow!
            router.replace(`/studio/${newProj.id}`);
          }
        } else {
          await updateProject(actualSlug, { title: name, shapes: currentShapes, lastEdited: new Date().toISOString() });
        }
        console.log('[AutoSave] Saved project:', name);
        setIsDirty(false);
      } catch (err) {
        console.error('[AutoSave] Failed:', err);
      } finally {
        setIsSaving(false);
      }
    }, 1500);
  }, [addProject, updateProject, router]);

  // Auto-save whenever shapes or background changes
  useEffect(() => {
    // Only auto-save if it's not a completely empty new canvas
    if (shapes.length > 0 || currentIdRef.current !== "new") {
      triggerAutoSave();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [shapes, canvasBackground]);


  const handleSaveName = () => {
    const trimmed = nameVal.trim() || "Untitled Project";
    setProjectName(trimmed);
    setIsNaming(false);
    
    // We update the ref immediately so the auto-save picks it up without waiting for React re-render
    latestDataRef.current.projectName = trimmed;
    triggerAutoSave();
  };

  const handleSaveProject = async () => {
    const actualSlug = currentIdRef.current;
    if (!isDirty && actualSlug !== "new") return;
    
    setIsSaving(true);
    const showToast = (msg: string, color = "#1B4332") => {
      const toast = document.createElement("div");
      toast.textContent = msg;
      toast.style.cssText = `position:fixed;bottom:24px;left:50%;transform:translateX(-50%);background:${color};color:white;padding:8px 20px;border-radius:20px;font-size:13px;font-weight:600;z-index:9999`;
      document.body.appendChild(toast);
      setTimeout(() => toast.remove(), 3000);
    };
    
    try {
      if (actualSlug === "new") {
        const newProj = await addProject({
          title: projectName,
          category: "biology",
          lastEdited: new Date().toISOString(),
          thumbnail: "",
          accent: "#ff5f6d",
          folderId: folderId || null,
          shapes: shapes
        });
        if (newProj && newProj.id) {
          currentIdRef.current = newProj.id;
          router.replace(`/studio/${newProj.id}`);
        }
      } else {
        await updateProject(actualSlug, {
          title: projectName,
          shapes: shapes,
          lastEdited: new Date().toISOString()
        });
      }
      setIsDirty(false);
      showToast("✓ Saved successfully!");
    } catch (err: any) {
      console.error('[StudioToolbar] handleSaveProject failed:', err);
      showToast(`❌ Save failed: ${err.message || 'Unknown error'}`, "#D32F2F");
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <header
      className="flex items-center gap-2 px-3 h-14 border-b flex-shrink-0 select-none overflow-x-auto overflow-y-hidden [&>*]:flex-shrink-0"
      style={{ background: "var(--bg-surface)", borderColor: "var(--border-subtle)", scrollbarWidth: "none" }}
    >
      <Link
        href="/dashboard"
        className="flex items-center gap-2 mr-2 group"
        title="Back to Dashboard"
      >
        <Image
          src="/Logo/logo-lit.png"
          alt="BioArtLab"
          width={100}
          height={24}
          className="h-6 w-auto show-on-light"
        />
        <Image
          src="/Logo/logo-drk.png"
          alt="BioArtLab"
          width={100}
          height={24}
          className="h-6 w-auto show-on-dark"
        />
      </Link>

      <div className="w-px h-6 mx-1" style={{ background: "var(--border-subtle)" }} />

      {isNaming ? (
        <form onSubmit={(e) => { e.preventDefault(); handleSaveName(); }} className="flex items-center gap-1">
          <input
            autoFocus
            value={nameVal}
            onChange={(e) => setNameVal(e.target.value)}
            onBlur={handleSaveName}
            className="text-sm font-semibold bg-transparent border-b-2 outline-none px-1 py-0.5 min-w-[140px]"
            style={{ borderColor: "var(--green-400)", color: "var(--text-primary)" }}
          />
        </form>
      ) : (
        <button
          onClick={() => { setNameVal(projectName); setIsNaming(true); }}
          className="text-sm font-semibold px-2 py-1 rounded-lg transition-colors hover:bg-[var(--bg-sunken)] max-w-[160px] truncate"
          style={{ color: "var(--text-primary)" }}
          title="Click to rename"
        >
          {projectName}
        </button>
      )}

      <div className="w-px h-6 mx-1" style={{ background: "var(--border-subtle)" }} />

      <div className="flex items-center gap-0.5 p-1 rounded-xl" style={{ background: "var(--bg-sunken)" }}>
        {TOOLS.map(({ id, icon: Icon, label, shortcut }) => (
          <button
            key={id}
            onClick={() => setTool(id)}
            title={`${label} (${shortcut})`}
            className="flex items-center justify-center w-8 h-8 rounded-lg transition-all"
            style={{
              background: tool === id ? "var(--green-800)" : "transparent",
              color: tool === id ? "#FFFFFF" : "var(--text-muted)",
            }}
          >
            <Icon size={16} />
          </button>
        ))}
      </div>

      <div className="w-px h-6 mx-1" style={{ background: "var(--border-subtle)" }} />

      <div className="relative">
        <button
          onClick={() => setShowRatioPicker(v => !v)}
          title="Canvas size / aspect ratio"
          className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg transition-all hover:bg-[var(--bg-sunken)] text-xs font-semibold"
          style={{ color: "var(--text-secondary)" }}
        >
          <LayoutTemplate size={13} style={{ color: "var(--text-muted)" }} />
          {slideSize.label}
        </button>

        {showRatioPicker && (
          <div
            className="absolute top-10 left-0 rounded-2xl border shadow-xl z-50 py-1.5 overflow-hidden"
            style={{ background: "var(--bg-surface)", borderColor: "var(--border-subtle)", width: 190 }}
          >
            <p className="text-[9px] font-bold uppercase tracking-widest px-3 py-1" style={{ color: "var(--text-muted)" }}>
              Canvas Size
            </p>
            {RATIOS.map(r => (
              <button
                key={r.label}
                onClick={() => {
                  setSlideSize({ width: r.width, height: r.height, label: r.label });
                  setShowRatioPicker(false);
                  setTimeout(() => window.dispatchEvent(new CustomEvent("studio:fit-view")), 50);
                }}
                className="w-full flex items-center justify-between px-3 py-1.5 hover:bg-[var(--bg-sunken)] transition-colors"
                style={{
                  background: slideSize.label === r.label ? "var(--green-50)" : "transparent",
                }}
              >
                <span className="text-xs font-semibold" style={{ color: "var(--text-primary)" }}>{r.label}</span>
                <span className="text-[10px]" style={{ color: "var(--text-muted)" }}>
                  {r.sublabel} · {r.width}×{r.height}
                </span>
              </button>
            ))}
          </div>
        )}
      </div>

      <div className="w-px h-6 mx-1" style={{ background: "var(--border-subtle)" }} />

      <div className="flex items-center gap-0.5">
        <button
          onClick={undo}
          disabled={!canUndo}
          title="Undo (⌘Z)"
          className="flex items-center justify-center w-8 h-8 rounded-lg transition-all disabled:opacity-30 hover:bg-[var(--bg-sunken)]"
          style={{ color: "var(--text-secondary)" }}
        >
          <Undo2 size={16} />
        </button>
        <button
          onClick={redo}
          disabled={!canRedo}
          title="Redo (⌘⇧Z)"
          className="flex items-center justify-center w-8 h-8 rounded-lg transition-all disabled:opacity-30 hover:bg-[var(--bg-sunken)]"
          style={{ color: "var(--text-secondary)" }}
        >
          <Redo2 size={16} />
        </button>
      </div>

      <div className="w-px h-6 mx-1" style={{ background: "var(--border-subtle)" }} />

      <div className="relative">
        <button
          onClick={() => setShowBgPicker(v => !v)}
          title="Canvas background color"
          className="flex items-center gap-1.5 px-2 py-1 rounded-lg transition-all hover:bg-[var(--bg-sunken)] text-xs font-medium"
          style={{ color: "var(--text-secondary)" }}
        >
          <span style={{
            display: "inline-block", width: 16, height: 16,
            borderRadius: 4, flexShrink: 0,
            background: canvasBackground === "transparent" ? "repeating-conic-gradient(#ccc 0% 25%, white 0% 50%) 0 0 / 8px 8px" : (canvasBackground || "#ffffff"),
            border: "1.5px solid rgba(0,0,0,0.15)",
          }} />
          BG
        </button>

        {showBgPicker && (
          <div
            className="absolute top-10 left-0 rounded-2xl border shadow-xl z-50 p-3"
            style={{ background: "var(--bg-surface)", borderColor: "var(--border-subtle)", width: 180 }}
          >
            <p className="text-[10px] font-bold uppercase tracking-widest mb-2" style={{ color: "var(--text-muted)" }}>Canvas Background</p>
            <div className="grid grid-cols-5 gap-1.5 mb-2">
              {[
                { label: "White",       color: "#ffffff" },
                { label: "Light Gray",  color: "#F5F5F0" },
                { label: "Dark",        color: "#1C1A17" },
                { label: "Navy",        color: "#0D1B2A" },
                { label: "Sage",        color: "#D4E6D3" },
                { label: "Cream",       color: "#FFF8E7" },
                { label: "Sky",         color: "#E3F2FD" },
                { label: "Lavender",    color: "#EDE7F6" },
                { label: "Blush",       color: "#FCE4EC" },
                { label: "Transparent", color: "transparent" },
              ].map(({ label, color }) => (
                <button
                  key={color}
                  onClick={() => { setCanvasBackground(color); setShowBgPicker(false); }}
                  title={label}
                  style={{
                    width: 28, height: 28, borderRadius: 6, flexShrink: 0,
                    background: color === "transparent"
                      ? "repeating-conic-gradient(#ccc 0% 25%, white 0% 50%) 0 0 / 8px 8px"
                      : color,
                    border: (canvasBackground === color)
                      ? "2.5px solid #52B788"
                      : "1.5px solid rgba(0,0,0,0.1)",
                    cursor: "pointer",
                  }}
                />
              ))}
            </div>
            <label className="flex items-center gap-2 mt-1">
              <span className="text-xs" style={{ color: "var(--text-muted)" }}>Custom:</span>
              <input
                type="color"
                value={canvasBackground === "transparent" ? "#ffffff" : (canvasBackground || "#ffffff")}
                onChange={e => setCanvasBackground(e.target.value)}
                style={{ width: 32, height: 24, borderRadius: 4, border: "none", cursor: "pointer", padding: 0 }}
              />
            </label>
          </div>
        )}
      </div>

      <div className="w-px h-6 mx-1" style={{ background: "var(--border-subtle)" }} />

      <div className="flex items-center gap-1">
        <button
          onClick={() => handleZoom("out")}
          disabled={zoom <= 20}
          className="flex items-center justify-center w-7 h-7 rounded-lg transition-all hover:bg-[var(--bg-sunken)] disabled:opacity-30"
          style={{ color: "var(--text-secondary)" }}
          title="Zoom out"
        >
          <ZoomOut size={15} />
        </button>

        {editingZoom ? (
          <input
            autoFocus
            value={zoomInput}
            onChange={e => setZoomInput(e.target.value.replace(/[^0-9]/g, ""))}
            onBlur={() => {
              const val = parseInt(zoomInput, 10);
              if (!isNaN(val)) {
                const clamped = Math.min(200, Math.max(20, val));
                window.dispatchEvent(new CustomEvent("studio:zoom-to", { detail: { scale: clamped / 100 } }));
              }
              setEditingZoom(false);
            }}
            onKeyDown={e => {
              if (e.key === "Enter") (e.target as HTMLInputElement).blur();
              if (e.key === "Escape") { setEditingZoom(false); }
            }}
            className="text-xs font-bold text-center outline-none rounded-md border"
            style={{
              width: 52, height: 28, padding: "0 6px",
              color: "var(--text-primary)",
              borderColor: "var(--green-400)",
              background: "var(--bg-surface)",
            }}
          />
        ) : (
          <button
            onClick={() => { setZoomInput(String(zoom)); setEditingZoom(true); }}
            onDoubleClick={handleResetZoom}
            title="Click to set zoom · Double-click to reset to 100%"
            className="px-2 py-1 text-xs font-bold rounded-md transition-all hover:bg-[var(--bg-sunken)] min-w-[52px] text-center"
            style={{ color: "var(--text-secondary)" }}
          >
            {zoom}%
          </button>
        )}

        <button
          onClick={() => handleZoom("in")}
          disabled={zoom >= 200}
          className="flex items-center justify-center w-7 h-7 rounded-lg transition-all hover:bg-[var(--bg-sunken)] disabled:opacity-30"
          style={{ color: "var(--text-secondary)" }}
          title="Zoom in"
        >
          <ZoomIn size={15} />
        </button>

        <button
          onClick={handleResetZoom}
          className="flex items-center justify-center w-7 h-7 rounded-lg transition-all hover:bg-[var(--bg-sunken)] ml-0.5"
          style={{ color: "var(--text-secondary)" }}
          title="Fit to screen — re-centers the slide"
        >
          <Maximize2 size={14} />
        </button>
      </div>

      <div className="flex-1" />

      <div className="hidden sm:flex items-center gap-1.5 text-xs" style={{ color: "var(--text-muted)" }}>
        <Layers size={13} />
        {shapes.length} shape{shapes.length !== 1 ? "s" : ""}
      </div>

      <div className="w-px h-6 mx-1" style={{ background: "var(--border-subtle)" }} />

      {shapes.length > 0 && (
        <button
          onClick={() => { if (window.confirm("Clear canvas? This cannot be undone.")) clearCanvas(); }}
          title="Clear canvas"
          className="flex items-center justify-center w-8 h-8 rounded-lg transition-all hover:bg-red-50 hover:text-red-500"
          style={{ color: "var(--text-muted)" }}
        >
          <Trash2 size={15} />
        </button>
      )}

      <button
        onClick={async () => {
          const s = useStudioStore.getState();
          if (s.isFloating) {
            s.setIsFloating(false);
          } else {
            const { requestFloatingWindow } = await import("@/components/studio/FloatingCanvas");
            const win = await requestFloatingWindow();
            if (win) {
              s.setIsFloating(true, win);
            }
          }
        }}
        className="flex items-center justify-center w-8 h-8 rounded-lg transition-all hover:bg-[var(--bg-sunken)]"
        style={{ color: "var(--text-secondary)" }}
        title="Float Canvas (Picture-in-Picture)"
      >
        <AppWindow size={15} />
      </button>

      <div className="relative">
        <button
          onClick={() => setShowExportMenu((v) => !v)}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold border transition-all hover:bg-[var(--bg-sunken)]"
          style={{ color: "var(--text-secondary)", borderColor: "var(--border-subtle)" }}
        >
          <Download size={14} />
          Export
          <ChevronDown size={12} />
        </button>
        {showExportMenu && (
          <div
            className="absolute right-0 top-10 w-36 rounded-xl bg-white border shadow-lg py-1.5 z-50"
            style={{ borderColor: "var(--border-subtle)" }}
          >
            <button
              onClick={handleExportPNG}
              className="w-full text-left px-3 py-2 text-sm hover:bg-gray-50 transition-colors"
              style={{ color: "var(--text-primary)" }}
            >
              Export PNG
            </button>
            <button
              onClick={() => { window.dispatchEvent(new CustomEvent("studio:export-svg")); setShowExportMenu(false); }}
              className="w-full text-left px-3 py-2 text-sm hover:bg-gray-50 transition-colors"
              style={{ color: "var(--text-primary)" }}
            >
              Export SVG
            </button>
          </div>
        )}
      </div>

      <button
        onClick={handleSaveProject}
        disabled={isSaving || (!isDirty && slug !== "new")}
        className="h-9 px-4 rounded-full flex items-center gap-2 transition-colors font-medium text-sm"
        style={{
          background: isSaving ? "var(--border)" : !isDirty && slug !== "new" ? "var(--bg-sunken)" : "var(--green-800)",
          color: isSaving ? "var(--text-secondary)" : !isDirty && slug !== "new" ? "var(--text-secondary)" : "white",
          cursor: isSaving || (!isDirty && slug !== "new") ? "default" : "pointer"
        }}
      >
        {isSaving ? (
          <Cloud className="w-4 h-4 animate-pulse" />
        ) : (
          <Save className="w-4 h-4" />
        )}
        {isSaving ? "Saving..." : isDirty || slug === "new" ? "Save" : "Saved"}
      </button>
    </header>
  );
}
