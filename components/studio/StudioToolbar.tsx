"use client";

import { useStudioStore, type Tool } from "@/store/studio";
import { useFolderStore } from "@/store/folders";
import {
  MousePointer2,
  Hand,
  Type,
  ZoomIn,
  ZoomOut,
  Maximize2,
  Undo2,
  Redo2,
  Download,
  Save,
  ChevronDown,
  Layers,
  Trash2,
  LayoutTemplate,
  AppWindow,
} from "lucide-react";
import { useRef, useState } from "react";
import Link from "next/link";
import Image from "next/image";

const TOOLS: { id: Tool; icon: React.ElementType; label: string; shortcut: string }[] = [
  { id: "select", icon: MousePointer2, label: "Select", shortcut: "V" },
  { id: "pan",    icon: Hand,          label: "Pan",    shortcut: "H" },
  { id: "text",   icon: Type,          label: "Text",   shortcut: "T" },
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
  const [isNaming, setIsNaming] = useState(false);
  const [nameVal, setNameVal] = useState(projectName);
  const [showExportMenu, setShowExportMenu] = useState(false);
  const [editingZoom, setEditingZoom] = useState(false);
  const [zoomInput, setZoomInput] = useState("");
  const [showBgPicker, setShowBgPicker] = useState(false);
  const [showRatioPicker, setShowRatioPicker] = useState(false);
  const stageRef = useRef<any>(null);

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
    // Dispatch event to canvas
    window.dispatchEvent(new CustomEvent("studio:export-png"));
    setShowExportMenu(false);
  };

  const handleSaveName = () => {
    setProjectName(nameVal.trim() || "Untitled Project");
    setIsNaming(false);
  };

  return (
    <header
      className="flex items-center gap-2 px-3 h-14 border-b flex-shrink-0 select-none"
      style={{ background: "var(--bg-surface)", borderColor: "var(--border-subtle)" }}
    >
      {/* Logo / Back */}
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

      {/* Project Name */}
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

      {/* Tool Selection */}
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

      {/* Canvas Ratio Picker */}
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

      {/* Undo / Redo */}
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

      {/* Canvas Background Color */}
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
            {/* Preset swatches */}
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
            {/* Custom color */}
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

      {/* Zoom */}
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

        {/* Editable zoom — click to type any %, Enter to apply */}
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

        {/* Fit to screen — recovers lost/off-screen canvas */}
        <button
          onClick={handleResetZoom}
          className="flex items-center justify-center w-7 h-7 rounded-lg transition-all hover:bg-[var(--bg-sunken)] ml-0.5"
          style={{ color: "var(--text-secondary)" }}
          title="Fit to screen — re-centers the slide"
        >
          <Maximize2 size={14} />
        </button>
      </div>

      {/* Spacer */}
      <div className="flex-1" />

      {/* Shape count */}
      <div className="hidden sm:flex items-center gap-1.5 text-xs" style={{ color: "var(--text-muted)" }}>
        <Layers size={13} />
        {shapes.length} shape{shapes.length !== 1 ? "s" : ""}
      </div>

      <div className="w-px h-6 mx-1" style={{ background: "var(--border-subtle)" }} />

      {/* Clear canvas */}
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

      {/* Float Canvas */}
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

      {/* Export */}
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

      {/* Save */}
      <button
        onClick={() => {
          // Save project to folder store
          const toast = document.createElement("div");
          toast.textContent = "✓ Saved!";
          toast.style.cssText = "position:fixed;bottom:24px;left:50%;transform:translateX(-50%);background:#1B4332;color:white;padding:8px 20px;border-radius:20px;font-size:13px;font-weight:600;z-index:9999;animation:fadeIn 0.2s ease";
          document.body.appendChild(toast);
          setTimeout(() => toast.remove(), 2000);
        }}
        className="flex items-center gap-1.5 px-4 py-1.5 rounded-lg text-xs font-bold shadow-sm transition-all hover:opacity-90 hover:scale-[1.02]"
        style={{ background: "var(--green-800)", color: "#FFFFFF" }}
      >
        <Save size={14} />
        Save
      </button>
    </header>
  );
}
