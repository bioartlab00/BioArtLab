"use client";

import { useState } from "react";
import { useStudioStore } from "@/store/studio";
import { ChevronDown, ChevronRight, Search } from "lucide-react";

// ============================================================
// Biological shape asset definitions
// ============================================================
type AssetCategory = {
  id: string;
  label: string;
  emoji: string;
  items: AssetItem[];
};

type AssetItem = {
  id: string;
  label: string;
  type: "ellipse" | "rect" | "text" | "arrow";
  props: {
    fill: string;
    stroke: string;
    strokeWidth: number;
    width: number;
    height: number;
    opacity: number;
    text?: string;
    fontSize?: number;
    borderRadius?: number;
  };
  preview: React.ReactNode;
};

const ASSET_CATEGORIES: AssetCategory[] = [
  {
    id: "cells",
    label: "Cells",
    emoji: "🔬",
    items: [
      {
        id: "animal-cell",
        label: "Animal Cell",
        type: "ellipse",
        props: { fill: "#E8F5E9", stroke: "#4CAF50", strokeWidth: 3, width: 180, height: 140, opacity: 1 },
        preview: <div className="w-10 h-8 rounded-full border-2 border-green-400" style={{ background: "#E8F5E9" }} />,
      },
      {
        id: "plant-cell",
        label: "Plant Cell",
        type: "rect",
        props: { fill: "#E8F5E9", stroke: "#2E7D32", strokeWidth: 4, width: 180, height: 160, opacity: 1 },
        preview: <div className="w-10 h-8 border-2 border-green-700 rounded-sm" style={{ background: "#E8F5E9" }} />,
      },
      {
        id: "red-blood",
        label: "Red Blood Cell",
        type: "ellipse",
        props: { fill: "#FFCDD2", stroke: "#E53935", strokeWidth: 2, width: 120, height: 80, opacity: 1 },
        preview: <div className="w-10 h-6 rounded-full border-2 border-red-500" style={{ background: "#FFCDD2" }} />,
      },
      {
        id: "nucleus",
        label: "Nucleus",
        type: "ellipse",
        props: { fill: "#E8EAF6", stroke: "#3F51B5", strokeWidth: 2, width: 80, height: 70, opacity: 1 },
        preview: <div className="w-7 h-6 rounded-full border-2 border-indigo-500" style={{ background: "#E8EAF6" }} />,
      },
      {
        id: "mitochondria",
        label: "Mitochondria",
        type: "ellipse",
        props: { fill: "#FFF8E1", stroke: "#F57F17", strokeWidth: 2, width: 120, height: 65, opacity: 1 },
        preview: <div className="w-9 h-5 rounded-full border-2 border-yellow-600" style={{ background: "#FFF8E1" }} />,
      },
      {
        id: "vacuole",
        label: "Vacuole",
        type: "ellipse",
        props: { fill: "#E3F2FD", stroke: "#1565C0", strokeWidth: 2, width: 100, height: 90, opacity: 1 },
        preview: <div className="w-8 h-7 rounded-full border-2 border-blue-700" style={{ background: "#E3F2FD" }} />,
      },
    ],
  },
  {
    id: "dna",
    label: "DNA & Genetics",
    emoji: "🧬",
    items: [
      {
        id: "dna-double",
        label: "DNA Strand",
        type: "rect",
        props: { fill: "#F3E5F5", stroke: "#7B1FA2", strokeWidth: 2, width: 60, height: 180, opacity: 1 },
        preview: <div className="w-5 h-12 rounded border-2 border-purple-700" style={{ background: "#F3E5F5" }} />,
      },
      {
        id: "chromosome",
        label: "Chromosome",
        type: "ellipse",
        props: { fill: "#FCE4EC", stroke: "#C2185B", strokeWidth: 2, width: 50, height: 150, opacity: 1 },
        preview: <div className="w-4 h-10 rounded-full border-2 border-pink-700" style={{ background: "#FCE4EC" }} />,
      },
      {
        id: "rna",
        label: "mRNA",
        type: "arrow",
        props: { fill: "#E0F2F1", stroke: "#00796B", strokeWidth: 3, width: 200, height: 10, opacity: 1 },
        preview: <div className="w-10 h-1 bg-teal-600 rounded" />,
      },
    ],
  },
  {
    id: "organelles",
    label: "Organelles",
    emoji: "⚗️",
    items: [
      {
        id: "chloroplast",
        label: "Chloroplast",
        type: "ellipse",
        props: { fill: "#DCEDC8", stroke: "#558B2F", strokeWidth: 2, width: 130, height: 80, opacity: 1 },
        preview: <div className="w-9 h-6 rounded-full border-2 border-lime-700" style={{ background: "#DCEDC8" }} />,
      },
      {
        id: "er-rough",
        label: "Rough ER",
        type: "rect",
        props: { fill: "#E8EAF6", stroke: "#5C6BC0", strokeWidth: 2, width: 160, height: 50, opacity: 1 },
        preview: <div className="w-10 h-3 rounded-sm border-2 border-indigo-400" style={{ background: "#E8EAF6" }} />,
      },
      {
        id: "golgi",
        label: "Golgi Apparatus",
        type: "ellipse",
        props: { fill: "#FFF3E0", stroke: "#E65100", strokeWidth: 2, width: 150, height: 50, opacity: 0.9 },
        preview: <div className="w-10 h-3 rounded-full border-2 border-orange-700" style={{ background: "#FFF3E0" }} />,
      },
      {
        id: "ribosome",
        label: "Ribosome",
        type: "ellipse",
        props: { fill: "#EFEBE9", stroke: "#4E342E", strokeWidth: 2, width: 40, height: 40, opacity: 1 },
        preview: <div className="w-4 h-4 rounded-full border-2 border-brown-700" style={{ background: "#EFEBE9" }} />,
      },
    ],
  },
  {
    id: "text",
    label: "Text & Labels",
    emoji: "🔤",
    items: [
      {
        id: "label-h1",
        label: "Title",
        type: "text",
        props: { fill: "transparent", stroke: "transparent", strokeWidth: 0, width: 200, height: 40, opacity: 1, text: "Title", fontSize: 28 },
        preview: <span className="font-bold text-sm" style={{ color: "var(--text-primary)" }}>Title</span>,
      },
      {
        id: "label-h2",
        label: "Heading",
        type: "text",
        props: { fill: "transparent", stroke: "transparent", strokeWidth: 0, width: 200, height: 36, opacity: 1, text: "Heading", fontSize: 20 },
        preview: <span className="font-semibold text-xs" style={{ color: "var(--text-secondary)" }}>Heading</span>,
      },
      {
        id: "label-body",
        label: "Body Text",
        type: "text",
        props: { fill: "transparent", stroke: "transparent", strokeWidth: 0, width: 200, height: 32, opacity: 1, text: "Label text here", fontSize: 14 },
        preview: <span className="text-xs" style={{ color: "var(--text-muted)" }}>Body text</span>,
      },
      {
        id: "arrow-label",
        label: "Arrow",
        type: "arrow",
        props: { fill: "transparent", stroke: "#1B4332", strokeWidth: 2, width: 120, height: 10, opacity: 1 },
        preview: <div className="flex items-center gap-1"><div className="h-0.5 w-8 bg-green-900" /><div className="border-l-4 border-y-2 border-y-transparent border-l-green-900 border-r-0" /></div>,
      },
    ],
  },
];

export function AssetLibrary() {
  const { addShape, setTool } = useStudioStore();
  const [openCategories, setOpenCategories] = useState<string[]>(["cells"]);
  const [search, setSearch] = useState("");

  const toggleCategory = (id: string) => {
    setOpenCategories((prev) =>
      prev.includes(id) ? prev.filter((c) => c !== id) : [...prev, id]
    );
  };

  /** Place shape at the slide center with a small jitter.
   *  All shapes use top-left x,y (DOM native = no coordinate confusion). */
  const handleAddAsset = (item: AssetItem) => {
    // Slide is 1280×800. Center it.
    const SLIDE_W = 1280;
    const SLIDE_H = 800;
    const jx = (Math.random() - 0.5) * 80;
    const jy = (Math.random() - 0.5) * 60;
    const cx = SLIDE_W / 2 + jx - item.props.width / 2;
    const cy = SLIDE_H / 2 + jy - item.props.height / 2;

    addShape({
      type: item.type,
      x: cx,
      y: cy,
      rotation: 0,
      ...item.props,
    });
    setTool("select");
  };


  const filteredCategories = search
    ? ASSET_CATEGORIES.map((cat) => ({
        ...cat,
        items: cat.items.filter((item) =>
          item.label.toLowerCase().includes(search.toLowerCase())
        ),
      })).filter((cat) => cat.items.length > 0)
    : ASSET_CATEGORIES;

  return (
    <aside
      className="flex flex-col w-[220px] border-r flex-shrink-0 overflow-hidden"
      style={{ background: "var(--bg-surface)", borderColor: "var(--border-subtle)" }}
    >
      {/* Header */}
      <div className="px-4 pt-4 pb-3 border-b flex-shrink-0" style={{ borderColor: "var(--border-subtle)" }}>
        <p className="text-[10px] font-bold uppercase tracking-widest mb-2.5" style={{ color: "var(--text-muted)" }}>
          Asset Library
        </p>
        <div
          className="flex items-center gap-2 px-3 py-2 rounded-lg border"
          style={{ background: "var(--bg-sunken)", borderColor: "var(--border-subtle)" }}
        >
          <Search size={13} style={{ color: "var(--text-muted)" }} />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search assets..."
            className="flex-1 bg-transparent text-xs outline-none"
            style={{ color: "var(--text-primary)" }}
          />
        </div>
      </div>

      {/* Categories */}
      <div className="flex-1 overflow-y-auto py-2">
        {filteredCategories.map((cat) => {
          const isOpen = search ? true : openCategories.includes(cat.id);
          return (
            <div key={cat.id}>
              {/* Category header */}
              <button
                onClick={() => toggleCategory(cat.id)}
                className="w-full flex items-center gap-2 px-4 py-2.5 text-xs font-bold transition-colors hover:bg-[var(--bg-sunken)]"
                style={{ color: "var(--text-secondary)" }}
              >
                <span>{cat.emoji}</span>
                <span className="flex-1 text-left">{cat.label}</span>
                {isOpen ? <ChevronDown size={13} /> : <ChevronRight size={13} />}
              </button>

              {/* Items grid */}
              {isOpen && (
                <div className="px-3 pb-2 grid grid-cols-2 gap-1.5">
                  {cat.items.map((item) => (
                    <button
                      key={item.id}
                      onClick={() => handleAddAsset(item)}
                      className="flex flex-col items-center gap-1.5 py-2.5 px-2 rounded-xl border transition-all hover:shadow-sm hover:border-[var(--green-400)] hover:bg-[var(--green-50)] group"
                      style={{ borderColor: "var(--border-subtle)", background: "var(--bg-surface)" }}
                      title={`Add ${item.label}`}
                    >
                      <div className="flex items-center justify-center h-10">
                        {item.preview}
                      </div>
                      <span className="text-[10px] font-medium text-center leading-tight" style={{ color: "var(--text-muted)" }}>
                        {item.label}
                      </span>
                    </button>
                  ))}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </aside>
  );
}
