"use client";

import { create } from "zustand";

// ============================================================
// Types
// ============================================================
export type Tool = "select" | "connection" | "ellipse" | "rect" | "text" | "arrow";

export type ShapeType = "ellipse" | "rect" | "text" | "arrow" | "image"
  | "triangle" | "diamond" | "star" | "hexagon" | "pentagon" | "line" | "connection";

export interface SlideSize {
  width: number;
  height: number;
  label: string;
}

export interface StudioShape {
  id: string;
  type: ShapeType;
  x: number;
  y: number;
  width: number;
  height: number;
  rotation: number;
  fill: string;
  stroke: string;
  strokeWidth: number;
  opacity: number;
  // Text specific
  text?: string;
  fontSize?: number;
  fontWeight?: string;       // "400", "600", "700", "800"
  fontStyle?: string;        // "normal" | "italic"
  textDecoration?: string;   // "none" | "underline"
  fontFamily?: string;       // e.g. "monospace"
  textAlign?: string;        // "left" | "center" | "right"
  textColor?: string;
  borderColor?: string;
  // Arrow specific
  points?: number[];
  // Image specific
  src?: string;
  originalSrc?: string;
  originalWidth?: number;
  originalHeight?: number;
  lockAspect?: boolean;
  // Shape corner radius (for rect and image)
  borderRadius?: number;
  // Connection/flowchart line specific
  // These anchor the line endpoints to shapes so arrows move with shapes
  fromShapeId?: string;      // ID of shape the line starts from
  toShapeId?: string;        // ID of shape the line goes to
  // Raw endpoint coords (used when not anchored or as fallback)
  x1?: number;
  y1?: number;
  x2?: number;
  y2?: number;
  // Arrow style for connections
  arrowStyle?: "arrow" | "line" | "dashed" | "double" | "curved"; // legacy
  startArrowhead?: "none" | "arrow" | "triangle" | "circle" | "flat" | "diamond";
  endArrowhead?: "none" | "arrow" | "triangle" | "circle" | "flat" | "diamond";
  lineType?: "straight" | "curved" | "orthogonal";
  lineStyle?: "solid" | "dashed" | "dotted" | "double";
  isDashed?: boolean; // legacy
  lockedAnchor?: boolean; // when true, endpoints follow fromShapeId/toShapeId; when false, x1/y1/x2/y2 are free
  curvature?: number;    // 0 = straight, 1 = default curve, -1 = inverted curve (for curved lineType)
  // Z order managed by array index
}

export interface StageConfig {
  scale: number;
  x: number;
  y: number;
}

interface StudioStore {
  // Canvas shapes
  shapes: StudioShape[];
  selectedShapeId: string | null;       // primary selection (for single-shape ops)
  selectedShapeIds: string[];            // full selection set
  tool: Tool;
  stageConfig: StageConfig;

  // History for undo/redo
  history: StudioShape[][];
  historyIndex: number;

  // Project metadata
  projectName: string;
  projectFolderId: string | null;

  // Shape actions
  addShape: (shape: Omit<StudioShape, "id">) => string;
  updateShape: (id: string, patch: Partial<StudioShape>) => void;
  updateShapes: (ids: string[], patch: Partial<StudioShape>) => void;
  deleteShape: (id: string) => void;
  deleteShapes: (ids: string[]) => void;
  selectShape: (id: string | null) => void;
  // Multi-select: replace entire selection
  setSelectedIds: (ids: string[]) => void;
  // Multi-select: toggle one shape in/out of selection
  toggleShapeSelection: (id: string) => void;

  // Layer order
  bringForward: (id: string) => void;
  sendBackward: (id: string) => void;
  bringToFront: (id: string) => void;
  sendToBack: (id: string) => void;

  // Tool & stage
  setTool: (tool: Tool) => void;
  setStageConfig: (config: Partial<StageConfig>) => void;

  // History
  undo: () => void;
  redo: () => void;
  pushHistory: () => void;

  // Project
  isLoadingProject: boolean;
  setProjectName: (name: string) => void;
  setIsLoadingProject: (loading: boolean) => void;
  clearCanvas: () => void;

  // Canvas background
  canvasBackground: string;
  setCanvasBackground: (color: string) => void;

  // Slide size / ratio
  slideSize: SlideSize;
  setSlideSize: (size: SlideSize) => void;

  // Upload history (session only — not persisted)
  uploadHistory: { id: string; src: string; name: string }[];
  addToUploadHistory: (item: { src: string; name: string }) => void;
  setUploadHistory: (history: { id: string; src: string; name: string }[]) => void;
  deleteFromUploadHistory: (id: string) => void;
  clearUploadHistory: () => void;

  // Floating PiP Mode
  isFloating: boolean;
  pipWindow: Window | null;
  setIsFloating: (floating: boolean, win?: Window | null) => void;
}

// ============================================================
// Helpers
// ============================================================
function uuid() {
  return crypto.randomUUID();
}

// ============================================================
// Store
// ============================================================
export const useStudioStore = create<StudioStore>()(
    (set, get) => ({
      shapes: [],
      selectedShapeId: null,
      selectedShapeIds: [],
      tool: "select",
      stageConfig: { scale: 1, x: 0, y: 0 },
      history: [[]],
      historyIndex: 0,
      projectName: "Untitled Figure",
      isLoadingProject: true,
      projectFolderId: null,
      canvasBackground: "#ffffff",
      slideSize: { width: 1280, height: 720, label: "16:9" },
      uploadHistory: [],
      isFloating: false,
      pipWindow: null,

      setIsFloating: (floating, win = null) => {
        const { pipWindow } = get();
        if (!floating && pipWindow && !pipWindow.closed && !(pipWindow as any).__isClosing) {
          try { pipWindow.close(); } catch (e) {}
        }
        set({ isFloating: floating, pipWindow: floating ? win : null });
      },

      // ── Shape CRUD ──────────────────────────────────────────
      addShape: (shape) => {
        get().pushHistory();
        const id = uuid();
        set((s) => ({
          shapes: [...s.shapes, { ...shape, id }],
        }));
        return id;
      },

      updateShape: (id, patch) => {
        set((s) => ({
          shapes: s.shapes.map((sh) => (sh.id === id ? { ...sh, ...patch } : sh)),
        }));
      },

      updateShapes: (ids, patch) => {
        set((s) => ({
          shapes: s.shapes.map((sh) => ids.includes(sh.id) ? { ...sh, ...patch } : sh),
        }));
      },

      deleteShape: (id) => {
        get().pushHistory();
        set((s) => ({
          shapes: s.shapes.filter((sh) => sh.id !== id),
          selectedShapeId: s.selectedShapeId === id ? null : s.selectedShapeId,
          selectedShapeIds: s.selectedShapeIds.filter((sid) => sid !== id),
        }));
      },

      deleteShapes: (ids) => {
        get().pushHistory();
        set((s) => ({
          shapes: s.shapes.filter((sh) => !ids.includes(sh.id)),
          selectedShapeId: ids.includes(s.selectedShapeId ?? "") ? null : s.selectedShapeId,
          selectedShapeIds: s.selectedShapeIds.filter((sid) => !ids.includes(sid)),
        }));
      },

      selectShape: (id) => set({
        selectedShapeId: id,
        selectedShapeIds: id ? [id] : [],
      }),

      setSelectedIds: (ids) => set({
        selectedShapeIds: ids,
        selectedShapeId: ids.length === 1 ? ids[0] : (ids.length > 0 ? ids[0] : null),
      }),

      toggleShapeSelection: (id) => {
        const { selectedShapeIds } = get();
        const next = selectedShapeIds.includes(id)
          ? selectedShapeIds.filter((sid) => sid !== id)
          : [...selectedShapeIds, id];
        set({
          selectedShapeIds: next,
          selectedShapeId: next.length > 0 ? next[next.length - 1] : null,
        });
      },

      // ── Layer order ─────────────────────────────────────────
      bringForward: (id) => {
        set((s) => {
          const arr = [...s.shapes];
          const i = arr.findIndex((sh) => sh.id === id);
          if (i < arr.length - 1) [arr[i], arr[i + 1]] = [arr[i + 1], arr[i]];
          return { shapes: arr };
        });
      },

      sendBackward: (id) => {
        set((s) => {
          const arr = [...s.shapes];
          const i = arr.findIndex((sh) => sh.id === id);
          if (i > 0) [arr[i], arr[i - 1]] = [arr[i - 1], arr[i]];
          return { shapes: arr };
        });
      },

      bringToFront: (id) => {
        set((s) => {
          const arr = s.shapes.filter((sh) => sh.id !== id);
          const shape = s.shapes.find((sh) => sh.id === id)!;
          return { shapes: [...arr, shape] };
        });
      },

      sendToBack: (id) => {
        set((s) => {
          const arr = s.shapes.filter((sh) => sh.id !== id);
          const shape = s.shapes.find((sh) => sh.id === id)!;
          return { shapes: [shape, ...arr] };
        });
      },

      // ── Tool & Stage ─────────────────────────────────────────
      setTool: (tool) => set({ tool, selectedShapeId: null, selectedShapeIds: [] }),

      setStageConfig: (config) =>
        set((s) => ({ stageConfig: { ...s.stageConfig, ...config } })),

      // ── History ──────────────────────────────────────────────
      pushHistory: () => {
        const { shapes, history, historyIndex } = get();
        const newHistory = history.slice(0, historyIndex + 1);
        newHistory.push([...shapes]);
        if (newHistory.length > 50) newHistory.shift();
        set({ history: newHistory, historyIndex: newHistory.length - 1 });
      },

      undo: () => {
        const { history, historyIndex, selectedShapeIds } = get();
        if (historyIndex <= 0) return;
        const newIndex = historyIndex - 1;
        const newShapes = [...history[newIndex]];
        const validIds = selectedShapeIds.filter((id) => newShapes.some((s) => s.id === id));
        set({
          shapes: newShapes,
          historyIndex: newIndex,
          selectedShapeIds: validIds,
          selectedShapeId: validIds.length > 0 ? validIds[0] : null,
        });
      },

      redo: () => {
        const { history, historyIndex, selectedShapeIds } = get();
        if (historyIndex >= history.length - 1) return;
        const newIndex = historyIndex + 1;
        const newShapes = [...history[newIndex]];
        const validIds = selectedShapeIds.filter((id) => newShapes.some((s) => s.id === id));
        set({
          shapes: newShapes,
          historyIndex: newIndex,
          selectedShapeIds: validIds,
          selectedShapeId: validIds.length > 0 ? validIds[0] : null,
        });
      },

      // ── Project ──────────────────────────────────────────────
      setProjectName: (name) => set({ projectName: name }),
      setIsLoadingProject: (loading) => set({ isLoadingProject: loading }),

      clearCanvas: () => {
        get().pushHistory();
        set({ shapes: [], selectedShapeId: null, selectedShapeIds: [] });
      },

      // ── Canvas background ───────────────────────────────────
      setCanvasBackground: (color) => set({ canvasBackground: color }),

      // ── Slide size / ratio ─────────────────────────────────
      setSlideSize: (size) => set({ slideSize: size }),

      // ── Upload history (session only) ─────────────────────────
      addToUploadHistory: (item) => set((s) => ({
        uploadHistory: [{ id: crypto.randomUUID(), ...item }, ...s.uploadHistory.slice(0, 19)]
      })),
      setUploadHistory: (history) => set({ uploadHistory: history }),
      deleteFromUploadHistory: (id) => set((s) => ({
        uploadHistory: s.uploadHistory.filter((img) => img.id !== id)
      })),
      clearUploadHistory: () => set({ uploadHistory: [] }),
    })
);
