"use client";

import { useStudioStore } from "@/store/studio";
import { useState } from "react";
import {
  Trash2, BringToFront, SendToBack, ChevronUp, ChevronDown,
  AlignCenter, Wand2, Bold, Italic, Underline, Crop, RefreshCcw,
  AlignLeft, AlignCenter as AlignCenterIcon, AlignRight, Lock, Unlock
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

  const [activeTab, setActiveTab] = useState<"style" | "text" | "arrange">("style");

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

  const tabs = [
    { id: "style", label: "Style" },
    { id: "text", label: "Text" },
    { id: "arrange", label: "Arrange" },
  ] as const;

  return (
    <aside className="flex flex-col border-t lg:border-t-0 lg:border-l flex-shrink-0 overflow-hidden w-full h-[220px] lg:h-auto lg:w-[260px]"
      style={{ background: "var(--bg-surface)", borderColor: "var(--border-subtle)" }}>

      {/* Header Tabs */}
      <div className="flex flex-shrink-0 border-b bg-[var(--bg-sunken)]" style={{ borderColor: "var(--border-subtle)" }}>
        {tabs.map(tab => (
          <button key={tab.id} onClick={() => setActiveTab(tab.id)}
            className="flex-1 py-3 text-xs font-bold uppercase tracking-wider transition-all"
            style={{
              color: activeTab === tab.id ? "var(--text-primary)" : "var(--text-muted)",
              background: activeTab === tab.id ? "var(--bg-surface)" : "transparent",
              borderBottom: activeTab === tab.id ? "2px solid var(--green-500)" : "2px solid transparent",
            }}>
            {tab.label}
          </button>
        ))}
      </div>

      {/* Multi-select bulk edit panel */}
      {isMulti ? (
        <div className="flex-1 overflow-y-auto px-4 py-4 flex flex-col gap-4">
          <div>
            <span className="text-[10px] font-bold uppercase tracking-widest px-2 py-0.5 rounded-md"
              style={{ background: "var(--green-100)", color: "var(--green-800)" }}>
              Bulk Edit ({selectedShapeIds.length})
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
            <Trash2 size={14} /> Delete All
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

          {/* ── STYLE TAB ────────────────────────────────────────── */}
          {activeTab === "style" && (
            <>
              {/* Type Badge */}
              <div className="flex items-center gap-2">
                <span className="text-[10px] font-bold uppercase tracking-widest px-2 py-0.5 rounded-md"
                  style={{ background: "var(--green-100)", color: "var(--green-800)" }}>
                  {shape.type}
                </span>
              </div>

              {/* Geo / Shape colors */}
              {(isGeo || isImage) && !isLine && (
                <>
                  <ColorInput label="Fill Color"   value={shape.fill || "transparent"} onChange={v => up({ fill: v })} />
                  <ColorInput label="Border Color" value={shape.stroke || "transparent"} onChange={v => up({ stroke: v })} />
                  <SliderInput label="Border Width" value={shape.strokeWidth || 0} min={0} max={20} step={0.5} onChange={v => up({ strokeWidth: v })} />
                </>
              )}

              {/* Line colors */}
              {isLine && (
                <>
                  <ColorInput label="Line Color" value={shape.stroke || "#000000"} onChange={v => up({ stroke: v })} />
                  <SliderInput label="Line Width" value={shape.strokeWidth || 1} min={1} max={20} step={0.5} onChange={v => up({ strokeWidth: v })} />
                </>
              )}

              {/* Connection Props */}
              {isConnection && (
                <>
                  {/* ── Anchor toggle ─────────────────────────── */}
                  <div className="flex items-center justify-between py-1 px-2 rounded-xl border"
                    style={{ borderColor: "var(--border-subtle)", background: "var(--bg-sunken)" }}>
                    <div className="flex flex-col">
                      <span className="text-[11px] font-semibold" style={{ color: "var(--text-primary)" }}>
                        {shape.lockedAnchor === false ? "🔓 Free Move" : "🔒 Anchored to Shapes"}
                      </span>
                      <span className="text-[9px]" style={{ color: "var(--text-muted)" }}>
                        {shape.lockedAnchor === false ? "Drag endpoints freely" : "Arrow follows connected shapes"}
                      </span>
                    </div>
                    <button
                      onClick={() => up({ lockedAnchor: shape.lockedAnchor === false ? true : false })}
                      className="w-10 h-5 rounded-full transition-all flex-shrink-0 relative"
                      style={{
                        background: shape.lockedAnchor === false ? "var(--text-muted)" : "var(--green-600)",
                      }}>
                      <div className="absolute top-0.5 w-4 h-4 bg-white rounded-full shadow transition-all"
                        style={{ left: shape.lockedAnchor === false ? "2px" : "calc(100% - 18px)" }} />
                    </button>
                  </div>

                  <ColorInput label="Line Color" value={shape.stroke || "#52B788"} onChange={v => up({ stroke: v })} />
                  <SliderInput label="Line Width" value={shape.strokeWidth || 2} min={1} max={12} step={0.5} onChange={v => up({ strokeWidth: v })} />
                  
                  <div className="flex flex-col gap-1.5">
                    <Label>Line Type</Label>
                    <div className="flex items-center gap-1 bg-[var(--bg-sunken)] p-1 rounded-lg">
                      {([
                        {
                          id: "straight",
                          title: "Straight",
                          preview: (
                            <svg width="28" height="14" viewBox="0 0 28 14">
                              <line x1="2" y1="7" x2="26" y2="7" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
                              <path d="M22,4 L26,7 L22,10" fill="none" stroke="currentColor" strokeWidth="2"/>
                            </svg>
                          ),
                        },
                        {
                          id: "orthogonal",
                          title: "Right-angle",
                          preview: (
                            <svg width="28" height="24" viewBox="0 0 28 24">
                              <polyline points="2,5 14,5 14,19 22,19" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                              <polygon points="22,16 27,19 22,22" fill="currentColor"/>
                            </svg>
                          ),
                        },
                        {
                          id: "curved",
                          title: "Curved (S-curve)",
                          preview: (
                            <svg width="28" height="24" viewBox="0 0 28 24">
                              <path d="M 2 4 C 2 14, 26 10, 26 20" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
                              <polygon points="23,21.5 26,16 29,21.5" fill="currentColor"/>
                            </svg>
                          ),
                        },
                      ] as const).map(lt => (
                         <button key={lt.id} title={lt.title}
                           onClick={() => up({ lineType: lt.id })}
                           className="flex-1 py-2 rounded-md transition-all flex items-center justify-center"
                           style={{
                             background: shape.lineType === lt.id || (!shape.lineType && lt.id === "straight") ? "var(--bg-surface)" : "transparent",
                             boxShadow: shape.lineType === lt.id || (!shape.lineType && lt.id === "straight") ? "0 1px 3px rgba(0,0,0,0.1)" : "none",
                             color: shape.lineType === lt.id || (!shape.lineType && lt.id === "straight") ? "var(--green-600)" : "var(--text-muted)",
                           }}>
                           {lt.preview}
                         </button>
                      ))}
                    </div>
                  </div>

                  {/* Curvature slider — only for curved lines */}
                  {(shape.lineType === "curved" || shape.arrowStyle === "curved") && (
                    <div className="flex flex-col gap-1.5">
                      <div className="flex items-center justify-between">
                        <Label>Curvature</Label>
                        <div className="flex gap-1">
                          <button onClick={() => up({ curvature: -1 })}
                            className="text-[9px] px-1.5 py-0.5 rounded border transition-all"
                            style={{ color: "var(--text-muted)", borderColor: "var(--border-subtle)", background: shape.curvature === -1 ? "var(--bg-sunken)" : "transparent" }}>
                            Flip
                          </button>
                          <button onClick={() => up({ curvature: 1 })}
                            className="text-[9px] px-1.5 py-0.5 rounded border transition-all"
                            style={{ color: "var(--text-muted)", borderColor: "var(--border-subtle)", background: (!shape.curvature || shape.curvature === 1) ? "var(--bg-sunken)" : "transparent" }}>
                            Auto
                          </button>
                        </div>
                      </div>
                      <input type="range" min={-3} max={3} step={0.1}
                        value={shape.curvature ?? 1}
                        onChange={e => up({ curvature: parseFloat(e.target.value) })}
                        className="w-full accent-[var(--green-600)]" style={{ height: "4px" }} />
                      <div className="flex justify-between text-[9px]" style={{ color: "var(--text-muted)" }}>
                        <span>← Flip</span><span>Straight</span><span>More →</span>
                      </div>
                    </div>
                  )}

                  <div className="flex flex-col gap-1.5">
                    <Label>Line Style</Label>
                    <select value={shape.lineStyle || (shape.isDashed ? "dashed" : "solid")}
                      onChange={e => up({ lineStyle: e.target.value as any })}
                      className="text-xs px-2 py-2 rounded-lg border outline-none"
                      style={{ background: "var(--bg-sunken)", borderColor: "var(--border-subtle)", color: "var(--text-primary)" }}>
                      <option value="solid">Solid (—)</option>
                      <option value="dashed">Dashed (- - -)</option>
                      <option value="dotted">Dotted (• • •)</option>
                      <option value="double">Double (=)</option>
                    </select>
                  </div>

                  <div className="flex flex-col gap-1.5">
                    <Label>Start Arrowhead</Label>
                    <select value={shape.startArrowhead || "none"}
                      onChange={e => up({ startArrowhead: e.target.value as any })}
                      className="text-xs px-2 py-2 rounded-lg border outline-none"
                      style={{ background: "var(--bg-sunken)", borderColor: "var(--border-subtle)", color: "var(--text-primary)" }}>
                      <option value="none">None (—)</option>
                      <option value="arrow">Arrow (←)</option>
                      <option value="triangle">Triangle (◀)</option>
                      <option value="circle">Circle (●)</option>
                      <option value="flat">Flat (|)</option>
                      <option value="diamond">Diamond (♦)</option>
                    </select>
                  </div>

                  <div className="flex flex-col gap-1.5">
                    <Label>End Arrowhead</Label>
                    <select value={shape.endArrowhead || "arrow"}
                      onChange={e => up({ endArrowhead: e.target.value as any })}
                      className="text-xs px-2 py-2 rounded-lg border outline-none"
                      style={{ background: "var(--bg-sunken)", borderColor: "var(--border-subtle)", color: "var(--text-primary)" }}>
                      <option value="none">None (—)</option>
                      <option value="arrow">Arrow (→)</option>
                      <option value="triangle">Triangle (▶)</option>
                      <option value="circle">Circle (●)</option>
                      <option value="flat">Flat (|)</option>
                      <option value="diamond">Diamond (♦)</option>
                    </select>
                  </div>
                </>
              )}

              {/* Corner radius */}
              {(shape.type === "rect" || shape.type === "image") && (
                <SliderInput label="Corner Radius" value={shape.borderRadius ?? (shape.type === "rect" ? 5 : 0)} min={0} max={80} step={1} onChange={v => up({ borderRadius: v })} />
              )}

              {/* Opacity */}
              <SliderInput label="Opacity" value={shape.opacity} min={0} max={1} step={0.01} onChange={v => up({ opacity: v })} suffix="%" />

              {/* Image specific */}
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
                </>
              )}
            </>
          )}

          {/* ── TEXT TAB ─────────────────────────────────────────── */}
          {activeTab === "text" && (
            <>
              {(!isText && !isGeo && !isConnection) && (
                <p className="text-xs text-center italic my-6 text-gray-500">Text formatting is not available for this shape.</p>
              )}
              
              {(isText || isGeo || isConnection) && (
                <>
                  <div className="flex flex-col gap-1.5">
                    <Label>Text Content</Label>
                    <textarea value={shape.text ?? ""} onChange={e => up({ text: e.target.value })} rows={3}
                      placeholder="Add text..."
                      className="text-sm px-3 py-2 rounded-lg border outline-none resize-none"
                      style={{ background: "var(--bg-sunken)", borderColor: "var(--border-subtle)", color: "var(--text-primary)" }} />
                  </div>

                  <div className="flex flex-col gap-1.5">
                    <Label>Font</Label>
                    <select value={shape.fontFamily ?? "sans-serif"}
                      onChange={e => up({ fontFamily: e.target.value })}
                      className="text-xs px-2 py-2 rounded-lg border outline-none"
                      style={{ background: "var(--bg-sunken)", borderColor: "var(--border-subtle)", color: "var(--text-primary)" }}>
                      <option value="var(--font-jakarta, sans-serif)">Plus Jakarta (Default)</option>
                      <option value="sans-serif">Sans-serif</option>
                      <option value="Georgia, serif">Georgia (Serif)</option>
                      <option value="'Times New Roman', serif">Times New Roman</option>
                      <option value="monospace">Monospace</option>
                      <option value="'Courier New', monospace">Courier New</option>
                    </select>
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    <div className="flex flex-col gap-1.5">
                      <Label>Size</Label>
                      <input type="number" min={8} max={120} value={shape.fontSize ?? 18}
                        onChange={e => up({ fontSize: parseInt(e.target.value) || 18 })}
                        className="text-xs px-2 py-1.5 rounded-lg border outline-none text-center"
                        style={{ background: "var(--bg-sunken)", borderColor: "var(--border-subtle)", color: "var(--text-primary)" }} />
                    </div>
                    <div className="flex flex-col gap-1.5">
                      <Label>Align</Label>
                      <div className="flex items-center gap-1">
                        {[
                          { value: "left",   Icon: AlignLeft },
                          { value: "center", Icon: AlignCenterIcon },
                          { value: "right",  Icon: AlignRight },
                        ].map(({ value, Icon }) => (
                          <button key={value} onClick={() => up({ textAlign: value })}
                            className="flex-1 flex items-center justify-center py-1.5 rounded-lg border transition-all"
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
                  </div>

                  <div className="flex flex-col gap-1.5">
                    <Label>Style</Label>
                    <div className="flex items-center gap-1.5 bg-[var(--bg-sunken)] p-1 rounded-lg">
                      <button onClick={() => up({ fontWeight: shape.fontWeight === "700" ? "400" : "700" })}
                        className="flex-1 flex items-center justify-center py-1.5 rounded-md transition-all"
                        style={{
                          background: shape.fontWeight === "700" ? "var(--bg-surface)" : "transparent",
                          boxShadow: shape.fontWeight === "700" ? "0 1px 3px rgba(0,0,0,0.1)" : "none",
                          color: shape.fontWeight === "700" ? "var(--text-primary)" : "var(--text-muted)",
                        }}>
                        <Bold size={13} />
                      </button>
                      <button onClick={() => up({ fontStyle: shape.fontStyle === "italic" ? "normal" : "italic" })}
                        className="flex-1 flex items-center justify-center py-1.5 rounded-md transition-all"
                        style={{
                          background: shape.fontStyle === "italic" ? "var(--bg-surface)" : "transparent",
                          boxShadow: shape.fontStyle === "italic" ? "0 1px 3px rgba(0,0,0,0.1)" : "none",
                          color: shape.fontStyle === "italic" ? "var(--text-primary)" : "var(--text-muted)",
                        }}>
                        <Italic size={13} />
                      </button>
                      <button onClick={() => up({ textDecoration: shape.textDecoration === "underline" ? "none" : "underline" })}
                        className="flex-1 flex items-center justify-center py-1.5 rounded-md transition-all"
                        style={{
                          background: shape.textDecoration === "underline" ? "var(--bg-surface)" : "transparent",
                          boxShadow: shape.textDecoration === "underline" ? "0 1px 3px rgba(0,0,0,0.1)" : "none",
                          color: shape.textDecoration === "underline" ? "var(--text-primary)" : "var(--text-muted)",
                        }}>
                        <Underline size={13} />
                      </button>
                    </div>
                  </div>

                  <Divider />
                  
                  <ColorInput label="Text Color" value={shape.textColor || shape.stroke || "#1C1A17"} onChange={v => up({ textColor: v })} />
                  {isText && (
                    <>
                      <ColorInput label="Background Color" value={shape.fill || "transparent"} onChange={v => up({ fill: v })} />
                      <ColorInput label="Border Color" value={shape.borderColor || "transparent"} onChange={v => up({ borderColor: v })} />
                      <SliderInput label="Border Width" value={shape.strokeWidth || 0} min={0} max={10} step={1} onChange={v => up({ strokeWidth: v })} />
                    </>
                  )}
                </>
              )}
            </>
          )}

          {/* ── ARRANGE TAB ──────────────────────────────────────── */}
          {activeTab === "arrange" && (
            <>
              {/* Layer Order */}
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
                      className="flex items-center justify-center gap-1 py-2 text-[10px] font-semibold rounded-lg border transition-all hover:bg-[var(--bg-sunken)]"
                      style={{ color: "var(--text-secondary)", borderColor: "var(--border-subtle)" }}>
                      <Icon size={12} /> {label}
                    </button>
                  ))}
                </div>
              </div>

              {!isConnection && (
                <>
                  <Divider />
                  {/* Dimensions */}
                  <div className="flex flex-col gap-1.5">
                    <Label>Dimensions</Label>
                    <div className="flex items-center gap-2">
                      <div className="flex-1 flex flex-col gap-1">
                        <span className="text-[9px] font-semibold text-gray-400 text-center uppercase">Width</span>
                        <input type="number" value={Math.round(shape.width)}
                          onChange={e => {
                            const val = parseInt(e.target.value, 10) || 10;
                            if (shape.lockAspect) {
                              const aspect = shape.width / shape.height;
                              up({ width: val, height: val / aspect });
                            } else { up({ width: val }); }
                          }}
                          className="w-full min-w-0 text-xs px-2 py-2 rounded-lg border outline-none text-center font-mono"
                          style={{ background: "var(--bg-sunken)", borderColor: "var(--border-subtle)", color: "var(--text-primary)" }} />
                      </div>
                      
                      {isImage && (
                        <button onClick={() => up({ lockAspect: !shape.lockAspect })}
                          className="flex-shrink-0 mt-4 p-2 rounded-lg border transition-all"
                          style={{ 
                            color: shape.lockAspect ? "var(--green-700)" : "var(--text-secondary)", 
                            borderColor: shape.lockAspect ? "var(--green-400)" : "var(--border-subtle)",
                            background: shape.lockAspect ? "var(--green-50)" : "var(--bg-sunken)"
                          }}>
                          {shape.lockAspect ? <Lock size={12} /> : <Unlock size={12} />} 
                        </button>
                      )}
                      
                      <div className="flex-1 flex flex-col gap-1">
                        <span className="text-[9px] font-semibold text-gray-400 text-center uppercase">Height</span>
                        <input type="number" value={Math.round(shape.height)}
                          onChange={e => {
                            const val = parseInt(e.target.value, 10) || 10;
                            if (shape.lockAspect) {
                              const aspect = shape.width / shape.height;
                              up({ height: val, width: val * aspect });
                            } else { up({ height: val }); }
                          }}
                          className="w-full min-w-0 text-xs px-2 py-2 rounded-lg border outline-none text-center font-mono"
                          style={{ background: "var(--bg-sunken)", borderColor: "var(--border-subtle)", color: "var(--text-primary)" }} />
                      </div>
                    </div>
                  </div>

                  <div className="flex flex-col gap-1.5">
                    <Label>Rotation (°)</Label>
                    <input type="number" value={Math.round(shape.rotation ?? 0)}
                      onChange={e => up({ rotation: parseInt(e.target.value, 10) || 0 })}
                      className="text-xs px-2 py-1.5 rounded-lg border outline-none text-center font-mono w-24"
                      style={{ background: "var(--bg-sunken)", borderColor: "var(--border-subtle)", color: "var(--text-primary)" }} />
                  </div>
                </>
              )}
            </>
          )}

          <Divider />
          <button onClick={del}
            className="w-full flex items-center justify-center gap-2 py-2.5 rounded-xl text-sm font-semibold border transition-all hover:bg-red-50 hover:text-red-600 hover:border-red-200 mt-2"
            style={{ color: "var(--text-secondary)", borderColor: "var(--border-subtle)" }}>
            <Trash2 size={14} /> Delete Object
          </button>

        </div>
      )}
    </aside>
  );
}
