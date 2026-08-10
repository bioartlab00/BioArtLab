"use client";

import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import type { CanvasItem, CanvasState } from "@/lib/types";

// ============================================================
// Canvas UI State (not persisted — ephemeral per session)
// ============================================================
type CanvasUI = {
  isOpen: boolean;
  isMinimized: boolean;
  position: { x: number; y: number };
  selectedItemId: string | null;
  activeTool: "select" | "shape" | "text" | "arrow" | "icon";
};

// ============================================================
// Full Canvas Store Type
// ============================================================
type CanvasStore = CanvasUI & {
  canvas: CanvasState;

  // UI actions
  openCanvas: () => void;
  closeCanvas: () => void;
  toggleMinimize: () => void;
  setPosition: (pos: { x: number; y: number }) => void;
  selectItem: (id: string | null) => void;
  setActiveTool: (tool: CanvasUI["activeTool"]) => void;

  // Canvas content actions
  addItem: (item: CanvasItem) => void;
  addImageFromUrl: (url: string) => void;
  updateItem: (id: string, patch: Partial<CanvasItem>) => void;
  removeItem: (id: string) => void;
  clearCanvas: () => void;
  bringForward: (id: string) => void;
  sendBackward: (id: string) => void;
};

// ============================================================
// Helper to create a blank canvas state
// ============================================================
function createBlankCanvas(): CanvasState {
  return {
    id: crypto.randomUUID(),
    name: "Untitled Canvas",
    items: [],
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };
}

// ============================================================
// Helper to generate a new CanvasItem with safe defaults
// ============================================================
function createItem(overrides: Partial<CanvasItem> & { type: CanvasItem["type"] }): CanvasItem {
  return {
    id: crypto.randomUUID(),
    x: 60,
    y: 60,
    width: 200,
    height: 120,
    rotation: 0,
    zIndex: Date.now(), // Simple incrementing z-index
    opacity: 1,
    ...overrides,
  };
}

// ============================================================
// Zustand Store — persist canvas items to localStorage
// ============================================================
export const useCanvasStore = create<CanvasStore>()(
  persist(
    (set, get) => ({
      // --- Initial UI state ---
      isOpen: false,
      isMinimized: false,
      position: { x: 0, y: 0 }, // will be set by CSS bottom-right anchoring
      selectedItemId: null,
      activeTool: "select",

      // --- Initial canvas ---
      canvas: createBlankCanvas(),

      // --- UI actions ---
      openCanvas: () => set({ isOpen: true, isMinimized: false }),
      closeCanvas: () => set({ isOpen: false }),
      toggleMinimize: () => set((s) => ({ isMinimized: !s.isMinimized })),
      setPosition: (position) => set({ position }),
      selectItem: (id) => set({ selectedItemId: id }),
      setActiveTool: (activeTool) => set({ activeTool }),

      // --- Canvas content actions ---
      addItem: (item) =>
        set((s) => ({
          canvas: {
            ...s.canvas,
            items: [...s.canvas.items, item],
            updatedAt: new Date().toISOString(),
          },
        })),

      addImageFromUrl: (url: string) => {
        const img = new Image();
        img.onload = () => {
          let w = img.naturalWidth || 240;
          let h = img.naturalHeight || 160;
          const maxW = 240;
          const maxH = 240;
          if (w > maxW || h > maxH) {
            const scale = Math.min(maxW / w, maxH / h);
            w *= scale;
            h *= scale;
          }
          const item = createItem({
            type: "image",
            src: url,
            width: w,
            height: h,
          });
          get().addItem(item);
          get().openCanvas();
        };
        img.src = url;
      },

      updateItem: (id, patch) =>
        set((s) => ({
          canvas: {
            ...s.canvas,
            items: s.canvas.items.map((item) =>
              item.id === id ? { ...item, ...patch } : item
            ),
            updatedAt: new Date().toISOString(),
          },
        })),

      removeItem: (id) =>
        set((s) => ({
          canvas: {
            ...s.canvas,
            items: s.canvas.items.filter((item) => item.id !== id),
            updatedAt: new Date().toISOString(),
          },
          selectedItemId:
            s.selectedItemId === id ? null : s.selectedItemId,
        })),

      clearCanvas: () =>
        set((s) => ({
          canvas: {
            ...s.canvas,
            items: [],
            updatedAt: new Date().toISOString(),
          },
          selectedItemId: null,
        })),

      bringForward: (id) =>
        set((s) => {
          const items = [...s.canvas.items];
          const idx = items.findIndex((i) => i.id === id);
          if (idx < items.length - 1) {
            const next = items[idx + 1];
            items[idx + 1] = { ...items[idx], zIndex: next.zIndex };
            items[idx] = { ...next, zIndex: items[idx].zIndex };
          }
          return {
            canvas: {
              ...s.canvas,
              items,
              updatedAt: new Date().toISOString(),
            },
          };
        }),

      sendBackward: (id) =>
        set((s) => {
          const items = [...s.canvas.items];
          const idx = items.findIndex((i) => i.id === id);
          if (idx > 0) {
            const prev = items[idx - 1];
            items[idx - 1] = { ...items[idx], zIndex: prev.zIndex };
            items[idx] = { ...prev, zIndex: items[idx].zIndex };
          }
          return {
            canvas: {
              ...s.canvas,
              items,
              updatedAt: new Date().toISOString(),
            },
          };
        }),
    }),
    {
      name: "bioartlab-canvas-v1",
      storage: createJSONStorage(() => localStorage),
      // Only persist the canvas data, not UI state like isOpen/selectedItemId
      partialize: (state) => ({ canvas: state.canvas }),
    }
  )
);
