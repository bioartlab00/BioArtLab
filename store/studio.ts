"use client";

import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";

// ============================================================
// Types
// ============================================================
export type Tool = "select" | "pan" | "ellipse" | "rect" | "text" | "arrow";

export type ShapeType = "ellipse" | "rect" | "text" | "arrow" | "image"
  | "triangle" | "diamond" | "star" | "hexagon" | "pentagon" | "line";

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
  // Arrow specific
  points?: number[];
  // Image specific
  src?: string;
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
  selectedShapeId: string | null;
  tool: Tool;
  stageConfig: StageConfig;

  // History for undo/redo
  history: StudioShape[][];
  historyIndex: number;

  // Project metadata
  projectName: string;
  projectFolderId: string | null;

  // Shape actions
  addShape: (shape: Omit<StudioShape, "id">) => void;
  updateShape: (id: string, patch: Partial<StudioShape>) => void;
  deleteShape: (id: string) => void;
  selectShape: (id: string | null) => void;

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
  setProjectName: (name: string) => void;
  clearCanvas: () => void;

  // Canvas background
  canvasBackground: string;
  setCanvasBackground: (color: string) => void;

  // Slide size / ratio
  slideSize: SlideSize;
  setSlideSize: (size: SlideSize) => void;

  // Upload history (session only — not persisted)
  uploadHistory: { id: string; src: string; name: string }[];
  addToUploadHistory: (img: { src: string; name: string }) => void;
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
  persist(
    (set, get) => ({
      shapes: [],
      selectedShapeId: null,
      tool: "select",
      stageConfig: { scale: 1, x: 0, y: 0 },
      history: [[]],
      historyIndex: 0,
      projectName: "Untitled Project",
      projectFolderId: null,
      canvasBackground: "#ffffff",
      slideSize: { width: 1280, height: 720, label: "16:9" },
      uploadHistory: [],
      isFloating: false,
      pipWindow: null,

      setIsFloating: (floating, win = null) => {
        const { pipWindow } = get();
        if (!floating && pipWindow) {
          try { pipWindow.close(); } catch (e) {}
        }
        set({ isFloating: floating, pipWindow: floating ? win : null });
      },

      // ── Shape CRUD ──────────────────────────────────────────
      addShape: (shape) => {
        get().pushHistory();
        set((s) => ({
          shapes: [...s.shapes, { ...shape, id: uuid() }],
        }));
      },

      updateShape: (id, patch) => {
        set((s) => ({
          shapes: s.shapes.map((sh) => (sh.id === id ? { ...sh, ...patch } : sh)),
        }));
      },

      deleteShape: (id) => {
        get().pushHistory();
        set((s) => ({
          shapes: s.shapes.filter((sh) => sh.id !== id),
          selectedShapeId: s.selectedShapeId === id ? null : s.selectedShapeId,
        }));
      },

      selectShape: (id) => set({ selectedShapeId: id }),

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
      setTool: (tool) => set({ tool, selectedShapeId: null }),

      setStageConfig: (config) =>
        set((s) => ({ stageConfig: { ...s.stageConfig, ...config } })),

      // ── History ──────────────────────────────────────────────
      pushHistory: () => {
        const { shapes, history, historyIndex } = get();
        const newHistory = history.slice(0, historyIndex + 1);
        newHistory.push([...shapes]);
        // Cap at 50 steps
        if (newHistory.length > 50) newHistory.shift();
        set({ history: newHistory, historyIndex: newHistory.length - 1 });
      },

      undo: () => {
        const { history, historyIndex } = get();
        if (historyIndex <= 0) return;
        const newIndex = historyIndex - 1;
        set({
          shapes: [...history[newIndex]],
          historyIndex: newIndex,
          selectedShapeId: null,
        });
      },

      redo: () => {
        const { history, historyIndex } = get();
        if (historyIndex >= history.length - 1) return;
        const newIndex = historyIndex + 1;
        set({
          shapes: [...history[newIndex]],
          historyIndex: newIndex,
          selectedShapeId: null,
        });
      },

      // ── Project ──────────────────────────────────────────────
      setProjectName: (name) => set({ projectName: name }),

      clearCanvas: () => {
        get().pushHistory();
        set({ shapes: [], selectedShapeId: null });
      },

      // ── Canvas background ───────────────────────────────────
      setCanvasBackground: (color) => set({ canvasBackground: color }),

      // ── Slide size / ratio ─────────────────────────────────
      setSlideSize: (size) => set({ slideSize: size }),

      // ── Upload history (session only) ─────────────────────────
      addToUploadHistory: (img) => set((s) => ({ uploadHistory: [{ id: crypto.randomUUID(), ...img }, ...s.uploadHistory.slice(0, 19)] })),
      clearUploadHistory: () => set({ uploadHistory: [] }),
    }),
    {
      name: "bioartlab-studio-v1",
      storage: createJSONStorage(() => localStorage),
      partialize: (s) => ({
        shapes: s.shapes,
        projectName: s.projectName,
        projectFolderId: s.projectFolderId,
        canvasBackground: s.canvasBackground,
        slideSize: s.slideSize,
      }),
    }
  )
);
