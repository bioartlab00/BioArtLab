import { Node, mergeAttributes } from "@tiptap/core";
import { ReactNodeViewRenderer, NodeViewWrapper } from "@tiptap/react";
import { Layers, Image as ImageIcon, Trash2 } from "lucide-react";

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
          
          let shapes = [];
          const shapesAttr = dom.getAttribute("data-shapes");
          if (shapesAttr) {
            try {
              shapes = JSON.parse(shapesAttr);
            } catch (e) {}
          }

          return { type, src, projectName, category, shapes, canvasBackground, width, height };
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
  const { node, deleteNode, editor } = props;
  const isEditable = editor.isEditable;
  const { type, src, projectName, category, shapes, canvasBackground, width, height } = node.attrs;

  // READ-ONLY MODE (Clean, native image look)
  if (!isEditable) {
    return (
      <NodeViewWrapper className="my-10 flex flex-col items-center justify-center diagram-block-readonly">
        {type === "canvas" ? (
          <div
            className="w-full relative"
            style={{ 
              maxWidth: width ? `${width}px` : "100%",
              aspectRatio: `${width}/${height}` 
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
          <img
            src={src || "/Placeholder.png"}
            alt={projectName || "Research figure"}
            className="max-w-full object-contain rounded"
            style={{ maxHeight: height ? `${Math.max(400, height)}px` : "600px" }}
          />
        )}
        
        {/* Simple caption (figure name) */}
        {projectName && (
          <span className="mt-3 text-sm text-[var(--text-muted)] italic text-center font-medium">
            {projectName}
          </span>
        )}
      </NodeViewWrapper>
    );
  }

  // EDIT MODE (Card with UI controls)
  return (
    <NodeViewWrapper className="my-8 diagram-block-wrapper">
      <div
        className="diagram-block-container group relative rounded-2xl border overflow-hidden p-1 shadow-sm transition-all hover:shadow-md max-w-2xl mx-auto"
        style={{
          background: "var(--bg-panel)",
          borderColor: "var(--border-subtle)",
        }}
      >
        {/* Caption bar / Metadata */}
        <div
          className="diagram-ui-header flex items-center justify-between px-4 py-2 border-b select-none text-[11px] font-semibold tracking-wide"
          style={{ borderColor: "var(--border-subtle)", color: "var(--text-secondary)" }}
        >
          <div className="flex items-center gap-1.5 uppercase">
            {type === "canvas" ? (
              <>
                <Layers size={13} className="text-emerald-500" />
                Canvas Diagram · {category || "Uncategorized"}
              </>
            ) : (
              <>
                <ImageIcon size={13} className="text-blue-500" />
                Uploaded Image
              </>
            )}
          </div>
          <div className="truncate max-w-[200px]" style={{ color: "var(--text-primary)" }}>
            {type === "canvas" ? projectName : "Local Upload"}
          </div>
        </div>

        {/* The Graphic Canvas/Image */}
        <div
          className="relative flex items-center justify-center p-4 min-h-[200px]"
          style={{
            background: type === "canvas" ? canvasBackground : "var(--bg-sunken)",
          }}
        >
          {type === "canvas" ? (
            <div
              className="w-full relative shadow-sm rounded border overflow-hidden"
              style={{
                aspectRatio: `${width}/${height}`,
                background: canvasBackground,
                borderColor: "rgba(0,0,0,0.05)",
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
            <img
              src={src || "/Placeholder.png"}
              alt="Uploaded research figure"
              className="max-h-[450px] object-contain rounded shadow-sm border"
              style={{ borderColor: "var(--border-subtle)" }}
            />
          )}

          {/* Delete button */}
          <button
            onClick={(e) => {
              e.stopPropagation();
              deleteNode();
            }}
            className="absolute top-2 right-2 p-1.5 rounded-lg opacity-0 group-hover:opacity-100 transition-all shadow-md bg-white hover:bg-red-50 text-gray-500 hover:text-red-500 border border-gray-100"
            style={{ cursor: "pointer" }}
            title="Delete diagram block"
          >
            <Trash2 size={15} />
          </button>
        </div>

        {/* Edit-mode Footer (Open in Studio) */}
        {type === "canvas" && (
          <div className="py-2 px-4 border-t flex items-center justify-center bg-[var(--bg-base)]" style={{ borderColor: "var(--border-subtle)" }}>
            <a 
              href="/studio" 
              target="_blank" 
              className="text-[11px] text-[var(--green-600)] hover:text-[var(--green-700)] flex items-center gap-1 font-bold uppercase tracking-wider transition-colors"
            >
              Open in Studio
              <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M7 17L17 7M7 7h10v10"/></svg>
            </a>
          </div>
        )}
      </div>
    </NodeViewWrapper>
  );
}
