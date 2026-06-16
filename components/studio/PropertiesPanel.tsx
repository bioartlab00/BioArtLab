"use client";

import { useStudioStore } from "@/store/studio";
import { useState } from "react";
import {
  Trash2, BringToFront, SendToBack, ChevronUp, ChevronDown,
  AlignCenter, Wand2, Bold, Italic, Underline,
  AlignLeft, AlignCenter as AlignCenterIcon, AlignRight,
} from "lucide-react";

// ─────────────────────────────────────────────────────────────────────────────
// Shared sub-components
// ─────────────────────────────────────────────────────────────────────────────
function Label({ children }: { children: React.ReactNode }) {
  return (
    <p className="text-[10px] font-bold uppercase tracking-widest" style={{ color: "var(--text-muted)" }}>
      {children}
    </p>
  );
}

function ColorInput({ label, value, onChange }: { label: string; value: string; onChange: (v: string) => void }) {
  return (
    <div className="flex flex-col gap-1.5">
      <Label>{label}</Label>
      <div className="flex items-center gap-2">
        <div className="relative w-8 h-8 flex-shrink-0">
          <input type="color"
            value={value === "transparent" ? "#ffffff" : value}
            onChange={e => onChange(e.target.value)}
            className="absolute inset-0 w-full h-full opacity-0 cursor-pointer" />
          <div className="w-full h-full rounded-lg border-2 cursor-pointer"
            style={{
              background: value === "transparent" ? "repeating-conic-gradient(#ccc 0% 25%, white 0% 50%) 0 0 / 10px 10px" : value,
              borderColor: "var(--border-subtle)",
            }} />
        </div>
        <input type="text" value={value} onChange={e => onChange(e.target.value)}
          className="flex-1 text-xs px-2 py-1.5 rounded-lg border outline-none font-mono"
          style={{ background: "var(--bg-sunken)", borderColor: "var(--border-subtle)", color: "var(--text-primary)" }} />
        <button onClick={() => onChange("transparent")}
          className="text-[10px] px-1.5 py-1 rounded border transition-colors hover:bg-[var(--bg-sunken)]"
          style={{ color: "var(--text-muted)", borderColor: "var(--border-subtle)" }} title="Transparent">∅</button>
      </div>
    </div>
  );
}

function SliderInput({ label, value, min, max, step, onChange, suffix }: {
  label: string; value: number; min: number; max: number; step: number; onChange: (v: number) => void; suffix?: string;
}) {
  return (
    <div className="flex flex-col gap-1.5">
      <div className="flex items-center justify-between">
        <Label>{label}</Label>
        <span className="text-xs font-semibold" style={{ color: "var(--text-secondary)" }}>
          {suffix === "%" ? `${Math.round(value * 100)}%` : value}
        </span>
      </div>
      <input type="range" min={min} max={max} step={step} value={value}
        onChange={e => onChange(parseFloat(e.target.value))}
        className="w-full accent-[var(--green-600)]" style={{ height: "4px" }} />
    </div>
  );
}

function Divider() {
  return <div className="h-px" style={{ background: "var(--border-subtle)" }} />;
}

// ─────────────────────────────────────────────────────────────────────────────
// PropertiesPanel
// ─────────────────────────────────────────────────────────────────────────────
export function PropertiesPanel() {
  const {
    shapes, selectedShapeId,
    updateShape, deleteShape,
    bringForward, sendBackward, bringToFront, sendToBack,
    pushHistory,
  } = useStudioStore();

  const shape = shapes.find(s => s.id === selectedShapeId);
  const up = (patch: Parameters<typeof updateShape>[1]) => shape && updateShape(shape.id, patch);
  const del = () => { if (!shape) return; pushHistory(); deleteShape(shape.id); };

  // Shape type flags
  const isText  = shape?.type === "text";
  const isImage = shape?.type === "image";
  const isLine  = shape?.type === "line" || shape?.type === "arrow";
  const isGeo   = !isText && !isImage; // ellipse, rect, triangle, diamond, star, hexagon, pentagon, line, arrow

  // BG remover state
  const [removingBg, setRemovingBg] = useState(false);
  const handleRemoveBg = async () => {
    if (!shape || !shape.src) return;
    setRemovingBg(true);
    try {
      const { removeBackground } = await import("@imgly/background-removal");
      const blob = await removeBackground(shape.src);
      const reader = new FileReader();
      reader.onload = e => { up({ src: e.target?.result as string }); setRemovingBg(false); };
      reader.readAsDataURL(blob);
    } catch { setRemovingBg(false); }
  };

  return (
    <aside className="flex flex-col border-l flex-shrink-0 overflow-hidden"
      style={{ width: 220, background: "var(--bg-surface)", borderColor: "var(--border-subtle)" }}>

      {/* Header */}
      <div className="px-4 pt-4 pb-3 border-b flex-shrink-0" style={{ borderColor: "var(--border-subtle)" }}>
        <p className="text-[9px] font-bold uppercase tracking-widest" style={{ color: "var(--text-muted)" }}>
          Properties
        </p>
      </div>

      {!shape ? (
        /* Empty state */
        <div className="flex-1 flex flex-col items-center justify-center gap-3 px-6 text-center">
          <div className="w-12 h-12 rounded-2xl flex items-center justify-center" style={{ background: "var(--bg-sunken)" }}>
            <AlignCenter size={22} style={{ color: "var(--text-muted)" }} />
          </div>
          <p className="text-xs" style={{ color: "var(--text-muted)" }}>
            Select a shape on the canvas to edit its properties
          </p>
        </div>
      ) : (
        <div className="flex-1 overflow-y-auto px-4 py-4 flex flex-col gap-4">

          {/* Shape type badge */}
          <div className="flex items-center gap-2">
            <span className="text-[10px] font-bold uppercase tracking-widest px-2 py-0.5 rounded-md"
              style={{ background: "var(--green-100)", color: "var(--green-800)" }}>
              {shape.type}
            </span>
          </div>

          {/* ── TEXT-SPECIFIC ─────────────────────────────────── */}
          {isText && (
            <>
              {/* Text content */}
              <div className="flex flex-col gap-1.5">
                <Label>Content</Label>
                <textarea value={shape.text ?? ""} onChange={e => up({ text: e.target.value })} rows={2}
                  className="text-sm px-3 py-2 rounded-lg border outline-none resize-none"
                  style={{ background: "var(--bg-sunken)", borderColor: "var(--border-subtle)", color: "var(--text-primary)" }} />
              </div>

              {/* Text color */}
              <ColorInput label="Text Color" value={shape.stroke || "#1C1A17"} onChange={v => up({ stroke: v })} />

              {/* Font size */}
              <div className="flex flex-col gap-1.5">
                <Label>Font Size</Label>
                <div className="flex items-center gap-2">
                  <input type="number" min={8} max={120} value={shape.fontSize ?? 18}
                    onChange={e => up({ fontSize: parseInt(e.target.value) || 18 })}
                    className="w-20 text-xs px-2 py-1.5 rounded-lg border outline-none text-center"
                    style={{ background: "var(--bg-sunken)", borderColor: "var(--border-subtle)", color: "var(--text-primary)" }} />
                  <input type="range" min={8} max={120} step={1} value={shape.fontSize ?? 18}
                    onChange={e => up({ fontSize: parseInt(e.target.value) })}
                    className="flex-1 accent-[var(--green-600)]" style={{ height: 4 }} />
                </div>
              </div>

              {/* Font family */}
              <div className="flex flex-col gap-1.5">
                <Label>Font</Label>
                <select value={shape.fontFamily ?? "sans-serif"}
                  onChange={e => up({ fontFamily: e.target.value })}
                  className="text-xs px-2 py-1.5 rounded-lg border outline-none"
                  style={{ background: "var(--bg-sunken)", borderColor: "var(--border-subtle)", color: "var(--text-primary)" }}>
                  <option value="var(--font-jakarta, sans-serif)">Plus Jakarta (Default)</option>
                  <option value="sans-serif">Sans-serif</option>
                  <option value="Georgia, serif">Georgia (Serif)</option>
                  <option value="'Times New Roman', serif">Times New Roman</option>
                  <option value="monospace">Monospace</option>
                  <option value="'Courier New', monospace">Courier New</option>
                </select>
              </div>

              {/* Style toggles */}
              <div className="flex flex-col gap-1.5">
                <Label>Style</Label>
                <div className="flex items-center gap-1.5">
                  {/* Bold */}
                  <button onClick={() => up({ fontWeight: shape.fontWeight === "700" ? "400" : "700" })}
                    className="flex items-center justify-center w-8 h-8 rounded-lg border transition-all"
                    style={{
                      background: shape.fontWeight === "700" ? "var(--green-100)" : "var(--bg-sunken)",
                      borderColor: shape.fontWeight === "700" ? "var(--green-400)" : "var(--border-subtle)",
                      color: shape.fontWeight === "700" ? "var(--green-800)" : "var(--text-muted)",
                    }}>
                    <Bold size={13} />
                  </button>
                  {/* Italic */}
                  <button onClick={() => up({ fontStyle: shape.fontStyle === "italic" ? "normal" : "italic" })}
                    className="flex items-center justify-center w-8 h-8 rounded-lg border transition-all"
                    style={{
                      background: shape.fontStyle === "italic" ? "var(--green-100)" : "var(--bg-sunken)",
                      borderColor: shape.fontStyle === "italic" ? "var(--green-400)" : "var(--border-subtle)",
                      color: shape.fontStyle === "italic" ? "var(--green-800)" : "var(--text-muted)",
                    }}>
                    <Italic size={13} />
                  </button>
                  {/* Underline */}
                  <button onClick={() => up({ textDecoration: shape.textDecoration === "underline" ? "none" : "underline" })}
                    className="flex items-center justify-center w-8 h-8 rounded-lg border transition-all"
                    style={{
                      background: shape.textDecoration === "underline" ? "var(--green-100)" : "var(--bg-sunken)",
                      borderColor: shape.textDecoration === "underline" ? "var(--green-400)" : "var(--border-subtle)",
                      color: shape.textDecoration === "underline" ? "var(--green-800)" : "var(--text-muted)",
                    }}>
                    <Underline size={13} />
                  </button>
                </div>
              </div>

              {/* Text align */}
              <div className="flex flex-col gap-1.5">
                <Label>Align</Label>
                <div className="flex items-center gap-1.5">
                  {[
                    { value: "left",   Icon: AlignLeft },
                    { value: "center", Icon: AlignCenterIcon },
                    { value: "right",  Icon: AlignRight },
                  ].map(({ value, Icon }) => (
                    <button key={value} onClick={() => up({ textAlign: value })}
                      className="flex items-center justify-center w-8 h-8 rounded-lg border transition-all"
                      style={{
                        background: (shape.textAlign ?? "center") === value ? "var(--green-100)" : "var(--bg-sunken)",
                        borderColor: (shape.textAlign ?? "center") === value ? "var(--green-400)" : "var(--border-subtle)",
                        color: (shape.textAlign ?? "center") === value ? "var(--green-800)" : "var(--text-muted)",
                      }}>
                      <Icon size={13} />
                    </button>
                  ))}
                </div>
              </div>
            </>
          )}

          {/* ── GEOMETRIC SHAPE COLORS ───────────────────────── */}
          {isGeo && !isLine && (
            <>
              <ColorInput label="Fill Color"   value={shape.fill}   onChange={v => up({ fill: v })} />
              <ColorInput label="Stroke Color" value={shape.stroke} onChange={v => up({ stroke: v })} />
              <SliderInput label="Stroke Width" value={shape.strokeWidth} min={0} max={20} step={0.5} onChange={v => up({ strokeWidth: v })} />
            </>
          )}

          {/* ── LINE / ARROW COLORS ─────────────────────────── */}
          {isLine && (
            <>
              <ColorInput label="Line Color" value={shape.stroke} onChange={v => up({ stroke: v })} />
              <SliderInput label="Line Width" value={shape.strokeWidth} min={1} max={20} step={0.5} onChange={v => up({ strokeWidth: v })} />
            </>
          )}

          {/* ── COMMON: OPACITY ─────────────────────────────── */}
          <Divider />
          <SliderInput label="Opacity" value={shape.opacity} min={0} max={1} step={0.01} onChange={v => up({ opacity: v })} suffix="%" />

          {/* ── COMMON: SIZE + ROTATION ─────────────────────── */}
          <Divider />
          <div className="grid grid-cols-2 gap-2">
            {(["width", "height"] as const).map(k => (
              <div key={k} className="flex flex-col gap-1">
                <Label>{k === "width" ? "W" : "H"}</Label>
                <input type="number" value={Math.round(shape[k])}
                  onChange={e => up({ [k]: parseInt(e.target.value, 10) || 10 })}
                  className="text-xs px-2 py-1.5 rounded-lg border outline-none text-center"
                  style={{ background: "var(--bg-sunken)", borderColor: "var(--border-subtle)", color: "var(--text-primary)" }} />
              </div>
            ))}
          </div>
          <div className="flex flex-col gap-1">
            <Label>Rotation (°)</Label>
            <input type="number" value={Math.round(shape.rotation ?? 0)}
              onChange={e => up({ rotation: parseInt(e.target.value, 10) || 0 })}
              className="text-xs px-2 py-1.5 rounded-lg border outline-none text-center"
              style={{ background: "var(--bg-sunken)", borderColor: "var(--border-subtle)", color: "var(--text-primary)" }} />
          </div>

          {/* ── COMMON: LAYER ORDER ─────────────────────────── */}
          <Divider />
          <div className="flex flex-col gap-2">
            <Label>Layer Order</Label>
            <div className="grid grid-cols-2 gap-1.5">
              {[
                { label: "Bring Front", Icon: BringToFront, action: () => bringToFront(shape.id) },
                { label: "Send Back",   Icon: SendToBack,   action: () => sendToBack(shape.id) },
                { label: "Forward",     Icon: ChevronUp,    action: () => bringForward(shape.id) },
                { label: "Backward",    Icon: ChevronDown,  action: () => sendBackward(shape.id) },
              ].map(({ label, Icon, action }) => (
                <button key={label} onClick={action} title={label}
                  className="flex items-center justify-center gap-1 py-1.5 text-[10px] font-semibold rounded-lg border transition-all hover:bg-[var(--bg-sunken)]"
                  style={{ color: "var(--text-secondary)", borderColor: "var(--border-subtle)" }}>
                  <Icon size={12} /> {label}
                </button>
              ))}
            </div>
          </div>

          {/* ── IMAGE: REMOVE BG ────────────────────────────── */}
          {isImage && (
            <>
              <Divider />
              <button onClick={handleRemoveBg} disabled={removingBg}
                className="w-full flex items-center justify-center gap-2 py-2.5 rounded-xl text-sm font-semibold border transition-all hover:bg-purple-50 hover:text-purple-600 hover:border-purple-200 disabled:opacity-50"
                style={{ color: "var(--text-secondary)", borderColor: "var(--border-subtle)" }}>
                {removingBg ? (
                  <><div className="w-3.5 h-3.5 border-2 rounded-full animate-spin" style={{ borderColor: "currentColor", borderTopColor: "transparent" }} /> Removing BG…</>
                ) : (
                  <><Wand2 size={14} /> Remove Background</>
                )}
              </button>
            </>
          )}

          {/* ── COMMON: DELETE ──────────────────────────────── */}
          <Divider />
          <button onClick={del}
            className="w-full flex items-center justify-center gap-2 py-2.5 rounded-xl text-sm font-semibold border transition-all hover:bg-red-50 hover:text-red-600 hover:border-red-200"
            style={{ color: "var(--text-secondary)", borderColor: "var(--border-subtle)" }}>
            <Trash2 size={14} /> Delete
          </button>

        </div>
      )}
    </aside>
  );
}
