"use client";

import { useState, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { UploadCloud, Layers, X, Folder, Sparkles } from "lucide-react";
import { useFolderStore } from "@/store/folders";
import { useStudioStore } from "@/store/studio";

interface DiagramPickerModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSelectImage: (file: File) => void;
  onSelectCanvas: (params: {
    projectName: string;
    category: string;
    shapes: any[];
    canvasBackground: string;
    width: number;
    height: number;
  }) => void;
}

// ─────────────────────────────────────────────────────────────
// Dynamic mock shape generator for mock projects
// ─────────────────────────────────────────────────────────────
export function getMockShapesForCategory(category: string, title: string) {
  const base = { rotation: 0, opacity: 1, strokeWidth: 2 };
  const lowerCat = (category || "").toLowerCase();
  const lowerTitle = (title || "").toLowerCase();
  
  if (lowerCat.includes("cell") || lowerTitle.includes("cell") || lowerTitle.includes("membrane")) {
    return [
      { ...base, id: "s1", type: "ellipse", x: 440, y: 220, width: 400, height: 280, fill: "#E8F5E9", stroke: "#2E7D32", strokeWidth: 3 }, 
      { ...base, id: "s2", type: "ellipse", x: 440, y: 220, width: 140, height: 120, fill: "#F3E5F5", stroke: "#7B1FA2" }, 
      { ...base, id: "s3", type: "ellipse", x: 440, y: 220, width: 50, height: 50, fill: "#CE93D8", stroke: "#4A148C" }, 
      { ...base, id: "s4", type: "ellipse", x: 300, y: 160, width: 70, height: 40, fill: "#FFE8E8", stroke: "#C62828" }, 
      { ...base, id: "s5", type: "ellipse", x: 580, y: 280, width: 70, height: 40, fill: "#FFE8E8", stroke: "#C62828" }, 
      { ...base, id: "s6", type: "text", x: 490, y: 50, width: 300, height: 30, text: title || "Cell Diagram", fontSize: 22, fontWeight: "700", stroke: "#2E7D32" }
    ];
  } else if (lowerCat.includes("botany") || lowerCat.includes("plant") || lowerTitle.includes("photo") || lowerTitle.includes("plant")) {
    return [
      { ...base, id: "s1", type: "rect", x: 440, y: 200, width: 400, height: 320, fill: "#F1F8E9", stroke: "#33691E", strokeWidth: 4 }, 
      { ...base, id: "s2", type: "rect", x: 480, y: 240, width: 220, height: 200, fill: "#E0F2F1", stroke: "#00796B" }, 
      { ...base, id: "s3", type: "ellipse", x: 700, y: 320, width: 90, height: 80, fill: "#E1BEE7", stroke: "#6A1B9A" }, 
      { ...base, id: "s4", type: "ellipse", x: 460, y: 220, width: 60, height: 35, fill: "#C8E6C9", stroke: "#1B5E20" }, 
      { ...base, id: "s5", type: "ellipse", x: 460, y: 460, width: 60, height: 35, fill: "#C8E6C9", stroke: "#1B5E20" }, 
      { ...base, id: "s6", type: "text", x: 490, y: 40, width: 300, height: 30, text: title || "Plant Cell", fontSize: 22, fontWeight: "700", stroke: "#33691E" }
    ];
  } else if (lowerCat.includes("genetics") || lowerTitle.includes("meiosis") || lowerTitle.includes("mitosis") || lowerTitle.includes("punnett")) {
    return [
      { ...base, id: "grid", type: "rect", x: 490, y: 200, width: 300, height: 300, fill: "#FFFFFF", stroke: "#374151", strokeWidth: 3 },
      { ...base, id: "l1", type: "line", x: 490, y: 350, width: 300, height: 0, stroke: "#374151" },
      { ...base, id: "l2", type: "line", x: 640, y: 200, width: 0, height: 300, stroke: "#374151" },
      { ...base, id: "t1", type: "text", x: 550, y: 140, width: 40, height: 40, text: "A", fontSize: 26, fontWeight: "700", stroke: "#1F2937" },
      { ...base, id: "t2", type: "text", x: 700, y: 140, width: 40, height: 40, text: "a", fontSize: 26, fontWeight: "700", stroke: "#1F2937" },
      { ...base, id: "t3", type: "text", x: 410, y: 250, width: 40, height: 40, text: "A", fontSize: 26, fontWeight: "700", stroke: "#1F2937" },
      { ...base, id: "t4", type: "text", x: 410, y: 400, width: 40, height: 40, text: "a", fontSize: 26, fontWeight: "700", stroke: "#1F2937" },
      { ...base, id: "g1", type: "text", x: 540, y: 250, width: 60, height: 40, text: "AA", fontSize: 22, fontWeight: "700", stroke: "#B91C1C" },
      { ...base, id: "g2", type: "text", x: 690, y: 250, width: 60, height: 40, text: "Aa", fontSize: 22, fontWeight: "700", stroke: "#D97706" },
      { ...base, id: "g3", type: "text", x: 540, y: 400, width: 60, height: 40, text: "Aa", fontSize: 22, fontWeight: "700", stroke: "#D97706" },
      { ...base, id: "g4", type: "text", x: 690, y: 400, width: 60, height: 40, text: "aa", fontSize: 22, fontWeight: "700", stroke: "#1D4ED8" },
      { ...base, id: "title", type: "text", x: 490, y: 40, width: 300, height: 30, text: title || "Genetic Cross", fontSize: 22, fontWeight: "700", stroke: "#111827" }
    ];
  } else if (lowerCat.includes("biochem") || lowerCat.includes("physiology") || lowerTitle.includes("krebs") || lowerTitle.includes("cycle")) {
    return [
      { ...base, id: "m1", type: "ellipse", x: 450, y: 250, width: 100, height: 100, fill: "#FEE2E2", stroke: "#EF4444", strokeWidth: 3 }, 
      { ...base, id: "m2", type: "ellipse", x: 650, y: 150, width: 70, height: 70, fill: "#EFF6FF", stroke: "#3B82F6", strokeWidth: 2 }, 
      { ...base, id: "m3", type: "ellipse", x: 650, y: 350, width: 70, height: 70, fill: "#EFF6FF", stroke: "#3B82F6", strokeWidth: 2 }, 
      { ...base, id: "b1", type: "line", x: 540, y: 220, width: 110, height: 0, rotation: -30, stroke: "#9CA3AF", strokeWidth: 4 }, 
      { ...base, id: "b2", type: "line", x: 540, y: 280, width: 110, height: 0, rotation: 30, stroke: "#9CA3AF", strokeWidth: 4 }, 
      { ...base, id: "lbl1", type: "text", x: 485, y: 285, width: 30, height: 30, text: "O", fontSize: 24, fontWeight: "700", stroke: "#EF4444" },
      { ...base, id: "lbl2", type: "text", x: 670, y: 170, width: 30, height: 30, text: "H", fontSize: 18, fontWeight: "700", stroke: "#3B82F6" },
      { ...base, id: "lbl3", type: "text", x: 670, y: 370, width: 30, height: 30, text: "H", fontSize: 18, fontWeight: "700", stroke: "#3B82F6" },
      { ...base, id: "title", type: "text", x: 490, y: 40, width: 300, height: 30, text: title || "Chemical Layout", fontSize: 22, fontWeight: "700", stroke: "#111827" }
    ];
  } else {
    // Ecology, Zoology, or General
    return [
      { ...base, id: "s1", type: "rect", x: 360, y: 320, width: 150, height: 80, fill: "#E0F2FE", stroke: "#0284C7" },
      { ...base, id: "s2", type: "rect", x: 560, y: 180, width: 150, height: 80, fill: "#FEF08A", stroke: "#CA8A04" },
      { ...base, id: "s3", type: "rect", x: 760, y: 320, width: 150, height: 80, fill: "#FEE2E2", stroke: "#DC2626" },
      { ...base, id: "a1", type: "arrow", x: 480, y: 280, width: 100, height: 10, rotation: -35, stroke: "#4B5563" },
      { ...base, id: "a2", type: "arrow", x: 680, y: 220, width: 100, height: 10, rotation: 35, stroke: "#4B5563" },
      { ...base, id: "t1", type: "text", x: 375, y: 345, width: 120, height: 30, text: "Producer", fontSize: 14, fontWeight: "700", stroke: "#0284C7" },
      { ...base, id: "t2", type: "text", x: 575, y: 205, width: 120, height: 30, text: "Primary Cons.", fontSize: 14, fontWeight: "700", stroke: "#CA8A04" },
      { ...base, id: "t3", type: "text", x: 775, y: 345, width: 120, height: 30, text: "Secondary Cons.", fontSize: 14, fontWeight: "700", stroke: "#DC2626" },
      { ...base, id: "title", type: "text", x: 490, y: 40, width: 300, height: 30, text: title || "Trophic Level Diagram", fontSize: 22, fontWeight: "700", stroke: "#111827" }
    ];
  }
}

export function DiagramPickerModal({ isOpen, onClose, onSelectImage, onSelectCanvas }: DiagramPickerModalProps) {
  const [tab, setTab] = useState<"upload" | "canvas">("canvas");
  const fileInputRef = useRef<HTMLInputElement>(null);
  
  const { projects } = useFolderStore();
  const studioState = useStudioStore();

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    const file = e.dataTransfer.files?.[0];
    if (file && file.type.startsWith("image/")) {
      onSelectImage(file);
      onClose();
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      onSelectImage(file);
      onClose();
    }
  };

  const handleSelectProject = (proj: any) => {
    const projectShapes = (proj.shapes && proj.shapes.length > 0) 
        ? proj.shapes 
        : getMockShapesForCategory(proj.category, proj.title);
        
    onSelectCanvas({
      projectName: proj.title,
      category: proj.category,
      shapes: projectShapes,
      canvasBackground: proj.thumbnail.startsWith("#") ? proj.thumbnail : "#ffffff",
      width: 1280,
      height: 720,
    });
    onClose();
  };

  const handleSelectActiveStudio = () => {
    onSelectCanvas({
      projectName: studioState.projectName || "Active Studio Workspace",
      category: "Studio",
      shapes: studioState.shapes,
      canvasBackground: studioState.canvasBackground || "#ffffff",
      width: studioState.slideSize?.width || 1280,
      height: studioState.slideSize?.height || 720,
    });
    onClose();
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/40 backdrop-blur-sm"
          />

          {/* Modal Content */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 15 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 15 }}
            transition={{ duration: 0.2 }}
            className="w-full max-w-xl rounded-3xl border shadow-2xl relative z-10 overflow-hidden flex flex-col max-h-[85vh]"
            style={{
              background: "var(--bg-panel)",
              borderColor: "var(--border-subtle)",
            }}
          >
            {/* Header */}
            <div className="flex items-center justify-between px-6 py-4 border-b" style={{ borderColor: "var(--border-subtle)" }}>
              <h3 className="font-heading font-extrabold text-base flex items-center gap-2" style={{ color: "var(--text-primary)" }}>
                🔬 Insert Scientific Diagram
              </h3>
              <button
                onClick={onClose}
                className="w-8 h-8 rounded-full flex items-center justify-center hover:bg-[var(--bg-sunken)] transition-colors"
                style={{ color: "var(--text-muted)" }}
              >
                <X size={16} />
              </button>
            </div>

            {/* Tab controls */}
            <div className="flex px-4 pt-3 border-b" style={{ borderColor: "var(--border-subtle)" }}>
              <button
                onClick={() => setTab("canvas")}
                className="flex items-center gap-2 px-4 py-2 text-xs font-bold border-b-2 transition-all"
                style={{
                  borderColor: tab === "canvas" ? "var(--green-700)" : "transparent",
                  color: tab === "canvas" ? "var(--green-800)" : "var(--text-muted)",
                }}
              >
                <Layers size={14} />
                From Canvas Studio
              </button>
              <button
                onClick={() => setTab("upload")}
                className="flex items-center gap-2 px-4 py-2 text-xs font-bold border-b-2 transition-all"
                style={{
                  borderColor: tab === "upload" ? "var(--green-700)" : "transparent",
                  color: tab === "upload" ? "var(--green-800)" : "var(--text-muted)",
                }}
              >
                <UploadCloud size={14} />
                Upload Image
              </button>
            </div>

            {/* Content Area */}
            <div className="flex-1 overflow-y-auto p-6 min-h-[300px]">
              
              {/* Tab 1: Upload */}
              {tab === "upload" && (
                <div
                  onDragOver={handleDragOver}
                  onDrop={handleDrop}
                  onClick={() => fileInputRef.current?.click()}
                  className="flex flex-col items-center justify-center border-2 border-dashed rounded-2xl p-10 cursor-pointer transition-all hover:bg-[var(--bg-sunken)] hover:border-[var(--green-500)] group/drop"
                  style={{
                    borderColor: "var(--border-subtle)",
                    background: "var(--bg-base)",
                  }}
                >
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={handleFileChange}
                  />
                  <UploadCloud
                    size={48}
                    className="text-gray-400 group-hover/drop:text-[var(--green-600)] group-hover/drop:scale-110 transition-all mb-4"
                  />
                  <p className="font-bold text-sm mb-1.5" style={{ color: "var(--text-primary)" }}>
                    Drag & drop research figure here
                  </p>
                  <p className="text-xs text-center" style={{ color: "var(--text-muted)", lineHeight: 1.6 }}>
                    Supports PNG, JPEG, SVG or WebP. <br />
                    Or <span className="text-[var(--green-700)] font-semibold underline">browse file system</span>
                  </p>
                </div>
              )}

              {/* Tab 2: Canvas Picker */}
              {tab === "canvas" && (
                <div className="space-y-5">
                  {/* Current Active Studio Session */}
                  {studioState.shapes.length > 0 && (
                    <div className="p-1 rounded-2xl border" style={{ borderColor: "var(--green-200)", background: "var(--green-50)" }}>
                      <p className="text-[10px] font-bold text-[var(--green-800)] uppercase tracking-wider px-3 pt-2 flex items-center gap-1">
                        <Sparkles size={11} /> Unsaved Studio Progress
                      </p>
                      <button
                        onClick={handleSelectActiveStudio}
                        className="w-full flex items-center justify-between p-3 rounded-xl hover:bg-white/50 transition-colors text-left"
                      >
                        <div className="flex items-center gap-3">
                          <div
                            className="w-10 h-10 rounded-lg flex items-center justify-center text-white relative shadow-sm border border-emerald-600"
                            style={{ background: "var(--green-800)" }}
                          >
                            <Layers size={18} />
                          </div>
                          <div>
                            <p className="text-xs font-extrabold text-emerald-950 truncate max-w-[280px]">
                              {studioState.projectName || "Current Workspace State"}
                            </p>
                            <p className="text-[10px] text-emerald-800 mt-0.5">
                              Active Canvas ({studioState.shapes.length} shapes)
                            </p>
                          </div>
                        </div>
                        <span className="text-[10px] font-bold text-emerald-800 bg-white/80 px-2 py-0.5 rounded-full border border-emerald-200 shadow-sm">
                          Insert Current
                        </span>
                      </button>
                    </div>
                  )}

                  {/* Saved Canvas List */}
                  <div>
                    <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-3 px-1">
                      Saved Figures Library
                    </p>
                    
                    {projects.length === 0 ? (
                      <div className="text-center py-10 opacity-60">
                        <Folder size={32} className="mx-auto mb-2 text-gray-400" />
                        <p className="text-xs font-semibold">No canvas projects found</p>
                      </div>
                    ) : (
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        {projects.map((proj) => (
                          <button
                            key={proj.id}
                            onClick={() => handleSelectProject(proj)}
                            className="flex items-center gap-3 p-3 rounded-2xl border hover:shadow-md transition-all hover:bg-[var(--bg-sunken)] text-left group"
                            style={{
                              background: "var(--bg-surface)",
                              borderColor: "var(--border-subtle)",
                            }}
                          >
                            {/* Color Accent Preview Box */}
                            <div
                              className="w-10 h-10 rounded-xl flex items-center justify-center text-white shadow-sm flex-shrink-0 group-hover:scale-105 transition-transform"
                              style={{ background: proj.accent }}
                            >
                              <Layers size={16} />
                            </div>
                            <div className="min-w-0">
                              <p className="text-xs font-bold text-gray-800 truncate" style={{ color: "var(--text-primary)" }}>
                                {proj.title}
                              </p>
                              <p className="text-[10px] text-gray-400 mt-0.5">
                                {proj.category} · {proj.lastEdited}
                              </p>
                            </div>
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              )}

            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
