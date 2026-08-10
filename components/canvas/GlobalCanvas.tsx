"use client";

import { usePathname } from "next/navigation";
import { useCanvasStore } from "@/store/canvas";
import { PenTool, X, Maximize2, Minimize2, Trash2, Image as ImageIcon } from "lucide-react";
import { useState, useEffect } from "react";
import { uploadToSupabase } from "@/utils/upload";
import type { CanvasItem } from "@/lib/types";

export function GlobalCanvas() {
  const pathname = usePathname();
  const { 
    isOpen, isMinimized, openCanvas, closeCanvas, toggleMinimize,
    canvas, addImageFromUrl, clearCanvas, updateItem, removeItem, bringForward
  } = useCanvasStore();

  const [isUploading, setIsUploading] = useState(false);
  const [isDraggingOver, setIsDraggingOver] = useState(false);

  if (pathname === "/login") return null;

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    e.dataTransfer.dropEffect = "copy";
    if (!isDraggingOver) setIsDraggingOver(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDraggingOver(false);
  };

  const handleDrop = async (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDraggingOver(false);

    // 0. Check for internal item re-arrangement
    const internalData = e.dataTransfer.getData("application/x-global-canvas-item");
    if (internalData) {
      try {
        const { id, offsetX, offsetY } = JSON.parse(internalData);
        const rect = (e.currentTarget as HTMLElement).getBoundingClientRect();
        const x = e.clientX - rect.left - offsetX;
        const y = e.clientY - rect.top - offsetY;
        updateItem(id, { x, y });
        return; // Handled internal drop
      } catch (err) {
        // Fallthrough
      }
    }

    // 1. Try file drop (local file)
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      const file = e.dataTransfer.files[0];
      if (file.type.startsWith("image/")) {
        setIsUploading(true);
        try {
          const { url } = await uploadToSupabase(file);
          addImageFromUrl(url);
        } catch (err: any) {
          alert(err.message || "Failed to upload image.");
        } finally {
          setIsUploading(false);
        }
        return;
      }
    }

    // 2. Try URL drop (from another browser window or item dragged out)
    const html = e.dataTransfer.getData("text/html");
    const url = e.dataTransfer.getData("text/uri-list") || e.dataTransfer.getData("text/plain");
    
    let imgSrc = "";
    // Always prefer the absolute URL provided by the browser in uri-list
    if (url && url.startsWith("http")) {
      imgSrc = url;
    } else if (html) { 
      const match = html.match(/src="([^"]+)"/); 
      if (match) imgSrc = match[1]; 
      // Fix protocol-relative URLs
      if (imgSrc.startsWith("//")) imgSrc = "https:" + imgSrc;
    }
    
    // Fallback regex check for images
    if (!imgSrc && url && url.match(/\.(jpeg|jpg|gif|png|svg|webp)$/i)) imgSrc = url;

    if (imgSrc) {
      addImageFromUrl(imgSrc);
    }
  };

  // ── Global Paste Handler ─────────────────────────────────────
  useEffect(() => {
    // Only listen to paste if the global canvas is open and we aren't in the Studio 
    // (Studio has its own paste handler).
    if (!isOpen || isMinimized || pathname === "/studio") return;

    const onPaste = async (e: ClipboardEvent) => {
      const items = e.clipboardData?.items;
      if (!items) return;
      for (const item of Array.from(items)) {
        if (item.type.indexOf("image") !== -1) {
          const file = item.getAsFile();
          if (!file) continue;
          
          if (document.activeElement?.tagName === "INPUT" || document.activeElement?.tagName === "TEXTAREA") {
            return; // let text inputs handle paste
          }
          
          e.preventDefault();
          setIsUploading(true);
          try {
            const { url } = await uploadToSupabase(file);
            addImageFromUrl(url);
          } catch (err: any) {
            alert("Paste failed: " + err.message);
          } finally {
            setIsUploading(false);
          }
          break; // only handle first image
        }
      }
    };
    
    window.addEventListener("paste", onPaste);
    return () => window.removeEventListener("paste", onPaste);
  }, [isOpen, isMinimized, pathname, addImageFromUrl]);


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
          ? "bottom-6 right-6 w-72 h-14 rounded-full"
          : "bottom-6 right-6 w-[350px] h-[450px] sm:w-[450px] sm:h-[550px] rounded-2xl"
      }`}
    >
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-3 border-b border-[var(--border-subtle)] bg-[var(--bg-panel)] z-10">
        <div className="flex items-center gap-2 font-semibold text-[var(--text-primary)]">
          <PenTool size={18} className="text-[var(--green-800)]" />
          <span className="text-sm">Global Canvas</span>
        </div>
        <div className="flex items-center gap-1">
          {!isMinimized && canvas.items.length > 0 && (
            <button
              onClick={clearCanvas}
              className="p-1.5 text-[var(--text-secondary)] hover:bg-red-50 hover:text-red-600 rounded-lg transition-colors mr-2"
              title="Clear Canvas"
            >
              <Trash2 size={16} />
            </button>
          )}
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

      {/* Body */}
      {!isMinimized && (
        <div 
          className="flex-1 relative overflow-hidden bg-[var(--bg-base)]"
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
        >
          {/* Dropzone Overlay */}
          {isDraggingOver && (
            <div className="absolute inset-0 z-50 bg-[var(--green-50)] border-4 border-dashed border-[var(--green-500)] bg-opacity-90 flex flex-col items-center justify-center pointer-events-none">
              <ImageIcon size={48} className="text-[var(--green-600)] mb-2 animate-bounce" />
              <p className="font-bold text-[var(--green-800)] text-lg">Drop Image Here</p>
            </div>
          )}

          {/* Uploading State */}
          {isUploading && (
            <div className="absolute inset-0 z-40 bg-white bg-opacity-80 flex flex-col items-center justify-center">
              <div className="w-8 h-8 border-4 border-[var(--green-500)] border-t-transparent rounded-full animate-spin mb-2" />
              <p className="text-sm font-semibold text-[var(--green-800)]">Saving to cloud...</p>
            </div>
          )}

          {/* Empty State */}
          {!isDraggingOver && canvas.items.length === 0 && (
            <div className="absolute inset-0 flex flex-col items-center justify-center p-6 text-center pointer-events-none">
              <div className="w-16 h-16 rounded-full bg-[var(--green-50)] flex items-center justify-center mb-4 shadow-inner">
                <ImageIcon size={24} className="text-[var(--green-600)]" />
              </div>
              <p className="text-sm font-semibold text-[var(--text-primary)] mb-1">
                Drop images here
              </p>
              <p className="text-xs text-[var(--text-muted)] max-w-[200px]">
                Drag from your computer or another browser tab to save them across sessions.
              </p>
            </div>
          )}

          {/* Canvas Render Area */}
          <div className="absolute inset-0 overflow-hidden">
            {canvas.items.map((item) => (
              <div
                key={item.id}
                style={{
                  position: 'absolute',
                  left: item.x,
                  top: item.y,
                  zIndex: item.zIndex,
                  transform: `rotate(${item.rotation}deg)`,
                  opacity: item.opacity,
                  width: item.width,
                  height: item.height,
                  cursor: 'grab'
                }}
                draggable
                onDragStart={(e) => {
                  bringForward(item.id);
                  if (item.src) {
                    e.dataTransfer.setData("text/plain", item.src);
                    e.dataTransfer.setData("text/uri-list", item.src);
                    e.dataTransfer.effectAllowed = "copyMove";
                  }
                  // Internal dragging data
                  const rect = (e.currentTarget as HTMLElement).getBoundingClientRect();
                  e.dataTransfer.setData(
                    "application/x-global-canvas-item", 
                    JSON.stringify({ id: item.id, offsetX: e.clientX - rect.left, offsetY: e.clientY - rect.top })
                  );
                }}
                className="group select-none shadow-sm hover:shadow-md transition-shadow bg-white rounded-lg overflow-hidden border border-gray-100"
              >
                {item.type === 'image' && item.src ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img 
                    src={item.src} 
                    alt="Canvas Item" 
                    className="w-full h-full object-contain pointer-events-none"
                    draggable={false}
                  />
                ) : (
                  <div className="w-full h-full bg-gray-50 flex items-center justify-center text-xs text-gray-400 pointer-events-none">
                    Unsupported Format
                  </div>
                )}
                
                {/* Delete Button (shows on hover) */}
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    removeItem(item.id);
                  }}
                  className="absolute top-1 right-1 bg-white rounded-full p-1 shadow-sm border border-gray-100 hover:bg-red-50 text-gray-400 hover:text-red-500 opacity-0 group-hover:opacity-100 transition-opacity"
                  title="Remove Image"
                >
                  <X size={12} />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
