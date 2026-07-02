"use client";

import { useStudioStore } from "@/store/studio";
import { useState } from "react";
import {
  Trash2, BringToFront, SendToBack, ChevronUp, ChevronDown,
  AlignCenter, Wand2, Bold, Italic, Underline, Crop, RefreshCcw,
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
          className="flex-1 min-w-0 text-xs px-2 py-1.5 rounded-lg border outline-none font-mono"
          style={{ background: "var(--bg-sunken)", borderColor: "var(--border-subtle)", color: "var(--text-primary)" }} />
        <button onClick={() => onChange("transparent")}
          className="text-[10px] px-1.5 py-1 rounded border transition-colors hover:bg-[var(--bg-sunken)] flex-shrink-0"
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
    shapes, selectedShapeId, selectedShapeIds,
    updateShape, updateShapes, deleteShape, deleteShapes,
    bringForward, sendBackward, bringToFront, sendToBack,
    pushHistory,
  } = useStudioStore();

  const shape = shapes.find(s => s.id === selectedShapeId);
  const up = (patch: Parameters<typeof updateShape>[1]) => shape && updateShape(shape.id, patch);
  const del = () => {
    if (selectedShapeIds.length > 1) { pushHistory(); deleteShapes(selectedShapeIds); }
    else if (shape) { pushHistory(); deleteShape(shape.id); }
  };

  // Multi-selection
  const isMulti = selectedShapeIds.length > 1;
  const upBulk = (patch: Parameters<typeof updateShapes>[1]) => updateShapes(selectedShapeIds, patch);

  // Shape type flags
  const isText       = shape?.type === "text";
  const isImage      = shape?.type === "image";
  const isLine       = shape?.type === "line" || shape?.type === "arrow";
  const isConnection = shape?.type === "connection";
  const isGeo        = !isText && !isImage && !isConnection;

  // BG remover state
  const [removingBg, setRemovingBg] = useState(false);
  const handleRemoveBg = async () => {
    if (!shape || !shape.src) return;
    setRemovingBg(true);
    try {
      const { removeBackground } = await import("@imgly/background-removal");
      const blob = await removeBackground(shape.src);
      const reader = new FileReader();
      reader.onload = e => { 
        up({ 
          src: e.target?.result as string,
          originalSrc: shape.originalSrc || shape.src,
          originalWidth: shape.originalWidth || shape.width,
          originalHeight: shape.originalHeight || shape.height,
        }); 
        setRemovingBg(false); 
      };
      reader.readAsDataURL(blob);
    } catch { setRemovingBg(false); }
  };

  return (
    <aside className="flex flex-col border-t lg:border-t-0 lg:border-l flex-shrink-0 overflow-hidden w-full h-[220px] lg:h-auto lg:w-[220px]"
      style={{ background: "var(--bg-surface)", borderColor: "var(--border-subtle)" }}>

      {/* Header */}
      <div className="px-4 pt-4 pb-3 border-b flex-shrink-0" style={{ borderColor: "var(--border-subtle)" }}>
        <p className="text-[9px] font-bold uppercase tracking-widest" style={{ color: "var(--text-muted)" }}>
          {isMulti ? `${selectedShapeIds.length} Selected` : "Properties"}
        </p>
      </div>

      {/* Multi-select bulk edit panel */}
      {isMulti ? (
        <div className="flex-1 overflow-y-auto px-4 py-4 flex flex-col gap-4">
          <div>
            <span className="text-[10px] font-bold uppercase tracking-widest px-2 py-0.5 rounded-md"
              style={{ background: "var(--green-100)", color: "var(--green-800)" }}>
              Bulk Edit
            </span>
          </div>
          <ColorInput label="Fill Color" value="#ffffff" onChange={v => upBulk({ fill: v })} />
          <ColorInput label="Stroke Color" value="#000000" onChange={v => upBulk({ stroke: v })} />
          <SliderInput label="Stroke Width" value={2} min={0} max={20} step={0.5} onChange={v => upBulk({ strokeWidth: v })} />
          <SliderInput label="Opacity" value={1} min={0} max={1} step={0.01} onChange={v => upBulk({ opacity: v })} suffix="%" />
          <Divider />
          <button onClick={del}
            className="w-full flex items-center justify-center gap-2 py-2.5 rounded-xl text-sm font-semibold border transition-all hover:bg-red-50 hover:text-red-600 hover:border-red-200"
            style={{ color: "var(--text-secondary)", borderColor: "var(--border-subtle)" }}>
            <Trash2 size={14} /> Delete All ({selectedShapeIds.length})
          </button>
        </div>
      ) : !shape ? (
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

          {/* ── CONNECTION SHAPE PROPS ───────────────────────── */}
          {isConnection && (
            <>
              <ColorInput label="Line Color" value={shape.stroke || "#52B788"} onChange={v => up({ stroke: v })} />
              <SliderInput label="Line Width" value={shape.strokeWidth || 2} min={1} max={12} step={0.5} onChange={v => up({ strokeWidth: v })} />
              <div className="flex flex-col gap-1.5">
                <Label>Arrow Style</Label>
                <div className="grid grid-cols-5 gap-1">
                  {([
                    { key: "arrow",  label: "\u2192", title: "Single Arrow" },
                    { key: "double", label: "\u2194", title: "Double Arrow" },
                    { key: "line",   label: "\u2014", title: "Line (no arrow)" },
                    { key: "curved", label: "\u2937", title: "Curved Arrow" },
                    { key: "dashed", label: "\u254c", title: "Dashed Arrow" },
                  ] as const).map(({ key, label, title }) => (
                    <button key={key} title={title}
                      onClick={() => up({ arrowStyle: key })}
                      className="py-1.5 rounded-lg border text-base font-bold transition-all"
                      style={{
                        background: (shape.arrowStyle ?? "arrow") === key ? "var(--green-100)" : "var(--bg-sunken)",
                        borderColor: (shape.arrowStyle ?? "arrow") === key ? "var(--green-400)" : "var(--border-subtle)",
                        color: (shape.arrowStyle ?? "arrow") === key ? "var(--green-800)" : "var(--text-muted)",
                      }}>
                      {label}
                    </button>
                  ))}
                </div>
              </div>
            </>
          )}

          {/* ── COMMON: OPACITY ──────────────────────────────── */}
          {!isConnection && (
            <>
              <Divider />
              <SliderInput label="Opacity" value={shape.opacity} min={0} max={1} step={0.01} onChange={v => up({ opacity: v })} suffix="%" />
            </>
          )}

          {/* ── COMMON: SIZE + ROTATION (not for connections) ─── */}
          {!isConnection && (
            <>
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
            </>
          )}

          {/* ── CORNER RADIUS (rect + image) ─────────────────── */}
          {(shape.type === "rect" || shape.type === "image") && (
            <SliderInput
              label="Corner Radius"
              value={shape.borderRadius ?? (shape.type === "rect" ? 5 : 0)}
              min={0} max={80} step={1}
              onChange={v => up({ borderRadius: v })}
            />
          )}

          {/* ── COMMON: LAYER ORDER (not for connections) ────── */}
          {!isConnection && (
            <>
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
            </>
          )}

          {/* ── IMAGE: CROP + REMOVE BG ─────────────────────── */}
          {isImage && (
            <>
              <Divider />
              <button
                onClick={() => shape && window.dispatchEvent(new CustomEvent("studio:crop-image", { detail: { shapeId: shape.id } }))}
                className="w-full flex items-center justify-center gap-2 py-2.5 rounded-xl text-sm font-semibold border transition-all hover:bg-blue-50 hover:text-blue-600 hover:border-blue-200"
                style={{ color: "var(--text-secondary)", borderColor: "var(--border-subtle)" }}>
                <Crop size={14} /> Crop Image
              </button>
              {(shape.originalSrc || (shape.borderRadius && shape.borderRadius > 0)) && (
                <button
                  onClick={() => up({
                    src: shape.originalSrc || shape.src,
                    width: shape.originalWidth || shape.width,
                    height: shape.originalHeight || shape.height,
                    originalSrc: undefined,
                    originalWidth: undefined,
                    originalHeight: undefined,
                    borderRadius: undefined
                  })}
                  className="w-full flex items-center justify-center gap-2 py-2.5 rounded-xl text-sm font-semibold border transition-all hover:bg-orange-50 hover:text-orange-600 hover:border-orange-200"
                  style={{ color: "var(--text-secondary)", borderColor: "var(--border-subtle)" }}>
                  <RefreshCcw size={14} /> Reset Image
                </button>
              )}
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

          {/* ── COMMON: DELETE ─────────────────────────────── */}
          {!isConnection && <Divider />}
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
