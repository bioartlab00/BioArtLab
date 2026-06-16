"use client";

import { usePathname } from "next/navigation";
import { useCanvasStore } from "@/store/canvas";
import { PenTool, X, Maximize2, Minimize2 } from "lucide-react";

export function GlobalCanvas() {
  const pathname = usePathname();
  const { isOpen, isMinimized, openCanvas, closeCanvas, toggleMinimize } = useCanvasStore();

  if (pathname === "/login") return null;

  if (!isOpen) {
    return (
      <button
        onClick={openCanvas}
        className="hidden md:flex fixed bottom-6 right-6 z-[var(--z-canvas)] items-center justify-center w-14 h-14 bg-[var(--green-800)] text-white rounded-full shadow-lg hover:bg-[var(--green-600)] hover:scale-105 transition-all duration-200"
        aria-label="Open Global Canvas"
      >
        <PenTool size={24} />
      </button>
    );
  }

  return (
    <div
      className={`fixed z-[var(--z-canvas)] bg-white border border-[var(--border-subtle)] shadow-xl transition-all duration-300 flex flex-col overflow-hidden ${
        isMinimized
          ? "bottom-6 right-6 w-64 h-14 rounded-full"
          : "bottom-6 right-6 w-[350px] h-[450px] sm:w-[450px] sm:h-[550px] rounded-2xl"
      }`}
    >
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-3 border-b border-[var(--border-subtle)] bg-[var(--bg-panel)]">
        <div className="flex items-center gap-2 font-semibold text-[var(--text-primary)]">
          <PenTool size={18} className="text-[var(--green-800)]" />
          <span className="text-sm">Global Canvas</span>
        </div>
        <div className="flex items-center gap-1">
          <button
            onClick={toggleMinimize}
            className="p-1.5 text-[var(--text-secondary)] hover:bg-[var(--border-subtle)] rounded-lg transition-colors"
            aria-label={isMinimized ? "Maximize" : "Minimize"}
          >
            {isMinimized ? <Maximize2 size={16} /> : <Minimize2 size={16} />}
          </button>
          <button
            onClick={closeCanvas}
            className="p-1.5 text-[var(--text-secondary)] hover:bg-red-100 hover:text-red-600 rounded-lg transition-colors"
            aria-label="Close"
          >
            <X size={16} />
          </button>
        </div>
      </div>

      {/* Body (hidden when minimized) */}
      {!isMinimized && (
        <div className="flex-1 bg-[var(--bg-base)] flex items-center justify-center p-6 text-center">
          <p className="text-sm text-[var(--text-muted)]">
            Canvas Engine (Konva.js) will be loaded here. You can add notes, images, and diagrams to this persistent workspace.
          </p>
        </div>
      )}
    </div>
  );
}
