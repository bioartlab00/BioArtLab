"use client";

import { useRef, useEffect, useCallback, useState } from "react";
import { useStudioStore, type StudioShape, type Tool } from "@/store/studio";

// ─────────────────────────────────────────────────────────────────────────────
// Constants
// ─────────────────────────────────────────────────────────────────────────────
const MIN = 24;
const HANDLE_SIZE = 10;

// ─────────────────────────────────────────────────────────────────────────────
// Active operation state (ref — no stale closures)
// ─────────────────────────────────────────────────────────────────────────────
type Dir = "nw" | "n" | "ne" | "e" | "se" | "s" | "sw" | "w";

type Op =
  | { kind: "drag";   id: string; ox: number; oy: number; mx: number; my: number }
  | { kind: "resize"; id: string; dir: Dir; ox: number; oy: number; ow: number; oh: number; mx: number; my: number }
  | { kind: "rotate"; id: string; cx: number; cy: number };

// ─────────────────────────────────────────────────────────────────────────────
// Resize handle defs
// ─────────────────────────────────────────────────────────────────────────────
const HANDLES: { dir: Dir; l: string; t: string; cur: string }[] = [
  { dir: "nw", l: "0%",   t: "0%",   cur: "nw-resize" },
  { dir: "n",  l: "50%",  t: "0%",   cur: "n-resize"  },
  { dir: "ne", l: "100%", t: "0%",   cur: "ne-resize" },
  { dir: "e",  l: "100%", t: "50%",  cur: "e-resize"  },
  { dir: "se", l: "100%", t: "100%", cur: "se-resize" },
  { dir: "s",  l: "50%",  t: "100%", cur: "s-resize"  },
  { dir: "sw", l: "0%",   t: "100%", cur: "sw-resize" },
  { dir: "w",  l: "0%",   t: "50%",  cur: "w-resize"  },
];

// ─────────────────────────────────────────────────────────────────────────────
// Shape renderers — pure SVG fills the container div
// ─────────────────────────────────────────────────────────────────────────────
function Ellipse({ s }: { s: StudioShape }) {
  const sw = s.strokeWidth ?? 2;
  return (
    <svg width="100%" height="100%" viewBox="0 0 100 100" preserveAspectRatio="none">
      <ellipse cx="50" cy="50" rx={50 - sw / 2} ry={50 - sw / 2}
        fill={s.fill || "#E8F5E9"} stroke={s.stroke || "#4CAF50"} strokeWidth={sw}
        vectorEffect="non-scaling-stroke" />
    </svg>
  );
}

function RectBox({ s }: { s: StudioShape }) {
  const sw = s.strokeWidth ?? 2;
  const i = sw / 2;
  const rx = s.type === "rect" ? 5 : 0;
  return (
    <svg width="100%" height="100%" viewBox="0 0 100 100" preserveAspectRatio="none">
      <rect x={i} y={i} width={100 - sw} height={100 - sw} rx={rx} ry={rx}
        fill={s.fill || "#FFF8E1"} stroke={s.stroke || "#FFC107"} strokeWidth={sw}
        vectorEffect="non-scaling-stroke" />
    </svg>
  );
}

function Triangle({ s }: { s: StudioShape }) {
  const sw = s.strokeWidth ?? 2;
  return (
    <svg width="100%" height="100%" viewBox="0 0 100 100" preserveAspectRatio="none">
      <polygon points="50,4 96,96 4,96"
        fill={s.fill || "#E8F0FE"} stroke={s.stroke || "#4A6CF7"} strokeWidth={sw}
        vectorEffect="non-scaling-stroke" />
    </svg>
  );
}

function Diamond({ s }: { s: StudioShape }) {
  const sw = s.strokeWidth ?? 2;
  return (
    <svg width="100%" height="100%" viewBox="0 0 100 100" preserveAspectRatio="none">
      <polygon points="50,4 96,50 50,96 4,50"
        fill={s.fill || "#FDE8FF"} stroke={s.stroke || "#B040C7"} strokeWidth={sw}
        vectorEffect="non-scaling-stroke" />
    </svg>
  );
}

function StarShape({ s, points = 5 }: { s: StudioShape; points?: number }) {
  const sw = s.strokeWidth ?? 2;
  const cx = 50, cy = 50, outerR = 46, innerR = 20;
  const pts: string[] = [];
  for (let i = 0; i < points * 2; i++) {
    const angle = (Math.PI / points) * i - Math.PI / 2;
    const r = i % 2 === 0 ? outerR : innerR;
    pts.push(`${cx + r * Math.cos(angle)},${cy + r * Math.sin(angle)}`);
  }
  return (
    <svg width="100%" height="100%" viewBox="0 0 100 100" preserveAspectRatio="none">
      <polygon points={pts.join(" ")}
        fill={s.fill || "#FFF8C0"} stroke={s.stroke || "#E6A800"} strokeWidth={sw}
        vectorEffect="non-scaling-stroke" />
    </svg>
  );
}

function Hexagon({ s }: { s: StudioShape }) {
  const sw = s.strokeWidth ?? 2;
  const pts = Array.from({ length: 6 }, (_, i) => {
    const a = (Math.PI / 3) * i - Math.PI / 6;
    return `${50 + 46 * Math.cos(a)},${50 + 46 * Math.sin(a)}`;
  }).join(" ");
  return (
    <svg width="100%" height="100%" viewBox="0 0 100 100" preserveAspectRatio="none">
      <polygon points={pts}
        fill={s.fill || "#E0F7F7"} stroke={s.stroke || "#00838F"} strokeWidth={sw}
        vectorEffect="non-scaling-stroke" />
    </svg>
  );
}

function Pentagon({ s }: { s: StudioShape }) {
  const sw = s.strokeWidth ?? 2;
  const pts = Array.from({ length: 5 }, (_, i) => {
    const a = (Math.PI * 2 / 5) * i - Math.PI / 2;
    return `${50 + 46 * Math.cos(a)},${50 + 46 * Math.sin(a)}`;
  }).join(" ");
  return (
    <svg width="100%" height="100%" viewBox="0 0 100 100" preserveAspectRatio="none">
      <polygon points={pts}
        fill={s.fill || "#FFE8D0"} stroke={s.stroke || "#D45B00"} strokeWidth={sw}
        vectorEffect="non-scaling-stroke" />
    </svg>
  );
}

function LineShape({ s }: { s: StudioShape }) {
  const sw = Math.max(1, s.strokeWidth ?? 2);
  const col = s.stroke || "#555";
  return (
    <svg width="100%" height="100%" viewBox="0 0 100 100" preserveAspectRatio="none">
      <line x1="0" y1="50" x2="100" y2="50"
        stroke={col} strokeWidth={sw} vectorEffect="non-scaling-stroke" />
    </svg>
  );
}

function ArrowLine({ s }: { s: StudioShape }) {
  const col = s.stroke || "#1B4332";
  const sw  = Math.max(1, s.strokeWidth ?? 2);
  return (
    <svg width="100%" height="100%" viewBox="0 0 100 20" preserveAspectRatio="none" overflow="visible">
      <defs>
        <marker id={`ah-${s.id}`} markerWidth="6" markerHeight="6" refX="5.5" refY="3" orient="auto">
          <polygon points="0 0, 6 3, 0 6" fill={col} />
        </marker>
      </defs>
      <line x1="2" y1="10" x2="89" y2="10"
        stroke={col} strokeWidth={sw} markerEnd={`url(#ah-${s.id})`}
        vectorEffect="non-scaling-stroke" />
    </svg>
  );
}

function ImageShape({ s }: { s: StudioShape }) {
  if (!s.src) {
    return (
      <div style={{
        width: "100%", height: "100%", display: "flex",
        alignItems: "center", justifyContent: "center",
        background: "#f5f5f5", border: "2px dashed #ddd", borderRadius: 4,
        color: "#999", fontSize: 12,
      }}>
        No image
      </div>
    );
  }
  return (
    <img
      src={s.src}
      alt=""
      draggable={false}
      style={{ width: "100%", height: "100%", objectFit: "contain", display: "block", pointerEvents: "none", userSelect: "none" }}
    />
  );
}

function TextBox({ s, editing, onEnd }: { s: StudioShape; editing: boolean; onEnd: (t: string) => void }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!editing || !ref.current) return;
    ref.current.focus();
    const range = document.createRange();
    range.selectNodeContents(ref.current);
    window.getSelection()?.removeAllRanges();
    window.getSelection()?.addRange(range);
  }, [editing]);
  return (
    <div ref={ref}
      contentEditable={editing}
      suppressContentEditableWarning
      onBlur={e => editing && onEnd(e.currentTarget.textContent || "Label")}
      onKeyDown={e => {
        if (e.key === "Escape" || (e.key === "Enter" && !e.shiftKey)) {
          e.preventDefault();
          onEnd((e.target as HTMLElement).textContent || "Label");
        }
      }}
      style={{
        width: "100%", height: "100%",
        display: "flex", alignItems: "center",
        padding: "2px 8px",
        fontSize: s.fontSize ?? 18,
        fontFamily: s.fontFamily ?? "var(--font-jakarta, sans-serif)",
        fontWeight: s.fontWeight ?? "500",
        fontStyle: s.fontStyle ?? "normal",
        textDecoration: s.textDecoration ?? "none",
        textAlign: (s.textAlign as any) ?? "center",
        color: s.stroke && s.stroke !== "transparent" ? s.stroke : "#1C1A17",
        background: s.fill && s.fill !== "transparent" ? s.fill : "transparent",
        outline: editing ? "2px solid #52B788" : "none",
        outlineOffset: 2, borderRadius: 2,
        cursor: editing ? "text" : "inherit",
        userSelect: editing ? "text" : "none",
        pointerEvents: editing ? "auto" : "none",
        whiteSpace: "pre-wrap", wordBreak: "break-word",
        boxSizing: "border-box",
        lineHeight: 1.3,
      }}
    >
      {s.text || "Label"}
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// ShapeVisual — dispatches to correct renderer
// ─────────────────────────────────────────────────────────────────────────────
function ShapeVisual({ s, editing, onTextEnd }: { s: StudioShape; editing: boolean; onTextEnd: (t: string) => void }) {
  switch (s.type) {
    case "ellipse":  return <Ellipse s={s} />;
    case "rect":     return <RectBox s={s} />;
    case "triangle": return <Triangle s={s} />;
    case "diamond":  return <Diamond s={s} />;
    case "star":     return <StarShape s={s} points={5} />;
    case "hexagon":  return <Hexagon s={s} />;
    case "pentagon": return <Pentagon s={s} />;
    case "line":     return <LineShape s={s} />;
    case "arrow":    return <ArrowLine s={s} />;
    case "image":    return <ImageShape s={s} />;
    case "text":     return <TextBox s={s} editing={editing} onEnd={onTextEnd} />;
    default:         return null;
  }
}

// ─────────────────────────────────────────────────────────────────────────────
// Shape Node — positioned container + selection chrome
// ─────────────────────────────────────────────────────────────────────────────
function ShapeNode({
  shape, selected, tool,
  onDragDown, onHandleDown, onRotateDown,
}: {
  shape: StudioShape;
  selected: boolean;
  tool: Tool;
  onDragDown:  (e: React.PointerEvent) => void;
  onHandleDown:(e: React.PointerEvent, dir: Dir) => void;
  onRotateDown:(e: React.PointerEvent) => void;
}) {
  const { updateShape } = useStudioStore();
  const [editing, setEditing] = useState(false);
  const canMove = tool === "select" && !editing;

  return (
    <div
      data-shape="1"
      style={{
        position: "absolute",
        left: Math.round(shape.x),
        top:  Math.round(shape.y),
        width:  Math.max(MIN, shape.width),
        height: Math.max(MIN, shape.height),
        transform: `rotate(${(shape.rotation ?? 0).toFixed(2)}deg)`,
        transformOrigin: "center center",
        opacity: shape.opacity ?? 1,
        cursor: canMove ? "move" : editing ? "text" : "default",
        userSelect: "none",
        boxSizing: "border-box",
      }}
      onPointerDown={e => {
        if (!editing) { e.stopPropagation(); onDragDown(e); }
      }}
      onDoubleClick={e => {
        if (tool === "select" && shape.type === "text") {
          e.stopPropagation(); setEditing(true);
        }
      }}
    >
      <ShapeVisual
        s={shape}
        editing={editing}
        onTextEnd={t => { updateShape(shape.id, { text: t }); setEditing(false); }}
      />

      {selected && !editing && (
        <>
          <div style={{
            position: "absolute", inset: -2,
            border: "1.5px dashed #52B788", borderRadius: 3,
            pointerEvents: "none",
          }} />
          <div style={{
            position: "absolute", top: -22, left: "calc(50% - 1px)",
            width: 2, height: 22, background: "#52B788", pointerEvents: "none",
          }} />
          <div
            style={{
              position: "absolute", top: -34, left: "50%",
              transform: "translate(-50%,0)",
              width: 14, height: 14, borderRadius: "50%",
              background: "#52B788", border: "2.5px solid white",
              cursor: "crosshair", zIndex: 20,
              boxShadow: "0 2px 8px rgba(82,183,136,0.5)",
            }}
            onPointerDown={e => { e.stopPropagation(); onRotateDown(e); }}
          />
          {HANDLES.map(({ dir, l, t, cur }) => (
            <div key={dir}
              style={{
                position: "absolute", left: l, top: t,
                width: HANDLE_SIZE, height: HANDLE_SIZE,
                background: "white", border: "2px solid #52B788",
                borderRadius: "50%", cursor: cur,
                transform: "translate(-50%,-50%)", zIndex: 20,
                boxShadow: "0 1px 4px rgba(0,0,0,0.18)",
              }}
              onPointerDown={e => { e.stopPropagation(); onHandleDown(e, dir); }}
            />
          ))}
        </>
      )}
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// Main canvas
// ─────────────────────────────────────────────────────────────────────────────
export function StudioCanvas() {
  const viewRef  = useRef<HTMLDivElement>(null);
  const slideRef = useRef<HTMLDivElement>(null);
  const opRef    = useRef<Op | null>(null);

  const {
    shapes, selectedShapeId, tool,
    stageConfig, setStageConfig,
    selectShape, addShape, updateShape,
    pushHistory, setTool,
    canvasBackground, slideSize,
  } = useStudioStore();

  const W = slideSize.width;
  const H = slideSize.height;
  const zoom = stageConfig.scale;

  const toSlide = (cx: number, cy: number) => {
    const r = slideRef.current?.getBoundingClientRect();
    if (!r) return { x: 0, y: 0 };
    return { x: (cx - r.left) / zoom, y: (cy - r.top) / zoom };
  };

  // ── ONE global pointer handler ─────────────────────────────
  useEffect(() => {
    const onMove = (e: PointerEvent) => {
      const op = opRef.current;
      if (!op) return;
      const z = useStudioStore.getState().stageConfig.scale;
      if (op.kind === "drag") {
        updateShape(op.id, {
          x: op.ox + (e.clientX - op.mx) / z,
          y: op.oy + (e.clientY - op.my) / z,
        });
      } else if (op.kind === "resize") {
        const dx = (e.clientX - op.mx) / z;
        const dy = (e.clientY - op.my) / z;
        let x = op.ox, y = op.oy, w = op.ow, h = op.oh;
        if (op.dir.includes("e")) w = Math.max(MIN, op.ow + dx);
        if (op.dir.includes("s")) h = Math.max(MIN, op.oh + dy);
        if (op.dir.includes("w")) { w = Math.max(MIN, op.ow - dx); x = op.ox + (op.ow - w); }
        if (op.dir.includes("n")) { h = Math.max(MIN, op.oh - dy); y = op.oy + (op.oh - h); }
        updateShape(op.id, { x, y, width: w, height: h });
      } else if (op.kind === "rotate") {
        const sl = slideRef.current?.getBoundingClientRect();
        if (!sl) return;
        const z2 = useStudioStore.getState().stageConfig.scale;
        const px = (e.clientX - sl.left) / z2;
        const py = (e.clientY - sl.top)  / z2;
        const angle = Math.atan2(py - op.cy, px - op.cx) * (180 / Math.PI) + 90;
        updateShape(op.id, { rotation: angle });
      }
    };
    const onUp = () => { opRef.current = null; };
    document.addEventListener("pointermove", onMove, { passive: true });
    document.addEventListener("pointerup",   onUp);
    return () => {
      document.removeEventListener("pointermove", onMove);
      document.removeEventListener("pointerup",   onUp);
    };
  }, [updateShape]);

  // ── Keyboard shortcuts ─────────────────────────────────────
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const el = e.target as HTMLElement;
      if (el.tagName === "INPUT" || el.tagName === "TEXTAREA" || el.contentEditable === "true") return;
      const s = useStudioStore.getState();
      const mod = e.metaKey || e.ctrlKey;
      if (mod && !e.shiftKey && e.key === "z") { e.preventDefault(); s.undo(); return; }
      if (mod && ((e.shiftKey && e.key === "z") || e.key === "y")) { e.preventDefault(); s.redo(); return; }
      if ((e.key === "Delete" || e.key === "Backspace") && s.selectedShapeId) { s.deleteShape(s.selectedShapeId); return; }
      if (!mod) {
        ({
          Escape: () => s.selectShape(null),
          v: () => s.setTool("select"), V: () => s.setTool("select"),
          t: () => s.setTool("text"),   T: () => s.setTool("text"),
        } as Record<string, () => void>)[e.key]?.();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  // ── Focal-point zoom + pan ─────────────────────────────────
  useEffect(() => {
    const el = viewRef.current;
    if (!el) return;
    const clamp = (v: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, v));
    const clampPan = (nx: number, ny: number, scale: number, vrW: number, vrH: number) => {
      const edge = 150;
      return {
        x: clamp(nx, -(W * scale - edge), vrW - edge),
        y: clamp(ny, -(H * scale - edge), vrH - edge),
      };
    };
    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      const vr = el.getBoundingClientRect();
      const { scale: z, x: px, y: py } = useStudioStore.getState().stageConfig;
      if (e.ctrlKey || e.metaKey) {
        const mx = e.clientX - vr.left;
        const my = e.clientY - vr.top;
        const newZ = e.deltaY < 0 ? Math.min(2, z * 1.12) : Math.max(0.2, z / 1.12);
        const ratio = newZ / z;
        const raw = { x: mx - (mx - px) * ratio, y: my - (my - py) * ratio };
        const { x, y } = clampPan(raw.x, raw.y, newZ, vr.width, vr.height);
        setStageConfig({ scale: +newZ.toFixed(3), x, y });
      } else {
        const { x, y } = clampPan(px - e.deltaX, py - e.deltaY, z, vr.width, vr.height);
        setStageConfig({ scale: z, x, y });
      }
    };
    el.addEventListener("wheel", onWheel, { passive: false });
    return () => el.removeEventListener("wheel", onWheel);
  }, [setStageConfig, W, H]);

  // ── studio:zoom-to / studio:fit-view ───────────────────────
  useEffect(() => {
    const onZoomTo = (e: Event) => {
      const { scale: targetScale } = (e as CustomEvent).detail as { scale: number };
      const clamped = Math.max(0.2, Math.min(2, targetScale));
      const { scale: z, x: px, y: py } = useStudioStore.getState().stageConfig;
      const vr = viewRef.current?.getBoundingClientRect();
      if (!vr) return;
      const ratio = clamped / z;
      setStageConfig({ scale: clamped, x: vr.width/2 - (vr.width/2 - px) * ratio, y: vr.height/2 - (vr.height/2 - py) * ratio });
    };
    const onFitView = () => {
      const vr = viewRef.current?.getBoundingClientRect();
      if (!vr) return;
      const pad = 64;
      const { width: SW, height: SH } = useStudioStore.getState().slideSize;
      const fitScale = Math.min((vr.width - pad*2) / SW, (vr.height - pad*2) / SH, 1);
      const clamped = Math.max(0.2, Math.min(2, fitScale));
      setStageConfig({ scale: +clamped.toFixed(3), x: (vr.width - SW * clamped)/2, y: (vr.height - SH * clamped)/2 });
    };
    window.addEventListener("studio:zoom-to",  onZoomTo);
    window.addEventListener("studio:fit-view", onFitView);
    return () => {
      window.removeEventListener("studio:zoom-to",  onZoomTo);
      window.removeEventListener("studio:fit-view", onFitView);
    };
  }, [setStageConfig]);

  useEffect(() => {
    const t = setTimeout(() => window.dispatchEvent(new CustomEvent("studio:fit-view")), 80);
    return () => clearTimeout(t);
  }, []);

  // Re-fit when slide size changes
  useEffect(() => {
    window.dispatchEvent(new CustomEvent("studio:fit-view"));
  }, [slideSize.width, slideSize.height]);

  // ── Export ─────────────────────────────────────────────────
  useEffect(() => {
    const handle = async () => {
      const slide = slideRef.current;
      if (!slide) return;
      const prev = useStudioStore.getState().selectedShapeId;
      useStudioStore.getState().selectShape(null);
      await new Promise(r => setTimeout(r, 80));
      const { default: h2c } = await import("html2canvas");
      const canvas = await h2c(slide, { scale: 2, useCORS: true, backgroundColor: useStudioStore.getState().canvasBackground || "#fff" });
      const a = document.createElement("a");
      a.download = `${useStudioStore.getState().projectName}.png`;
      a.href = canvas.toDataURL("image/png");
      a.click();
      if (prev) setTimeout(() => useStudioStore.getState().selectShape(prev), 100);
    };
    window.addEventListener("studio:export-png", handle as EventListener);
    return () => window.removeEventListener("studio:export-png", handle as EventListener);
  }, []);

  // ── Slide background click ─────────────────────────────────
  const onSlideDown = useCallback((e: React.PointerEvent) => {
    if ((e.target as HTMLElement).closest("[data-shape]")) return;
    selectShape(null);
    if (tool === "select" || tool === "pan") return;
    const pos = toSlide(e.clientX, e.clientY);
    const base = { rotation: 0, opacity: 1 };
    if (tool === "text")
      addShape({ ...base, type: "text", x: pos.x - 60, y: pos.y - 14, width: 120, height: 28, fill: "transparent", stroke: "#1C1A17", strokeWidth: 0, text: "Label", fontSize: 18 });
    setTool("select");
  }, [tool, selectShape, addShape, setTool]);

  const onDragDown = useCallback((e: React.PointerEvent, shape: StudioShape) => {
    if (tool !== "select") return;
    selectShape(shape.id);
    pushHistory();
    opRef.current = { kind: "drag", id: shape.id, ox: shape.x, oy: shape.y, mx: e.clientX, my: e.clientY };
  }, [tool, selectShape, pushHistory]);

  const onHandleDown = useCallback((e: React.PointerEvent, shape: StudioShape, dir: Dir) => {
    e.preventDefault();
    pushHistory();
    opRef.current = { kind: "resize", id: shape.id, dir, ox: shape.x, oy: shape.y, ow: shape.width, oh: shape.height, mx: e.clientX, my: e.clientY };
  }, [pushHistory]);

  const onRotateDown = useCallback((e: React.PointerEvent, shape: StudioShape) => {
    e.preventDefault();
    pushHistory();
    opRef.current = { kind: "rotate", id: shape.id, cx: shape.x + shape.width/2, cy: shape.y + shape.height/2 };
  }, [pushHistory]);

  const cursor = tool === "pan" ? "grab" : tool === "select" ? "default" : "crosshair";

  return (
    <div
      ref={viewRef}
      className="flex-1"
      style={{
        cursor,
        overflow: "hidden",
        position: "relative",
        background: "#ECEAE4",
        backgroundImage: "radial-gradient(#9C9289 1.2px, transparent 1.2px)",
        backgroundSize: "24px 24px",
      }}
      onDragOver={(e) => {
        e.preventDefault();
        e.dataTransfer.dropEffect = "copy";
      }}
      onDrop={(e) => {
        e.preventDefault();
        // 1. Try files first
        if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
          const file = e.dataTransfer.files[0];
          if (file.type.startsWith("image/")) {
            const reader = new FileReader();
            reader.onload = (evt) => {
              if (evt.target?.result) {
                const pos = toSlide(e.clientX, e.clientY);
                addShape({
                  type: "image",
                  x: pos.x,
                  y: pos.y,
                  width: 200,
                  height: 200,
                  rotation: 0,
                  opacity: 1,
                  fill: "transparent",
                  stroke: "transparent",
                  strokeWidth: 0,
                  src: evt.target.result as string,
                });
                useStudioStore.getState().addToUploadHistory({ src: evt.target.result as string, name: file.name });
              }
            };
            reader.readAsDataURL(file);
            return;
          }
        }
        // 2. Try URL
        const html = e.dataTransfer.getData("text/html");
        const url = e.dataTransfer.getData("text/uri-list") || e.dataTransfer.getData("text/plain");
        
        let imgSrc = "";
        if (html) {
          const match = html.match(/src="([^"]+)"/);
          if (match) imgSrc = match[1];
        }
        if (!imgSrc && url && url.match(/\.(jpeg|jpg|gif|png|svg|webp)$/i)) {
          imgSrc = url;
        }
        if (!imgSrc && url && url.startsWith("http")) {
          // If it's a URL but doesn't have image extension, we can try to use it
          imgSrc = url;
        }

        if (imgSrc) {
          const pos = toSlide(e.clientX, e.clientY);
          addShape({
            type: "image",
            x: pos.x,
            y: pos.y,
            width: 200,
            height: 200,
            rotation: 0,
            opacity: 1,
            fill: "transparent",
            stroke: "transparent",
            strokeWidth: 0,
            src: imgSrc,
          });
          useStudioStore.getState().addToUploadHistory({ src: imgSrc, name: "Dropped Image" });
        }
      }}
    >
      {/* Slide */}
      <div
        ref={slideRef}
        style={{
          position: "absolute",
          width: W, height: H,
          background: canvasBackground || "#ffffff",
          transform: `translate(${stageConfig.x}px, ${stageConfig.y}px) scale(${zoom})`,
          transformOrigin: "0 0",
          borderRadius: 4,
          boxShadow: "0 0 0 1px rgba(0,0,0,0.07), 0 4px 12px rgba(0,0,0,0.08), 0 20px 60px rgba(0,0,0,0.12)",
        }}
        onPointerDown={onSlideDown}
      >
        {shapes.map(shape => (
          <ShapeNode
            key={shape.id}
            shape={shape}
            selected={shape.id === selectedShapeId}
            tool={tool}
            onDragDown={e => onDragDown(e, shape)}
            onHandleDown={(e, dir) => onHandleDown(e, shape, dir)}
            onRotateDown={e => onRotateDown(e, shape)}
          />
        ))}
      </div>

      {/* Empty state */}
      {shapes.length === 0 && (
        <div style={{ position: "fixed", bottom: 80, left: "50%", transform: "translateX(-50%)", pointerEvents: "none", zIndex: 5 }}>
          <div style={{
            background: "rgba(255,255,255,0.96)", border: "1px solid rgba(0,0,0,0.07)",
            borderRadius: 16, padding: "18px 32px", textAlign: "center",
            boxShadow: "0 4px 24px rgba(0,0,0,0.07)",
          }}>
            <div style={{ fontSize: 28, marginBottom: 8 }}>🔬</div>
            <p style={{ fontWeight: 700, fontSize: 14, color: "var(--text-primary)", marginBottom: 4 }}>Start building your figure</p>
            <p style={{ fontSize: 12, color: "var(--text-muted)", lineHeight: 1.6 }}>
              Add shapes or biology assets from the left panel.
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
