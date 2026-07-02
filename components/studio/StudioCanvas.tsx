"use client";

import { useRef, useEffect, useCallback, useState } from "react";
import { useStudioStore, type StudioShape, type Tool } from "@/store/studio";
import { useShallow } from "zustand/react/shallow";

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
  | { kind: "drag";   id: string; ox: number; oy: number; mx: number; my: number; multiIds: string[]; multiOx: Record<string, { x: number; y: number }> }
  | { kind: "resize"; id: string; dir: Dir; ox: number; oy: number; ow: number; oh: number; mx: number; my: number }
  | { kind: "rotate"; id: string; cx: number; cy: number }
  | { kind: "connect"; x1: number; y1: number; x2: number; y2: number; fromShapeId?: string }
  | { kind: "marquee"; startX: number; startY: number; curX: number; curY: number };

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
  const rx = s.borderRadius ?? (s.type === "rect" ? 5 : 0);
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
  const br = s.borderRadius ?? 0;
  if (!s.src) {
    return (
      <div style={{
        width: "100%", height: "100%", display: "flex",
        alignItems: "center", justifyContent: "center",
        background: "#f5f5f5", border: "2px dashed #ddd",
        borderRadius: br > 0 ? br : 4,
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
      style={{
        width: "100%", height: "100%", objectFit: "fill", display: "block",
        pointerEvents: "none", userSelect: "none",
        borderRadius: br > 0 ? br : undefined,
      }}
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

  const checkHeight = () => {
    if (!ref.current) return;
    const el = ref.current;
    const oldH = el.style.height;
    el.style.height = "auto";
    const sh = el.scrollHeight;
    el.style.height = oldH;
    if (Math.abs(sh - (s.height || 0)) > 2) {
      useStudioStore.getState().updateShape(s.id, { height: sh });
    }
  };

  useEffect(checkHeight);

  return (
    <div ref={ref}
      contentEditable={editing}
      suppressContentEditableWarning
      onInput={checkHeight}
      onBlur={e => editing && onEnd(e.currentTarget.textContent || "Label")}
      onKeyDown={e => {
        if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); onEnd(e.currentTarget.textContent || "Label"); }
        if (e.key === "Escape") { onEnd(e.currentTarget.textContent || "Label"); }
        e.stopPropagation();
      }}
      style={{
        width: "100%", height: "100%",
        display: "flex", flexDirection: "column", justifyContent: "center",
        fontSize: s.fontSize ?? 18,
        fontWeight: s.fontWeight ?? "600",
        fontStyle: (s.fontStyle ?? "normal") as "normal" | "italic",
        textDecoration: s.textDecoration ?? "none",
        fontFamily: s.fontFamily ?? "inherit",
        textAlign: (s.textAlign ?? "center") as "left" | "center" | "right",
        color: s.stroke || "#1C1A17",
        outline: "none",
        overflow: "visible",
        padding: "2px 4px",
        lineHeight: 1.3,
        whiteSpace: "pre-wrap",
        wordBreak: "break-word",
        cursor: editing ? "text" : "inherit",
      }}
    >
      {s.text ?? "Label"}
    </div>
  );
}

function ShapeVisual({ s, editing, onTextEnd }: { s: StudioShape; editing: boolean; onTextEnd: (t: string) => void }) {
  if (s.type === "ellipse")   return <Ellipse s={s} />;
  if (s.type === "rect")      return <RectBox s={s} />;
  if (s.type === "triangle")  return <Triangle s={s} />;
  if (s.type === "diamond")   return <Diamond s={s} />;
  if (s.type === "star")      return <StarShape s={s} />;
  if (s.type === "hexagon")   return <Hexagon s={s} />;
  if (s.type === "pentagon")  return <Pentagon s={s} />;
  if (s.type === "line")      return <LineShape s={s} />;
  if (s.type === "arrow")     return <ArrowLine s={s} />;
  if (s.type === "image")     return <ImageShape s={s} />;
  if (s.type === "text")      return <TextBox s={s} editing={editing} onEnd={onTextEnd} />;
  return null;
}

// ─────────────────────────────────────────────────────────────────────────────
// Helper: find where a line from inside exits a shape's bounding box
// ─────────────────────────────────────────────────────────────────────────────
function getEdgePoint(shape: StudioShape, toX: number, toY: number) {
  const cx = shape.x + shape.width / 2;
  const cy = shape.y + shape.height / 2;
  const dx = toX - cx;
  const dy = toY - cy;
  if (Math.abs(dx) < 0.01 && Math.abs(dy) < 0.01) return { x: cx, y: cy };
  const hw = shape.width / 2 + 10; // +10px gap
  const hh = shape.height / 2 + 10;
  const scaleX = Math.abs(dx) > 0.01 ? hw / Math.abs(dx) : Infinity;
  const scaleY = Math.abs(dy) > 0.01 ? hh / Math.abs(dy) : Infinity;
  const scale = Math.min(scaleX, scaleY);
  return { x: cx + dx * scale, y: cy + dy * scale };
}

const ARROW_STYLE_OPTIONS = [
  { key: "arrow",  label: "→", title: "Arrow" },
  { key: "double", label: "↔", title: "Double Arrow" },
  { key: "line",   label: "—", title: "Line (no arrow)" },
  { key: "curved", label: "⤷", title: "Curved Arrow" },
  { key: "dashed", label: "╌", title: "Dashed Arrow" },
] as const;

// ─────────────────────────────────────────────────────────────────────────────
// Connection Shape — absolute SVG between two points, edge-to-edge
// ─────────────────────────────────────────────────────────────────────────────
function ConnectionShape({ s, selected, shapes, onSelect, onUpdate }: {
  s: StudioShape;
  selected: boolean;
  shapes: StudioShape[];
  onSelect: (id: string) => void;
  onUpdate: (patch: Partial<StudioShape>) => void;
}) {
  // Resolve raw endpoints
  let rx1 = s.x1 ?? 0, ry1 = s.y1 ?? 0;
  let rx2 = s.x2 ?? (s.x1 ?? 0) + 100, ry2 = s.y2 ?? (s.y1 ?? 0);

  // Resolve anchored endpoints → get target center first
  let tcx = rx2, tcy = ry2;
  if (s.toShapeId) {
    const to = shapes.find(sh => sh.id === s.toShapeId);
    if (to) { tcx = to.x + to.width / 2; tcy = to.y + to.height / 2; }
  }
  let fcx = rx1, fcy = ry1;
  if (s.fromShapeId) {
    const from = shapes.find(sh => sh.id === s.fromShapeId);
    if (from) { fcx = from.x + from.width / 2; fcy = from.y + from.height / 2; }
  }

  // Edge-to-edge calculation
  let x1 = fcx, y1 = fcy;
  let x2 = tcx, y2 = tcy;
  if (s.fromShapeId) {
    const from = shapes.find(sh => sh.id === s.fromShapeId);
    if (from) { const ep = getEdgePoint(from, tcx, tcy); x1 = ep.x; y1 = ep.y; }
  }
  if (s.toShapeId) {
    const to = shapes.find(sh => sh.id === s.toShapeId);
    if (to) { const ep = getEdgePoint(to, fcx, fcy); x2 = ep.x; y2 = ep.y; }
  }

  const col = s.stroke || "#52B788";
  const sw = Math.max(1, s.strokeWidth ?? 2);
  const id = `conn-${s.id}`;
  const style = s.arrowStyle ?? "arrow";
  const isCurved = style === "curved";
  const isDashed = style === "dashed";
  const isDouble = style === "double";
  const isLine   = style === "line";

  // Curved control point (perpendicular offset at midpoint)
  const mdx = x2 - x1, mdy = y2 - y1;
  const mlen = Math.sqrt(mdx * mdx + mdy * mdy) || 1;
  const cpOff = Math.min(mlen * 0.35, 80);
  const cpX = (x1 + x2) / 2 - (mdy / mlen) * cpOff;
  const cpY = (y1 + y2) / 2 + (mdx / mlen) * cpOff;

  // SVG bounding box with generous padding
  const pad = 50;
  const minX = Math.min(x1, x2, cpX) - pad;
  const minY = Math.min(y1, y2, cpY) - pad;
  const maxX = Math.max(x1, x2, cpX) + pad;
  const maxY = Math.max(y1, y2, cpY) + pad;
  const W = maxX - minX, H = maxY - minY;

  // Local coords
  const lx1 = x1 - minX, ly1 = y1 - minY;
  const lx2 = x2 - minX, ly2 = y2 - minY;
  const lcpX = cpX - minX, lcpY = cpY - minY;

  const pathD = isCurved
    ? `M ${lx1} ${ly1} Q ${lcpX} ${lcpY} ${lx2} ${ly2}`
    : `M ${lx1} ${ly1} L ${lx2} ${ly2}`;

  // Midpoint for the context menu
  const menuX = isCurved ? lcpX + minX : (x1 + x2) / 2;
  const menuY = isCurved ? lcpY + minY : (y1 + y2) / 2;

  return (
    <>
      {/* Visual SVG — high z-index, NO pointer events */}
      <svg
        style={{
          position: "absolute",
          left: minX, top: minY,
          width: W, height: H,
          overflow: "visible",
          pointerEvents: "none",
          zIndex: 60,
        }}
      >
        <defs>
          <marker id={`${id}-end`} markerWidth="9" markerHeight="9" refX="7.5" refY="4.5" orient="auto">
            <polygon points="0 1, 9 4.5, 0 8" fill={col} />
          </marker>
          {isDouble && (
            <marker id={`${id}-start`} markerWidth="9" markerHeight="9" refX="1.5" refY="4.5" orient="auto-start-reverse">
              <polygon points="0 1, 9 4.5, 0 8" fill={col} />
            </marker>
          )}
        </defs>
        <path d={pathD}
          stroke={col}
          strokeWidth={selected ? sw + 2 : sw}
          fill="none"
          strokeDasharray={isDashed ? "8 5" : undefined}
          markerEnd={!isLine ? `url(#${id}-end)` : undefined}
          markerStart={isDouble ? `url(#${id}-start)` : undefined}
          filter={selected ? "drop-shadow(0 0 3px rgba(82,183,136,0.8))" : undefined}
        />
        {selected && (
          <>
            <circle cx={lx1} cy={ly1} r={5} fill="white" stroke={col} strokeWidth={2} />
            <circle cx={lx2} cy={ly2} r={5} fill="white" stroke={col} strokeWidth={2} />
          </>
        )}
      </svg>

      {/* Wide invisible hit area with pointer events */}
      <svg
        data-shape="1"
        style={{
          position: "absolute",
          left: minX, top: minY,
          width: W, height: H,
          overflow: "visible",
          pointerEvents: "auto",
          zIndex: 59,
          cursor: "pointer",
        }}
        onClick={e => { e.stopPropagation(); onSelect(s.id); }}
      >
        <path d={pathD} stroke="transparent" strokeWidth={20} fill="none" />
      </svg>

      {/* Floating arrow-type context menu when selected */}
      {selected && (
        <div
          style={{
            position: "absolute",
            left: menuX - 92,
            top: menuY - 48,
            zIndex: 200,
            background: "white",
            border: "1px solid rgba(0,0,0,0.1)",
            borderRadius: 14,
            boxShadow: "0 6px 24px rgba(0,0,0,0.15), 0 1px 4px rgba(0,0,0,0.06)",
            display: "flex",
            alignItems: "center",
            padding: "4px 6px",
            gap: 2,
            pointerEvents: "auto",
          }}
          onClick={e => e.stopPropagation()}
        >
          {ARROW_STYLE_OPTIONS.map(({ key, label, title }) => (
            <button
              key={key}
              title={title}
              onClick={e => { e.stopPropagation(); onUpdate({ arrowStyle: key }); }}
              style={{
                width: 34, height: 34,
                borderRadius: 9,
                border: "none",
                cursor: "pointer",
                fontSize: 17,
                background: style === key ? "rgba(82,183,136,0.18)" : "transparent",
                color: style === key ? "#1B4332" : "#555",
                display: "flex", alignItems: "center", justifyContent: "center",
                transition: "all 0.15s",
                fontWeight: style === key ? 700 : 400,
              }}
            >
              {label}
            </button>
          ))}
        </div>
      )}
    </>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// Shape Node — positioned container + selection chrome
// ─────────────────────────────────────────────────────────────────────────────
function ShapeNode({
  shape, selected, inMultiSelect, tool,
  onDragDown, onHandleDown, onRotateDown, onConnectionStart,
}: {
  shape: StudioShape;
  selected: boolean;
  inMultiSelect: boolean;
  tool: Tool;
  onDragDown:  (e: React.PointerEvent) => void;
  onHandleDown:(e: React.PointerEvent, dir: Dir) => void;
  onRotateDown:(e: React.PointerEvent) => void;
  onConnectionStart: (e: React.PointerEvent, shapeId: string) => void;
}) {
  const { updateShape } = useStudioStore();
  const [editing, setEditing] = useState(false);
  const canMove = tool === "select" && !editing;

  // Hover state for showing connection ports when connection tool active
  const [hovered, setHovered] = useState(false);

  return (
    <div
      id={`shape-${shape.id}`}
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
        cursor: tool === "connection" ? "crosshair" : canMove ? "move" : editing ? "text" : "default",
        userSelect: "none",
        boxSizing: "border-box",
      }}
      onPointerEnter={() => setHovered(true)}
      onPointerLeave={() => setHovered(false)}
      onPointerDown={e => {
        if (!editing) {
          e.stopPropagation();
          if (tool === "connection") {
            onConnectionStart(e, shape.id);
          } else {
            onDragDown(e);
          }
        }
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

      {/* Selection chrome for single select */}
      {selected && !editing && !inMultiSelect && (
        <>
          <div style={{
            position: "absolute", inset: -2,
            border: "1.5px dashed #52B788", 
            borderRadius: shape.borderRadius ? Math.max(3, shape.borderRadius) : 3,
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

      {/* In-multi-select: just a highlight border, no resize handles */}
      {inMultiSelect && !editing && (
        <div style={{
          position: "absolute", inset: -2,
          border: "1.5px solid #52B788", 
          borderRadius: shape.borderRadius ? Math.max(3, shape.borderRadius) : 3,
          pointerEvents: "none",
          background: "rgba(82,183,136,0.07)",
        }} />
      )}

      {/* Connection anchor ports visible on hover when connection tool is active */}
      {tool === "connection" && hovered && (
        <>
          {[
            { style: { top: "50%", left: -8, transform: "translateY(-50%)" } },
            { style: { top: "50%", right: -8, transform: "translateY(-50%)" } },
            { style: { left: "50%", top: -8, transform: "translateX(-50%)" } },
            { style: { left: "50%", bottom: -8, transform: "translateX(-50%)" } },
          ].map((p, i) => (
            <div key={i} style={{
              position: "absolute", width: 12, height: 12, borderRadius: "50%",
              background: "#52B788", border: "2px solid white",
              zIndex: 30, boxShadow: "0 1px 6px rgba(82,183,136,0.7)",
              ...p.style,
            }} />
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

  // Live preview state for connection drawing
  const [connPreview, setConnPreview] = useState<{ x1: number; y1: number; x2: number; y2: number } | null>(null);
  // Marquee selection state
  const [marquee, setMarquee] = useState<{ x: number; y: number; w: number; h: number } | null>(null);
  // Smart alignment guides shown while dragging
  const [guides, setGuides] = useState<{ orientation: 'h' | 'v'; position: number; from: number; to: number }[]>([]);
  const guidesRef = useRef<typeof guides>([]); // avoids stale closure in onMove/onUp

  const {
    shapes, selectedShapeId, selectedShapeIds, tool, stageConfig, canvasBackground, slideSize,
    addShape, updateShape, updateShapes, selectShape, setSelectedIds, toggleShapeSelection,
    pushHistory, setStageConfig, setTool
  } = useStudioStore(useShallow(s => ({
    shapes: s.shapes,
    selectedShapeId: s.selectedShapeId,
    selectedShapeIds: s.selectedShapeIds,
    tool: s.tool,
    stageConfig: s.stageConfig,
    canvasBackground: s.canvasBackground,
    slideSize: s.slideSize,
    addShape: s.addShape,
    updateShape: s.updateShape,
    updateShapes: s.updateShapes,
    selectShape: s.selectShape,
    setSelectedIds: s.setSelectedIds,
    toggleShapeSelection: s.toggleShapeSelection,
    pushHistory: s.pushHistory,
    setStageConfig: s.setStageConfig,
    setTool: s.setTool
  })));

  const W = slideSize.width;
  const H = slideSize.height;
  const zoom = stageConfig.scale;

  const toSlide = (cx: number, cy: number) => {
    const r = slideRef.current?.getBoundingClientRect();
    if (!r) return { x: 0, y: 0 };
    return { x: (cx - r.left) / zoom, y: (cy - r.top) / zoom };
  };

  // Helper: find which shape is at a given slide-coordinate point
  const getShapeAtPoint = (sx: number, sy: number): StudioShape | null => {
    const state = useStudioStore.getState();
    // Check in reverse order (top-most first)
    const nonConn = state.shapes.filter(s => s.type !== "connection");
    for (let i = nonConn.length - 1; i >= 0; i--) {
      const s = nonConn[i];
      if (sx >= s.x && sx <= s.x + s.width && sy >= s.y && sy <= s.y + s.height) return s;
    }
    return null;
  };

  // ── ONE global pointer handler ─────────────────────────────
  useEffect(() => {
    const onMove = (e: PointerEvent) => {
      const op = opRef.current;
      if (!op) return;
      const z = useStudioStore.getState().stageConfig.scale;

      if (op.kind === "drag") {
        const dx = (e.clientX - op.mx) / z;
        const dy = (e.clientY - op.my) / z;

        if (op.multiIds.length > 1) {
          // Move ALL selected shapes
          for (const sid of op.multiIds) {
            const orig = op.multiOx[sid];
            if (!orig) continue;
            const node = document.getElementById(`shape-${sid}`);
            if (node) {
              node.style.left = `${Math.round(orig.x + dx)}px`;
              node.style.top  = `${Math.round(orig.y + dy)}px`;
            }
          }
          (op as any).pendingDx = dx;
          (op as any).pendingDy = dy;
        } else {
          const nx = op.ox + dx;
          const ny = op.oy + dy;
          const node = document.getElementById(`shape-${op.id}`);
          if (node) {
            node.style.left = `${Math.round(nx)}px`;
            node.style.top  = `${Math.round(ny)}px`;
          }
          (op as any).pendingUpdates = { x: nx, y: ny };

          // Compute alignment guides
          const state2 = useStudioStore.getState();
          const draggedShape = state2.shapes.find(sh => sh.id === op.id);
          if (draggedShape) {
            const sw2 = draggedShape.width, sh2 = draggedShape.height;
            const others = state2.shapes.filter(sh => sh.id !== op.id && sh.type !== "connection");
            const newGuides: { orientation: 'h' | 'v'; position: number; from: number; to: number }[] = [];
            const THRESH = 5 / z;
            for (const other of others) {
              const ox2 = other.x, oy2 = other.y, ow2 = other.width, oh2 = other.height;
              // Horizontal center of other
              const ocy = oy2 + oh2 / 2;
              // Vertical center of other
              const ocx = ox2 + ow2 / 2;
              // Check centers align vertically (same Y)
              if (Math.abs(ny + sh2 / 2 - ocy) < THRESH) {
                newGuides.push({ orientation: 'h', position: ocy, from: Math.min(nx, ox2) - 20, to: Math.max(nx + sw2, ox2 + ow2) + 20 });
              }
              // Check tops align
              if (Math.abs(ny - oy2) < THRESH) {
                newGuides.push({ orientation: 'h', position: oy2, from: Math.min(nx, ox2) - 20, to: Math.max(nx + sw2, ox2 + ow2) + 20 });
              }
              // Check bottoms align
              if (Math.abs(ny + sh2 - (oy2 + oh2)) < THRESH) {
                newGuides.push({ orientation: 'h', position: oy2 + oh2, from: Math.min(nx, ox2) - 20, to: Math.max(nx + sw2, ox2 + ow2) + 20 });
              }
              // Check centers align horizontally (same X)
              if (Math.abs(nx + sw2 / 2 - ocx) < THRESH) {
                newGuides.push({ orientation: 'v', position: ocx, from: Math.min(ny, oy2) - 20, to: Math.max(ny + sh2, oy2 + oh2) + 20 });
              }
              // Check left edges align
              if (Math.abs(nx - ox2) < THRESH) {
                newGuides.push({ orientation: 'v', position: ox2, from: Math.min(ny, oy2) - 20, to: Math.max(ny + sh2, oy2 + oh2) + 20 });
              }
              // Check right edges align
              if (Math.abs(nx + sw2 - (ox2 + ow2)) < THRESH) {
                newGuides.push({ orientation: 'v', position: ox2 + ow2, from: Math.min(ny, oy2) - 20, to: Math.max(ny + sh2, oy2 + oh2) + 20 });
              }
            }
            // Only update state if guides changed (use ref to avoid stale closure)
            if (newGuides.length > 0 || guidesRef.current.length > 0) {
              guidesRef.current = newGuides;
              requestAnimationFrame(() => setGuides([...newGuides]));
            }
          }
        }

      } else if (op.kind === "resize") {
        const dx = (e.clientX - op.mx) / z;
        const dy = (e.clientY - op.my) / z;
        let x = op.ox, y = op.oy, w = op.ow, h = op.oh;
        if (op.dir.includes("e")) w = Math.max(MIN, op.ow + dx);
        if (op.dir.includes("s")) h = Math.max(MIN, op.oh + dy);
        if (op.dir.includes("w")) { w = Math.max(MIN, op.ow - dx); x = op.ox + (op.ow - w); }
        if (op.dir.includes("n")) { h = Math.max(MIN, op.oh - dy); y = op.oy + (op.oh - h); }
        const node = document.getElementById(`shape-${op.id}`);
        if (node) {
          node.style.left = `${Math.round(x)}px`;
          node.style.top  = `${Math.round(y)}px`;
          node.style.width  = `${Math.max(MIN, w)}px`;
          node.style.height = `${Math.max(MIN, h)}px`;
        }
        (op as any).pendingUpdates = { x, y, width: w, height: h };

      } else if (op.kind === "rotate") {
        const sl = slideRef.current?.getBoundingClientRect();
        if (!sl) return;
        const z2 = useStudioStore.getState().stageConfig.scale;
        const px = (e.clientX - sl.left) / z2;
        const py = (e.clientY - sl.top)  / z2;
        const angle = Math.atan2(py - op.cy, px - op.cx) * (180 / Math.PI) + 90;
        const node = document.getElementById(`shape-${op.id}`);
        if (node) node.style.transform = `rotate(${angle.toFixed(2)}deg)`;
        (op as any).pendingUpdates = { rotation: angle };

      } else if (op.kind === "connect") {
        const pos = (() => {
          const r = slideRef.current?.getBoundingClientRect();
          if (!r) return { x: op.x2, y: op.y2 };
          const z2 = useStudioStore.getState().stageConfig.scale;
          return { x: (e.clientX - r.left) / z2, y: (e.clientY - r.top) / z2 };
        })();
        opRef.current = { ...op, x2: pos.x, y2: pos.y };
        setConnPreview({ x1: op.x1, y1: op.y1, x2: pos.x, y2: pos.y });

      } else if (op.kind === "marquee") {
        const sl = slideRef.current?.getBoundingClientRect();
        if (!sl) return;
        const z2 = useStudioStore.getState().stageConfig.scale;
        const cx = (e.clientX - sl.left) / z2;
        const cy = (e.clientY - sl.top)  / z2;
        opRef.current = { ...op, curX: cx, curY: cy };
        // Update marquee visual
        const x = Math.min(op.startX, cx);
        const y = Math.min(op.startY, cy);
        const w = Math.abs(cx - op.startX);
        const h = Math.abs(cy - op.startY);
        setMarquee({ x, y, w, h });
      }
    };

    const onUp = (e: PointerEvent) => {
      const op = opRef.current;
      if (!op) return;

      if (op.kind === "drag") {
        const dx = (op as any).pendingDx;
        const dy = (op as any).pendingDy;
        if (op.multiIds.length > 1 && (dx !== undefined || dy !== undefined)) {
          // Commit all multi-drag positions
          const state = useStudioStore.getState();
          for (const sid of op.multiIds) {
            const orig = op.multiOx[sid];
            if (!orig) continue;
            state.updateShape(sid, { x: Math.round(orig.x + (dx ?? 0)), y: Math.round(orig.y + (dy ?? 0)) });
          }
        } else if ((op as any).pendingUpdates) {
          useStudioStore.getState().updateShape(op.id, (op as any).pendingUpdates);
        }

      } else if (op.kind === "resize" || op.kind === "rotate") {
        if ((op as any).pendingUpdates) {
          useStudioStore.getState().updateShape(op.id, (op as any).pendingUpdates);
        }

      } else if (op.kind === "connect") {
        setConnPreview(null);
        const { x1, y1, x2, y2, fromShapeId } = op;
        // Find target shape at the drop point
        const toShape = getShapeAtPoint(x2, y2);
        const toShapeId = toShape?.id;
        // Only add if the line has some length
        const len = Math.sqrt((x2 - x1) ** 2 + (y2 - y1) ** 2);
        if (len > 20) {
          useStudioStore.getState().addShape({
            type: "connection",
            x: 0, y: 0, width: 0, height: 0,
            rotation: 0, fill: "transparent",
            stroke: "#52B788", strokeWidth: 2, opacity: 1,
            x1, y1, x2, y2,
            fromShapeId,
            toShapeId,
            arrowStyle: "arrow",
          });
        }

      } else if (op.kind === "marquee") {
        setMarquee(null);
        const { startX, startY, curX, curY } = op;
        const rx = Math.min(startX, curX), ry = Math.min(startY, curY);
        const rw = Math.abs(curX - startX), rh = Math.abs(curY - startY);
        if (rw > 4 && rh > 4) {
          const state = useStudioStore.getState();
          const inside = state.shapes
            .filter(s => s.type !== "connection")
            .filter(s =>
              s.x + s.width > rx && s.x < rx + rw &&
              s.y + s.height > ry && s.y < ry + rh
            )
            .map(s => s.id);
          if (inside.length > 0) {
            useStudioStore.getState().setSelectedIds(inside);
          }
        }
      }

      opRef.current = null;
      if (guidesRef.current.length > 0) { guidesRef.current = []; setGuides([]); }
    };

    document.addEventListener("pointermove", onMove, { passive: true });
    document.addEventListener("pointerup",   onUp);
    return () => {
      document.removeEventListener("pointermove", onMove);
      document.removeEventListener("pointerup",   onUp);
    };
  }, []);

  // ── Keyboard shortcuts ─────────────────────────────────────
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const el = e.target as HTMLElement;
      if (el.tagName === "INPUT" || el.tagName === "TEXTAREA" || el.contentEditable === "true") return;
      const s = useStudioStore.getState();
      const mod = e.metaKey || e.ctrlKey;
      if (mod && !e.shiftKey && e.key === "z") { e.preventDefault(); s.undo(); return; }
      if (mod && ((e.shiftKey && e.key === "z") || e.key === "y")) { e.preventDefault(); s.redo(); return; }
      if (e.key === "Delete" || e.key === "Backspace") {
        if (s.selectedShapeIds.length > 1) {
          s.deleteShapes(s.selectedShapeIds);
        } else if (s.selectedShapeId) {
          s.deleteShape(s.selectedShapeId);
        }
        return;
      }
      if (!mod) {
        ({
          Escape: () => { s.selectShape(null); s.setTool("select"); },
          v: () => s.setTool("select"), V: () => s.setTool("select"),
          l: () => s.setTool("connection"), L: () => s.setTool("connection"),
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

  // ── Slide background pointer ────────────────────────────────
  const onSlideDown = useCallback((e: React.PointerEvent) => {
    const target = e.target as HTMLElement;
    if (target.closest("[data-shape]")) return;

    if (tool === "select") {
      selectShape(null);
      // Start marquee selection
      const pos = toSlide(e.clientX, e.clientY);
      opRef.current = { kind: "marquee", startX: pos.x, startY: pos.y, curX: pos.x, curY: pos.y };
      return;
    }

    if (tool === "connection") {
      // Start a free connection from slide coords (not anchored to a shape)
      const pos = toSlide(e.clientX, e.clientY);
      opRef.current = { kind: "connect", x1: pos.x, y1: pos.y, x2: pos.x, y2: pos.y };
      return;
    }

    // Text drop
    selectShape(null);
    const pos = toSlide(e.clientX, e.clientY);
    if (tool === "text")
      addShape({ rotation: 0, opacity: 1, type: "text", x: pos.x - 60, y: pos.y - 14, width: 120, height: 28, fill: "transparent", stroke: "#1C1A17", strokeWidth: 0, text: "Label", fontSize: 18 });
    setTool("select");
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tool, selectShape, addShape, setTool]);

  const onDragDown = useCallback((e: React.PointerEvent, shape: StudioShape) => {
    if (tool !== "select") return;

    const state = useStudioStore.getState();
    let newSelectedIds: string[];

    if (e.shiftKey) {
      // Shift+click: toggle this shape in/out of selection
      useStudioStore.getState().toggleShapeSelection(shape.id);
      newSelectedIds = useStudioStore.getState().selectedShapeIds;
    } else if (!state.selectedShapeIds.includes(shape.id)) {
      // Single click on unselected shape: replace selection
      selectShape(shape.id);
      newSelectedIds = [shape.id];
    } else {
      // Click on already-selected shape: keep current multi-selection, initiate drag
      newSelectedIds = state.selectedShapeIds;
    }

    if (e.shiftKey) return; // shift-click just toggles, no drag started

    pushHistory();

    // Build initial positions for all selected shapes
    const currentShapes = useStudioStore.getState().shapes;
    const multiOx: Record<string, { x: number; y: number }> = {};
    for (const sid of newSelectedIds) {
      const sh = currentShapes.find(s => s.id === sid);
      if (sh) multiOx[sid] = { x: sh.x, y: sh.y };
    }

    opRef.current = {
      kind: "drag",
      id: shape.id,
      ox: shape.x, oy: shape.y,
      mx: e.clientX, my: e.clientY,
      multiIds: newSelectedIds,
      multiOx,
    };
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

  const onConnectionStart = useCallback((e: React.PointerEvent, shapeId: string) => {
    e.stopPropagation();
    const shape = useStudioStore.getState().shapes.find(s => s.id === shapeId);
    if (!shape) return;
    const cx = shape.x + shape.width / 2;
    const cy = shape.y + shape.height / 2;
    opRef.current = { kind: "connect", x1: cx, y1: cy, x2: cx, y2: cy, fromShapeId: shapeId };
    setConnPreview({ x1: cx, y1: cy, x2: cx, y2: cy });
  }, []);

  // Compute group bounding box
  const multiSelectionBBox = (() => {
    if (selectedShapeIds.length <= 1) return null;
    const selected = shapes.filter(s => selectedShapeIds.includes(s.id) && s.type !== "connection");
    if (selected.length < 2) return null;
    const x = Math.min(...selected.map(s => s.x));
    const y = Math.min(...selected.map(s => s.y));
    const r = Math.max(...selected.map(s => s.x + s.width));
    const b = Math.max(...selected.map(s => s.y + s.height));
    return { x, y, w: r - x, h: b - y };
  })();

  const cursor = tool === "connection" ? "crosshair" : "default";

  // Separate connection shapes from regular shapes for layering
  const connectionShapes = shapes.filter(s => s.type === "connection");
  const regularShapes = shapes.filter(s => s.type !== "connection");

  return (
    <div
      ref={viewRef}
      className="flex-1"
      style={{
        cursor,
        overflow: "hidden",
        position: "relative",
        background: "#ECEAE4",
        backgroundImage: `
          linear-gradient(to right, rgba(156, 146, 137, 0.15) 1px, transparent 1px),
          linear-gradient(to bottom, rgba(156, 146, 137, 0.15) 1px, transparent 1px)
        `,
        backgroundSize: `${24 * zoom}px ${24 * zoom}px`,
        backgroundPosition: `${stageConfig.x}px ${stageConfig.y}px`,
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
                  x: pos.x, y: pos.y, width: 200, height: 200,
                  rotation: 0, opacity: 1,
                  fill: "transparent", stroke: "transparent", strokeWidth: 0,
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
        if (html) { const match = html.match(/src="([^"]+)"/); if (match) imgSrc = match[1]; }
        if (!imgSrc && url && url.match(/\.(jpeg|jpg|gif|png|svg|webp)$/i)) imgSrc = url;
        if (!imgSrc && url && url.startsWith("http")) imgSrc = url;
        if (imgSrc) {
          const pos = toSlide(e.clientX, e.clientY);
          addShape({
            type: "image",
            x: pos.x, y: pos.y, width: 200, height: 200,
            rotation: 0, opacity: 1,
            fill: "transparent", stroke: "transparent", strokeWidth: 0,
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
        {/* Regular shapes — rendered below connections */}
        {regularShapes.map(shape => (
          <ShapeNode
            key={shape.id}
            shape={shape}
            selected={shape.id === selectedShapeId}
            inMultiSelect={selectedShapeIds.length > 1 && selectedShapeIds.includes(shape.id)}
            tool={tool}
            onDragDown={e => onDragDown(e, shape)}
            onHandleDown={(e, dir) => onHandleDown(e, shape, dir)}
            onRotateDown={e => onRotateDown(e, shape)}
            onConnectionStart={onConnectionStart}
          />
        ))}

        {/* Connection shapes rendered ON TOP of regular shapes */}
        {connectionShapes.map(shape => (
          <ConnectionShape
            key={shape.id}
            s={shape}
            selected={selectedShapeIds.includes(shape.id)}
            shapes={shapes}
            onSelect={(id) => selectShape(id)}
            onUpdate={(patch) => updateShape(shape.id, patch)}
          />
        ))}

        {/* Alignment guides SVG overlay */}
        {guides.length > 0 && (
          <svg style={{ position: "absolute", left: 0, top: 0, width: "100%", height: "100%", pointerEvents: "none", overflow: "visible", zIndex: 100 }}>
            {guides.map((guide, i) =>
              guide.orientation === 'h' ? (
                <line key={i}
                  x1={guide.from} y1={guide.position}
                  x2={guide.to}   y2={guide.position}
                  stroke="#52B788" strokeWidth={1} strokeDasharray="none"
                  opacity={0.9}
                />
              ) : (
                <line key={i}
                  x1={guide.position} y1={guide.from}
                  x2={guide.position} y2={guide.to}
                  stroke="#52B788" strokeWidth={1} strokeDasharray="none"
                  opacity={0.9}
                />
              )
            )}
          </svg>
        )}

        {/* Multi-select group bounding box */}
        {multiSelectionBBox && (
          <div style={{
            position: "absolute",
            left: multiSelectionBBox.x - 6,
            top:  multiSelectionBBox.y - 6,
            width: multiSelectionBBox.w + 12,
            height: multiSelectionBBox.h + 12,
            border: "2px dashed #52B788",
            borderRadius: 6,
            pointerEvents: "none",
            background: "rgba(82,183,136,0.04)",
          }} />
        )}

        {/* Marquee selection box */}
        {marquee && (
          <div style={{
            position: "absolute",
            left: marquee.x, top: marquee.y,
            width: marquee.w, height: marquee.h,
            border: "1.5px solid #52B788",
            background: "rgba(82,183,136,0.08)",
            borderRadius: 2,
            pointerEvents: "none",
          }} />
        )}

        {/* Live connection preview line while drawing */}
        {connPreview && (
          <svg style={{ position: "absolute", left: 0, top: 0, width: "100%", height: "100%", pointerEvents: "none", overflow: "visible" }}>
            <defs>
              <marker id="conn-preview-arrow" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto">
                <polygon points="0 1, 8 4, 0 7" fill="#52B788" />
              </marker>
            </defs>
            <line
              x1={connPreview.x1} y1={connPreview.y1}
              x2={connPreview.x2} y2={connPreview.y2}
              stroke="#52B788" strokeWidth={2}
              strokeDasharray="6 3"
              markerEnd="url(#conn-preview-arrow)"
            />
            <circle cx={connPreview.x1} cy={connPreview.y1} r={5} fill="#52B788" opacity={0.6} />
          </svg>
        )}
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
