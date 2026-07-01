import React, { useState } from "react";
import { Node, mergeAttributes } from "@tiptap/core";
import { ReactNodeViewRenderer, NodeViewWrapper } from "@tiptap/react";
import { Layers, Image as ImageIcon, Trash2, ExternalLink, MoreHorizontal } from "lucide-react";

export const DiagramExtension = Node.create({
  name: "diagramBlock",
  group: "block",
  atom: true, // Treated as a leaf/atom node

  addAttributes() {
    return {
      type: { default: "upload" }, // "upload" | "canvas"
      src: { default: "" }, // image URL or base64 (if upload)
      projectName: { default: "" }, // project name (if canvas)
      category: { default: "" }, // project category (if canvas)
      shapes: { default: [] }, // shapes array (if canvas)
      canvasBackground: { default: "#ffffff" }, // background color (if canvas)
      width: { default: 1280 }, // original canvas width
      height: { default: 720 }, // original canvas height
      showBackground: { default: true }, // whether to show the background color
      displaySize: { default: 70 }, // percentage width: 10 to 100
    };
  },

  parseHTML() {
    return [
      {
        tag: 'div[data-type="diagram-block"]',
        getAttrs: (dom) => {
          const type = dom.getAttribute("data-diagram-type") || "upload";
          const src = dom.getAttribute("data-src") || "";
          const projectName = dom.getAttribute("data-project-name") || "";
          const category = dom.getAttribute("data-category") || "";
          const canvasBackground = dom.getAttribute("data-canvas-background") || "#ffffff";
          const width = Number(dom.getAttribute("data-width")) || 1280;
          const height = Number(dom.getAttribute("data-height")) || 720;
          const showBackground = dom.getAttribute("data-show-background") !== "false";
          
          let shapes = [];
          const shapesAttr = dom.getAttribute("data-shapes");
          if (shapesAttr) {
            try {
              shapes = JSON.parse(shapesAttr);
            } catch (e) {}
          }
          
          const displaySizeAttr = dom.getAttribute("data-display-size");
          const displaySize = displaySizeAttr ? Number(displaySizeAttr) : 70;

          return { type, src, projectName, category, shapes, canvasBackground, width, height, showBackground, displaySize };
        },
      },
    ];
  },

  renderHTML({ HTMLAttributes }) {
    return [
      "div",
      mergeAttributes(HTMLAttributes, {
        "data-type": "diagram-block",
        "data-diagram-type": HTMLAttributes.type,
        "data-src": HTMLAttributes.src,
        "data-project-name": HTMLAttributes.projectName,
        "data-category": HTMLAttributes.category,
        "data-canvas-background": HTMLAttributes.canvasBackground,
        "data-width": HTMLAttributes.width,
        "data-height": HTMLAttributes.height,
        "data-show-background": HTMLAttributes.showBackground,
        "data-display-size": HTMLAttributes.displaySize,
        "data-shapes": JSON.stringify(HTMLAttributes.shapes || []),
      }),
    ];
  },

  addNodeView() {
    return ReactNodeViewRenderer(DiagramNodeView);
  },
});

function StaticShapeRenderer({ shape }: { shape: any }) {
  const sw = shape.strokeWidth ?? 2;
  const fill = shape.fill && shape.fill !== "transparent" ? shape.fill : "transparent";
  const stroke = shape.stroke && shape.stroke !== "transparent" ? shape.stroke : "#1C1A17";
  const opacity = shape.opacity ?? 1;

  const cx = shape.width / 2;
  const cy = shape.height / 2;
  const transform = `translate(${shape.x}, ${shape.y}) rotate(${shape.rotation ?? 0}, ${cx}, ${cy})`;

  const renderVisual = () => {
    switch (shape.type) {
      case "ellipse":
        return (
          <ellipse
            cx={cx}
            cy={cy}
            rx={Math.max(1, shape.width / 2 - sw / 2)}
            ry={Math.max(1, shape.height / 2 - sw / 2)}
            fill={fill}
            stroke={stroke}
            strokeWidth={sw}
            opacity={opacity}
          />
        );
      case "rect":
        return (
          <rect
            x={sw / 2}
            y={sw / 2}
            width={Math.max(1, shape.width - sw)}
            height={Math.max(1, shape.height - sw)}
            rx={5}
            ry={5}
            fill={fill}
            stroke={stroke}
            strokeWidth={sw}
            opacity={opacity}
          />
        );
      case "triangle":
        return (
          <polygon
            points={`${cx},${sw} ${shape.width - sw},${shape.height - sw} ${sw},${shape.height - sw}`}
            fill={fill}
            stroke={stroke}
            strokeWidth={sw}
            opacity={opacity}
          />
        );
      case "diamond":
        return (
          <polygon
            points={`${cx},${sw} ${shape.width - sw},${cy} ${cx},${shape.height - sw} ${sw},${cy}`}
            fill={fill}
            stroke={stroke}
            strokeWidth={sw}
            opacity={opacity}
          />
        );
      case "star": {
        const pointsCount = 5;
        const outerR = Math.min(shape.width, shape.height) / 2 - sw;
        const innerR = outerR * 0.4;
        const pts = [];
        for (let i = 0; i < pointsCount * 2; i++) {
          const angle = (Math.PI / pointsCount) * i - Math.PI / 2;
          const r = i % 2 === 0 ? outerR : innerR;
          pts.push(`${cx + r * Math.cos(angle)},${cy + r * Math.sin(angle)}`);
        }
        return (
          <polygon
            points={pts.join(" ")}
            fill={fill}
            stroke={stroke}
            strokeWidth={sw}
            opacity={opacity}
          />
        );
      }
      case "hexagon": {
        const r = Math.min(shape.width, shape.height) / 2 - sw;
        const pts = Array.from({ length: 6 }, (_, i) => {
          const a = (Math.PI / 3) * i - Math.PI / 6;
          return `${cx + r * Math.cos(a)},${cy + r * Math.sin(a)}`;
        }).join(" ");
        return (
          <polygon
            points={pts}
            fill={fill}
            stroke={stroke}
            strokeWidth={sw}
            opacity={opacity}
          />
        );
      }
      case "pentagon": {
        const r = Math.min(shape.width, shape.height) / 2 - sw;
        const pts = Array.from({ length: 5 }, (_, i) => {
          const a = (Math.PI * 2 / 5) * i - Math.PI / 2;
          return `${cx + r * Math.cos(a)},${cy + r * Math.sin(a)}`;
        }).join(" ");
        return (
          <polygon
            points={pts}
            fill={fill}
            stroke={stroke}
            strokeWidth={sw}
            opacity={opacity}
          />
        );
      }
      case "line":
        return (
          <line
            x1={sw}
            y1={cy}
            x2={shape.width - sw}
            y2={cy}
            stroke={stroke}
            strokeWidth={sw}
            opacity={opacity}
          />
        );
      case "arrow":
        return (
          <g opacity={opacity}>
            <defs>
              <marker id={`ah-static-${shape.id}`} markerWidth="6" markerHeight="6" refX="5.5" refY="3" orient="auto">
                <polygon points="0 0, 6 3, 0 6" fill={stroke} />
              </marker>
            </defs>
            <line
              x1={2}
              y1={shape.height / 2}
              x2={shape.width - 8}
              y2={shape.height / 2}
              stroke={stroke}
              strokeWidth={sw}
              markerEnd={`url(#ah-static-${shape.id})`}
            />
          </g>
        );
      case "image":
        if (!shape.src) return null;
        return (
          <image
            href={shape.src}
            x={0}
            y={0}
            width={shape.width}
            height={shape.height}
            opacity={opacity}
          />
        );
      case "text":
        return (
          <foreignObject x={0} y={0} width={shape.width} height={shape.height} opacity={opacity}>
            <div
              style={{
                width: "100%",
                height: "100%",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                padding: "2px 8px",
                fontSize: shape.fontSize ?? 18,
                fontFamily: shape.fontFamily ?? "var(--font-jakarta, sans-serif)",
                fontWeight: shape.fontWeight ?? "500",
                fontStyle: shape.fontStyle ?? "normal",
                textDecoration: shape.textDecoration ?? "none",
                textAlign: (shape.textAlign as any) ?? "center",
                color: stroke && stroke !== "transparent" ? stroke : "#1C1A17",
                background: fill && fill !== "transparent" ? fill : "transparent",
                lineHeight: 1.3,
                whiteSpace: "pre-wrap",
                wordBreak: "break-word",
                boxSizing: "border-box",
              }}
            >
              {shape.text || "Label"}
            </div>
          </foreignObject>
        );
      default:
        return null;
    }
  };

  return <g transform={transform}>{renderVisual()}</g>;
}

function DiagramNodeView(props: any) {
  const { node, deleteNode, updateAttributes, editor } = props;
  const isEditable = editor.isEditable;
  const [showMenu, setShowMenu] = useState(false);
  const { type, src, projectName, category, shapes, canvasBackground, width, height, displaySize = 70 } = node.attrs;
  const showBackground = node.attrs.showBackground ?? true;

  return (
    <NodeViewWrapper className="my-10 diagram-block-wrapper relative group flex flex-col items-center justify-center">
      {type === "canvas" ? (
        <div
          className={`relative overflow-hidden mx-auto ${showBackground ? 'shadow-sm rounded-lg border' : ''}`}
          style={{ 
            width: `${displaySize}%`,
            aspectRatio: `${width}/${height}`,
            background: showBackground ? (canvasBackground || "var(--bg-sunken)") : "transparent",
            borderColor: "var(--border-subtle)",
          }}
        >
          <svg
            width="100%"
            height="100%"
            viewBox={`0 0 ${width} ${height}`}
            style={{ display: "block" }}
          >
            {shapes.map((shape: any) => (
              <StaticShapeRenderer key={shape.id} shape={shape} />
            ))}
          </svg>
        </div>
      ) : (
        <div className="flex justify-center mx-auto" style={{ width: `${displaySize}%` }}>
          <img
            src={src || "/Placeholder.png"}
            alt={projectName || "Uploaded figure"}
            className={`w-full object-contain ${showBackground ? 'rounded-lg shadow-sm border bg-white' : ''}`}
            style={{ 
              maxHeight: height ? `${Math.max(400, height)}px` : "100%", 
              borderColor: "var(--border-subtle)",
              background: showBackground ? "var(--bg-sunken)" : "transparent"
            }}
          />
        </div>
      )}

      {/* Simple caption */}
      {projectName && (
        <span className="mt-3 text-sm text-[var(--text-muted)] italic text-center font-medium">
          {projectName}
        </span>
      )}

      {/* Edit Mode Overlay Actions */}
      {isEditable && (
        <div 
          data-html2canvas-ignore="true" 
          className="absolute top-2 right-2 flex flex-col items-end gap-2 z-10"
        >
          <button
            onClick={(e) => {
              e.stopPropagation();
              setShowMenu(!showMenu);
            }}
            className={`p-1.5 rounded-md shadow-md border flex items-center justify-center transition-all ${
              showMenu ? 'bg-gray-100 text-gray-800' : 'bg-white text-gray-500 hover:bg-gray-50'
            }`}
            style={{ borderColor: "var(--border-subtle)" }}
            title="Options"
          >
            <MoreHorizontal size={18} />
          </button>
          
          {showMenu && (
            <div className="flex flex-col gap-2 p-2 w-48 bg-white/90 backdrop-blur-md rounded-lg shadow-xl border animate-in fade-in zoom-in-95 duration-100" style={{ borderColor: "var(--border-subtle)" }}>
              {type === "canvas" && (
                <a 
                  href="/studio" 
                  target="_blank"
                  className="px-3 py-2 text-xs font-bold bg-gray-50 text-[var(--green-700)] rounded flex items-center gap-2 hover:bg-green-50 transition-colors"
                >
                  <ExternalLink size={14} /> Open in Studio
                </a>
              )}
              
              <div className="flex flex-col gap-1.5 px-1 py-1">
                <div className="flex justify-between items-center text-[10px] font-bold text-gray-500 uppercase tracking-widest">
                  <span>Size</span>
                  <span className="text-[var(--green-700)]">{displaySize}%</span>
                </div>
                <input 
                  type="range" 
                  min="10" 
                  max="100" 
                  step="5"
                  value={displaySize}
                  onChange={(e) => updateAttributes({ displaySize: Number(e.target.value) })}
                  className="w-full h-1.5 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-[var(--green-600)]"
                />
              </div>

              <div className="h-px bg-gray-100 my-0.5" />

              <button
                onClick={(e) => {
                  e.stopPropagation();
                  updateAttributes({ showBackground: !showBackground });
                }}
                className="px-3 py-2 text-xs font-bold text-gray-600 rounded flex items-center justify-between hover:bg-gray-50 transition-colors"
              >
                Background
                <span className={`w-9 h-5 rounded-full relative transition-colors ${showBackground ? 'bg-green-500' : 'bg-gray-300'}`}>
                  <span className={`absolute top-0.5 left-0.5 bg-white w-4 h-4 rounded-full transition-transform shadow-sm ${showBackground ? 'translate-x-4' : ''}`} />
                </span>
              </button>

              <button
                onClick={(e) => {
                  e.stopPropagation();
                  deleteNode();
                }}
                className="px-3 py-2 text-xs font-bold text-red-500 hover:bg-red-50 rounded flex items-center gap-2 mt-1 transition-colors"
              >
                <Trash2 size={14} /> Remove Diagram
              </button>
            </div>
          )}
        </div>
      )}
    </NodeViewWrapper>
  );
}
