"use client";

import { useState, useRef, useCallback, useEffect } from "react";
import { useStudioStore, Tool } from "@/store/studio";
import { uploadToSupabase } from "@/utils/upload";
import { ChevronLeft, Search, Upload, ImageIcon, Type, Shapes, Cloud, Trash2, FlaskConical } from "lucide-react";
import { createClient } from "@/utils/supabase/client";
import { BIOICONS_CATALOG, BIOICON_CATEGORIES } from "@/lib/bioicons-catalog";

// ─────────────────────────────────────────────────────────────────────────────
// Shape primitives
// ─────────────────────────────────────────────────────────────────────────────
const PRIM_SHAPES = [
  { id: "circle",    label: "Circle",       type: "ellipse",  props: { fill: "#E8EAF6", stroke: "#3F51B5", strokeWidth: 2, width: 120, height: 120 }, preview: <div style={{ width: 34, height: 34, borderRadius: "50%", background: "#E8EAF6", border: "2px solid #3F51B5" }} /> },
  { id: "oval",      label: "Oval",         type: "ellipse",  props: { fill: "#E8F5E9", stroke: "#4CAF50", strokeWidth: 2, width: 160, height: 100 }, preview: <div style={{ width: 40, height: 26, borderRadius: "50%", background: "#E8F5E9", border: "2px solid #4CAF50" }} /> },
  { id: "rect",      label: "Rectangle",    type: "rect",     props: { fill: "#FFF8E1", stroke: "#FFC107", strokeWidth: 2, width: 160, height: 100 }, preview: <div style={{ width: 36, height: 24, borderRadius: 4, background: "#FFF8E1", border: "2px solid #FFC107" }} /> },
  { id: "rounded",   label: "Rounded Rect", type: "rect",     props: { fill: "#FCE4EC", stroke: "#E91E63", strokeWidth: 2, width: 160, height: 100 }, preview: <div style={{ width: 36, height: 24, borderRadius: 10, background: "#FCE4EC", border: "2px solid #E91E63" }} /> },
  { id: "triangle",  label: "Triangle",     type: "triangle", props: { fill: "#E8F0FE", stroke: "#4A6CF7", strokeWidth: 2, width: 120, height: 110 },
    preview: <svg width="30" height="28" viewBox="0 0 100 100"><polygon points="50,4 96,96 4,96" fill="#E8F0FE" stroke="#4A6CF7" strokeWidth="8"/></svg> },
  { id: "diamond",   label: "Diamond",      type: "diamond",  props: { fill: "#FDE8FF", stroke: "#B040C7", strokeWidth: 2, width: 110, height: 130 },
    preview: <svg width="28" height="34" viewBox="0 0 100 100"><polygon points="50,4 96,50 50,96 4,50" fill="#FDE8FF" stroke="#B040C7" strokeWidth="8"/></svg> },
  { id: "pentagon",  label: "Pentagon",     type: "pentagon", props: { fill: "#FFE8D0", stroke: "#D45B00", strokeWidth: 2, width: 120, height: 120 },
    preview: <svg width="32" height="32" viewBox="0 0 100 100"><polygon points={Array.from({length:5},(_,i)=>{const a=(Math.PI*2/5)*i-Math.PI/2;return `${50+42*Math.cos(a)},${50+42*Math.sin(a)}`;}).join(" ")} fill="#FFE8D0" stroke="#D45B00" strokeWidth="8"/></svg> },
  { id: "hexagon",   label: "Hexagon",      type: "hexagon",  props: { fill: "#E0F7F7", stroke: "#00838F", strokeWidth: 2, width: 130, height: 120 },
    preview: <svg width="32" height="32" viewBox="0 0 100 100"><polygon points={Array.from({length:6},(_,i)=>{const a=(Math.PI/3)*i-Math.PI/6;return `${50+42*Math.cos(a)},${50+42*Math.sin(a)}`;}).join(" ")} fill="#E0F7F7" stroke="#00838F" strokeWidth="8"/></svg> },
  { id: "star",      label: "Star",         type: "star",     props: { fill: "#FFF8C0", stroke: "#E6A800", strokeWidth: 2, width: 120, height: 120 },
    preview: <svg width="32" height="32" viewBox="0 0 100 100"><polygon points={Array.from({length:10},(_,i)=>{const a=(Math.PI/5)*i-Math.PI/2;const r=i%2===0?44:18;return `${50+r*Math.cos(a)},${50+r*Math.sin(a)}`;}).join(" ")} fill="#FFF8C0" stroke="#E6A800" strokeWidth="6"/></svg> },
  
  // Connection / Line Primitives
  { id: "arrow",     label: "Arrow",        type: "connection", props: { arrowStyle: "arrow",  stroke: "#1B4332", strokeWidth: 2, width: 140, height: 24 },
    preview: <div style={{display:"flex",alignItems:"center",gap:2}}><div style={{height:2,width:28,background:"#1B4332"}}/><div style={{borderLeft:"7px solid #1B4332",borderTop:"5px solid transparent",borderBottom:"5px solid transparent"}}/></div> },
  { id: "double",    label: "Double Arrow", type: "connection", props: { arrowStyle: "double", stroke: "#1B4332", strokeWidth: 2, width: 140, height: 24 },
    preview: <div style={{display:"flex",alignItems:"center",gap:2}}><div style={{borderRight:"7px solid #1B4332",borderTop:"5px solid transparent",borderBottom:"5px solid transparent"}}/><div style={{height:2,width:14,background:"#1B4332"}}/><div style={{borderLeft:"7px solid #1B4332",borderTop:"5px solid transparent",borderBottom:"5px solid transparent"}}/></div> },
  { id: "line",      label: "Line",         type: "connection", props: { arrowStyle: "line",   stroke: "#555",    strokeWidth: 2, width: 140, height: 20 },
    preview: <div style={{ height: 2, width: 36, background: "#555", borderRadius: 1 }} /> },
  { id: "curved",    label: "Curved Arrow", type: "connection", props: { arrowStyle: "curved", stroke: "#1B4332", strokeWidth: 2, width: 140, height: 100 },
    preview: <div className="text-xl font-bold" style={{ color: "#1B4332" }}>{"\u2937"}</div> },
  { id: "dashed",    label: "Dashed Arrow", type: "connection", props: { arrowStyle: "dashed", stroke: "#1B4332", strokeWidth: 2, width: 140, height: 24 },
    preview: <div style={{display:"flex",alignItems:"center",gap:2}}><div style={{height:2,width:28,background:"repeating-linear-gradient(to right, #1B4332, #1B4332 4px, transparent 4px, transparent 8px)"}}/><div style={{borderLeft:"7px solid #1B4332",borderTop:"5px solid transparent",borderBottom:"5px solid transparent"}}/></div> },
];

// ─────────────────────────────────────────────────────────────────────────────
// Text presets
// ─────────────────────────────────────────────────────────────────────────────
const TEXT_PRESETS = [
  { id: "title",       label: "Title",        shapeProps: { fontSize: 56, fontWeight: "800", text: "Title",           width: 420, height: 76, stroke: "#0D1117" }, previewStyle: { fontSize: 20, fontWeight: "800" } },
  { id: "h1",          label: "Heading 1",    shapeProps: { fontSize: 40, fontWeight: "700", text: "Heading 1",        width: 360, height: 58, stroke: "#0D1117" }, previewStyle: { fontSize: 16, fontWeight: "700" } },
  { id: "h2",          label: "Heading 2",    shapeProps: { fontSize: 30, fontWeight: "600", text: "Heading 2",        width: 300, height: 48, stroke: "#1C1A17" }, previewStyle: { fontSize: 14, fontWeight: "600" } },
  { id: "subheading",  label: "Subheading",   shapeProps: { fontSize: 22, fontWeight: "500", text: "Subheading",       width: 280, height: 38, stroke: "#333"    }, previewStyle: { fontSize: 13, fontWeight: "500" } },
  { id: "body",        label: "Body",         shapeProps: { fontSize: 16, fontWeight: "400", text: "Body text here",   width: 300, height: 28, stroke: "#444"    }, previewStyle: { fontSize: 12, fontWeight: "400" } },
  { id: "caption",     label: "Caption",      shapeProps: { fontSize: 12, fontWeight: "400", text: "Caption",          width: 220, height: 22, stroke: "#888"    }, previewStyle: { fontSize: 10, fontWeight: "400", color: "#888" } },
  { id: "label-caps",  label: "Label CAPS",   shapeProps: { fontSize: 13, fontWeight: "700", text: "LABEL",            width: 180, height: 26, stroke: "#333"    }, previewStyle: { fontSize: 10, fontWeight: "700", letterSpacing: "0.1em" } },
  { id: "italic",      label: "Italic",       shapeProps: { fontSize: 20, fontWeight: "400", fontStyle: "italic",      text: "Italic text",  width: 260, height: 34, stroke: "#555" }, previewStyle: { fontSize: 12, fontStyle: "italic" } },
  { id: "underline",   label: "Underlined",   shapeProps: { fontSize: 18, fontWeight: "500", textDecoration: "underline", text: "Underlined",  width: 260, height: 32, stroke: "#333" }, previewStyle: { fontSize: 12, textDecoration: "underline" } },
  { id: "mono",        label: "Monospace",    shapeProps: { fontSize: 15, fontFamily: "monospace", fontWeight: "400", text: "code_text()",  width: 240, height: 30, fill: "#F5F5F0", stroke: "#333" }, previewStyle: { fontSize: 11, fontFamily: "monospace", background: "#f5f5f5", padding: "1px 5px", borderRadius: 3 } },
  { id: "quote",       label: "Quote",        shapeProps: { fontSize: 20, fontWeight: "300", fontStyle: "italic", text: '"A great quote"', width: 340, height: 40, stroke: "#555" }, previewStyle: { fontSize: 12, fontStyle: "italic", fontWeight: "300", color: "#666" } },
  { id: "bold-serif",  label: "Bold Serif",   shapeProps: { fontSize: 28, fontWeight: "700", fontFamily: "Georgia, serif", text: "Bold Serif", width: 300, height: 44, stroke: "#0D1117" }, previewStyle: { fontSize: 14, fontFamily: "Georgia, serif", fontWeight: "700" } },
];

// ─────────────────────────────────────────────────────────────────────────────
// Biology assets
// ─────────────────────────────────────────────────────────────────────────────
type BioItem = { id: string; label: string; type: string; props: Record<string, unknown>; preview: React.ReactNode };
type BioCategory = { id: string; label: string; emoji: string; items: BioItem[] };

const BIO_CATEGORIES: BioCategory[] = [
  { id: "cells", label: "Cells", emoji: "🔬", items: [
    { id: "animal-cell",  label: "Animal Cell",  type: "ellipse", props: { fill: "#E8F5E9", stroke: "#4CAF50", strokeWidth: 3, width: 180, height: 140, opacity: 1 }, preview: <div style={{ width: 38, height: 30, borderRadius: "50%", border: "2px solid #4CAF50", background: "#E8F5E9" }} /> },
    { id: "plant-cell",   label: "Plant Cell",   type: "rect",    props: { fill: "#E8F5E9", stroke: "#2E7D32", strokeWidth: 4, width: 180, height: 160, opacity: 1 }, preview: <div style={{ width: 38, height: 30, border: "3px solid #2E7D32", background: "#E8F5E9", borderRadius: 2 }} /> },
    { id: "red-blood",    label: "Red Blood",    type: "ellipse", props: { fill: "#FFCDD2", stroke: "#E53935", strokeWidth: 2, width: 120, height: 80,  opacity: 1 }, preview: <div style={{ width: 38, height: 24, borderRadius: "50%", border: "2px solid #E53935", background: "#FFCDD2" }} /> },
    { id: "nucleus",      label: "Nucleus",      type: "ellipse", props: { fill: "#E8EAF6", stroke: "#3F51B5", strokeWidth: 2, width: 80,  height: 70,  opacity: 1 }, preview: <div style={{ width: 28, height: 24, borderRadius: "50%", border: "2px solid #3F51B5", background: "#E8EAF6" }} /> },
    { id: "mitochondria", label: "Mitochondria", type: "ellipse", props: { fill: "#FFF8E1", stroke: "#F57F17", strokeWidth: 2, width: 120, height: 65,  opacity: 1 }, preview: <div style={{ width: 36, height: 20, borderRadius: "50%", border: "2px solid #F57F17", background: "#FFF8E1" }} /> },
    { id: "vacuole",      label: "Vacuole",      type: "ellipse", props: { fill: "#E3F2FD", stroke: "#1565C0", strokeWidth: 2, width: 100, height: 90,  opacity: 1 }, preview: <div style={{ width: 30, height: 28, borderRadius: "50%", border: "2px solid #1565C0", background: "#E3F2FD" }} /> },
  ]},
  { id: "dna", label: "DNA & Genetics", emoji: "🧬", items: [
    { id: "dna-double",  label: "DNA Strand",  type: "rect",    props: { fill: "#F3E5F5", stroke: "#7B1FA2", strokeWidth: 2, width: 60,  height: 180, opacity: 1 }, preview: <div style={{ width: 18, height: 40, border: "2px solid #7B1FA2", background: "#F3E5F5", borderRadius: 2 }} /> },
    { id: "chromosome",  label: "Chromosome",  type: "ellipse", props: { fill: "#FCE4EC", stroke: "#C2185B", strokeWidth: 2, width: 50,  height: 150, opacity: 1 }, preview: <div style={{ width: 16, height: 40, borderRadius: "50%", border: "2px solid #C2185B", background: "#FCE4EC" }} /> },
    { id: "mrna",        label: "mRNA",        type: "arrow",   props: { fill: "#E0F2F1", stroke: "#00796B", strokeWidth: 3, width: 200, height: 10,  opacity: 1 }, preview: <div style={{ height: 3, width: 36, background: "#00796B", borderRadius: 1 }} /> },
  ]},
  { id: "organelles", label: "Organelles", emoji: "⚗️", items: [
    { id: "chloroplast", label: "Chloroplast", type: "ellipse", props: { fill: "#DCEDC8", stroke: "#558B2F", strokeWidth: 2, width: 130, height: 80,  opacity: 1 }, preview: <div style={{ width: 34, height: 22, borderRadius: "50%", border: "2px solid #558B2F", background: "#DCEDC8" }} /> },
    { id: "er-rough",    label: "Rough ER",    type: "rect",    props: { fill: "#E8EAF6", stroke: "#5C6BC0", strokeWidth: 2, width: 160, height: 50,  opacity: 1 }, preview: <div style={{ width: 38, height: 14, border: "2px solid #5C6BC0", background: "#E8EAF6", borderRadius: 2 }} /> },
    { id: "golgi",       label: "Golgi",       type: "ellipse", props: { fill: "#FFF3E0", stroke: "#E65100", strokeWidth: 2, width: 150, height: 50,  opacity: 0.9 }, preview: <div style={{ width: 38, height: 14, borderRadius: "50%", border: "2px solid #E65100", background: "#FFF3E0" }} /> },
    { id: "ribosome",    label: "Ribosome",    type: "ellipse", props: { fill: "#EFEBE9", stroke: "#4E342E", strokeWidth: 2, width: 40,  height: 40,  opacity: 1 }, preview: <div style={{ width: 16, height: 16, borderRadius: "50%", border: "2px solid #4E342E", background: "#EFEBE9" }} /> },
    { id: "lysosome",    label: "Lysosome",    type: "ellipse", props: { fill: "#FCE4EC", stroke: "#AD1457", strokeWidth: 2, width: 60,  height: 60,  opacity: 1 }, preview: <div style={{ width: 20, height: 20, borderRadius: "50%", border: "2px solid #AD1457", background: "#FCE4EC" }} /> },
  ]},
  { id: "micro", label: "Microbiology", emoji: "🦠", items: [
    { id: "bacterium",   label: "Bacterium",   type: "ellipse", props: { fill: "#E8F5E9", stroke: "#1B5E20", strokeWidth: 2, width: 90,  height: 60, opacity: 1 }, preview: <div style={{ width: 28, height: 18, borderRadius: "50%", border: "2px solid #1B5E20", background: "#E8F5E9" }} /> },
    { id: "virus",       label: "Virus",       type: "ellipse", props: { fill: "#FFF3E0", stroke: "#BF360C", strokeWidth: 2, width: 80,  height: 80, opacity: 1 }, preview: <div style={{ width: 24, height: 24, borderRadius: "50%", border: "2px solid #BF360C", background: "#FFF3E0" }} /> },
    { id: "enzyme",      label: "Enzyme",      type: "ellipse", props: { fill: "#E1F5FE", stroke: "#0277BD", strokeWidth: 2, width: 70,  height: 50, opacity: 1 }, preview: <div style={{ width: 24, height: 16, borderRadius: "50%", border: "2px solid #0277BD", background: "#E1F5FE" }} /> },
  ]},
];

// ─────────────────────────────────────────────────────────────────────────────
// Category menu definition
// ─────────────────────────────────────────────────────────────────────────────
type ViewId = "menu" | "shapes" | "text" | "uploads" | "elements" | "templates" | "web" | "bioicons";

const MENU_ITEMS: { id: ViewId; label: string; icon: React.ReactNode; description: string }[] = [
  { id: "shapes",     label: "Shapes",     icon: <span style={{fontSize:18}}>⬡</span>,  description: "Circles, polygons, arrows" },
  { id: "bioicons",   label: "Bio Icons",  icon: <span style={{fontSize:18}}>🔬</span>, description: "2,800+ scientific SVG icons" },
  { id: "elements",   label: "Elements",   icon: <Shapes size={18} className="text-purple-500" />, description: "Curated biology assets" },
  { id: "web",        label: "Web Search", icon: <Search size={18} className="text-pink-500" />, description: "Search 100k+ icons" },
  { id: "templates",  label: "Templates",  icon: <Cloud size={18} className="text-blue-500" />, description: "Diagrams & Charts" },
  { id: "text",       label: "Text",       icon: <span style={{fontSize:18,fontWeight:800}}>T</span>, description: "Typography presets" },
  { id: "uploads",    label: "Uploads",    icon: <span style={{fontSize:16}}>↑</span>,   description: "Your images" },
];

const BIO_ASSETS_MAP: Record<string, string[]> = {
  cells: [
    "https://api.iconify.design/healthicons/cell-outline.svg",
    "https://api.iconify.design/healthicons/cell.svg",
    "https://api.iconify.design/healthicons/blood-cell.svg",
    "https://api.iconify.design/medical-icon/i-genetics.svg",
    "https://api.iconify.design/medical-icon/i-laboratory.svg"
  ],
  dna: [
    "https://api.iconify.design/healthicons/dna-outline.svg",
    "https://api.iconify.design/healthicons/dna.svg",
    "https://api.iconify.design/mdi/dna.svg",
    "https://api.iconify.design/carbon/dna.svg"
  ],
  anatomy: [
    "https://api.iconify.design/healthicons/heart-organ-outline.svg",
    "https://api.iconify.design/healthicons/brain-outline.svg",
    "https://api.iconify.design/healthicons/lungs-outline.svg",
    "https://api.iconify.design/healthicons/stomach-outline.svg",
    "https://api.iconify.design/healthicons/kidneys-outline.svg",
    "https://api.iconify.design/healthicons/liver-outline.svg",
    "https://api.iconify.design/healthicons/bone-outline.svg"
  ],
  micro: [
    "https://api.iconify.design/healthicons/virus-outline.svg",
    "https://api.iconify.design/healthicons/bacteria-outline.svg",
    "https://api.iconify.design/healthicons/microscope-outline.svg",
    "https://api.iconify.design/medical-icon/i-infectious-diseases.svg"
  ]
};

BIO_ASSETS_MAP.all = [
  ...BIO_ASSETS_MAP.cells,
  ...BIO_ASSETS_MAP.dna,
  ...BIO_ASSETS_MAP.anatomy,
  ...BIO_ASSETS_MAP.micro
];

// ─────────────────────────────────────────────────────────────────────────────
// Item grid (reusable)
// ─────────────────────────────────────────────────────────────────────────────
function ItemGrid({ items, onAdd }: {
  items: { id: string; label: string; preview: React.ReactNode }[];
  onAdd: (item: any) => void;
}) {
  return (
    <div className="grid grid-cols-2 gap-1.5 p-2">
      {items.map(item => (
        <button key={item.id} onClick={() => onAdd(item)}
          className="cursor-pointer flex flex-col items-center gap-1.5 py-2.5 px-1.5 rounded-xl border transition-all hover:shadow-sm hover:border-[var(--green-400)] hover:bg-[var(--green-50)] active:scale-95"
          style={{ borderColor: "var(--border-subtle)", background: "var(--bg-surface)" }}>
          <div className="flex items-center justify-center h-10">{item.preview}</div>
          <span className="text-[9px] font-medium text-center leading-tight" style={{ color: "var(--text-muted)" }}>{item.label}</span>
        </button>
      ))}
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// BioIcon tile — lazy loads SVG from GitHub raw URL
// ─────────────────────────────────────────────────────────────────────────────
function BioIconTile({ icon, onAdd }: { icon: import("@/lib/bioicons-catalog").BioIconEntry; onAdd: () => void }) {
  return (
    <button onClick={onAdd}
      className="cursor-pointer relative overflow-hidden rounded-xl border transition-all hover:shadow-sm hover:border-[var(--green-400)] active:scale-95 bg-white break-inside-avoid mb-1.5 flex items-center justify-center p-2 min-h-[48px]"
      style={{ borderColor: "var(--border-subtle)" }}
      title={icon.label}>
      <img
        src={icon.url}
        alt={icon.label}
        loading="lazy"
        className="w-full h-auto min-h-[40px] max-h-24 object-contain block"
      />
    </button>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// Main Component
// ─────────────────────────────────────────────────────────────────────────────
export function AssetLibrary() {
  const { addShape, setTool, slideSize, uploadHistory, addToUploadHistory, setUploadHistory, deleteFromUploadHistory } = useStudioStore();
  const [view, setView] = useState<ViewId>("menu");
  const [search, setSearch] = useState("");
  const [uploading, setUploading] = useState(false);
  const [dragOver, setDragOver] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  
  const [cloudTemplates, setCloudTemplates] = useState<any[]>([]);
  const [loadingTemplates, setLoadingTemplates] = useState(false);

  const [elementCategory, setElementCategory] = useState("all");
  const [elementImages, setElementImages] = useState<any[]>([]);
  const [loadingElements, setLoadingElements] = useState(false);

  const [iconifyImages, setIconifyImages] = useState<any[]>([]);
  const [loadingIconify, setLoadingIconify] = useState(false);

  const [bioIconCategory, setBioIconCategory] = useState("all");
  const [bioIconLimit, setBioIconLimit] = useState(50);

  useEffect(() => {
    setBioIconLimit(50);
  }, [bioIconCategory, search]);

  useEffect(() => {
    if (view === "elements") {
      setLoadingElements(true);
      const assets = BIO_ASSETS_MAP[elementCategory] || [];
      const formatted = assets.map(url => {
        const parts = url.split("/");
        const name = parts[parts.length - 1].replace(".svg", "");
        return { id: url, name, url };
      });
      setElementImages(formatted);
      setLoadingElements(false);
    }
  }, [view, elementCategory]);

  // Fetch from Iconify API on search
  useEffect(() => {
    if (view !== "web" || !search) {
      setIconifyImages([]);
      return;
    }
    const fetchIconify = async () => {
      setLoadingIconify(true);
      try {
        const res = await fetch(`https://api.iconify.design/search?query=${encodeURIComponent(search)}&limit=20`);
        const data = await res.json();
        if (data && data.icons) {
          const imgs = data.icons.map((icon: string) => {
            const [prefix, name] = icon.split(":");
            return {
              id: icon,
              name: icon,
              url: `https://api.iconify.design/${prefix}/${name}.svg`
            };
          });
          setIconifyImages(imgs);
        } else {
          setIconifyImages([]);
        }
      } catch(err) {
        console.error(err);
      } finally {
        setLoadingIconify(false);
      }
    };
    const debounce = setTimeout(fetchIconify, 600);
    return () => clearTimeout(debounce);
  }, [view, search]);


  // Fetch templates from Supabase
  useEffect(() => {
    async function fetchTemplates() {
      setLoadingTemplates(true);
        const supabase = createClient();
        const { data, error } = await supabase
          .from("projects")
          .select("id, title, thumbnail_url, shapes")
          .order("created_at", { ascending: false });
        
        if (!error && data) {
          setCloudTemplates(data);
        }
        setLoadingTemplates(false);
    }
    fetchTemplates();
  }, []);

  // Fetch upload history from Supabase bucket
  useEffect(() => {
    async function fetchUploads() {
      const supabase = createClient();
      const { data: { user } } = await supabase.auth.getUser();
      const userId = user?.id || "anonymous";
      const { data, error } = await supabase.storage.from("uploads").list(userId);
      if (!error && data) {
        const files = data.filter((f: any) => f.name !== ".emptyFolderPlaceholder" && f.metadata);
        const history = files.map((f: any) => {
          const { data: publicUrlData } = supabase.storage.from("uploads").getPublicUrl(`${userId}/${f.name}`);
          return {
            id: f.id,
            src: publicUrlData.publicUrl,
            name: f.name
          };
        });
        history.sort((a: any, b: any) => {
          const fileA = files.find((f: any) => f.id === a.id);
          const fileB = files.find((f: any) => f.id === b.id);
          return new Date(fileB?.created_at || 0).getTime() - new Date(fileA?.created_at || 0).getTime();
        });
        setUploadHistory(history);
      }
    }
    fetchUploads();
  }, [setUploadHistory]);

  /** Place any shape at the slide center */
  const placeAt = (type: string, extraProps: Record<string, unknown> = {}) => {
    const w = (extraProps.width as number) || 120;
    const h = (extraProps.height as number) || 80;
    const jx = (Math.random() - 0.5) * 80;
    const jy = (Math.random() - 0.5) * 60;
    const cx = slideSize.width  / 2 + jx - w / 2;
    const cy = slideSize.height / 2 + jy - h / 2;
    
    if (type === "connection") {
      addShape({
        type: "connection", opacity: 1, 
        stroke: (extraProps.stroke as string) || "#1B4332", 
        strokeWidth: (extraProps.strokeWidth as number) || 2,
        x1: cx, y1: cy + h/2, x2: cx + w, y2: cy + h/2,
        x: 0, y: 0, width: 0, height: 0, rotation: 0, fill: "none",
        ...extraProps,
      });
      setTool("select");
      return;
    }

    addShape({
      type: type as any, rotation: 0, opacity: 1,
      fill: "#E8F5E9", stroke: "#4CAF50", strokeWidth: 2,
      x: cx, y: cy, width: w, height: h,
      ...extraProps,
    });
    setTool("select");
  };

  const handleFiles = useCallback(async (files: FileList | null) => {
    if (!files || !files.length) return;
    setUploading(true);
    try {
      for (const file of Array.from(files)) {
        if (!file.type.startsWith("image/")) continue;
        
        try {
          const { url, width, height } = await uploadToSupabase(file);
          let finalW = width;
          let finalH = height;
          const maxW = Math.min(600, slideSize.width * 0.8);
          const maxH = Math.min(600, slideSize.height * 0.8);
          
          if (finalW > maxW) {
            finalH = (maxW / finalW) * finalH;
            finalW = maxW;
          }
          if (finalH > maxH) {
            finalW = (maxH / finalH) * finalW;
            finalH = maxH;
          }

          const jx = (Math.random() - 0.5) * 60;
          const jy = (Math.random() - 0.5) * 40;
          addShape({
            type: "image", src: url, width: finalW, height: finalH, rotation: 0, opacity: 1,
            fill: "transparent", stroke: "transparent", strokeWidth: 0, lockAspect: true,
            originalWidth: width, originalHeight: height,
            x: slideSize.width  / 2 + jx - finalW  / 2,
            y: slideSize.height / 2 + jy - finalH / 2,
          } as any);
          addToUploadHistory({ src: url, name: file.name });
        } catch (e: any) {
          alert(e.message);
        }
      }
      setTool("select");
    } catch(err) {
      console.error(err);
    } finally { 
      setUploading(false); 
    }
  }, [addShape, addToUploadHistory, setTool, slideSize]);

  // ── View: back button header ──────────────────────────────
  const viewLabel = MENU_ITEMS.find(m => m.id === view)?.label ?? "";

  return (
    <aside className="flex flex-col border-b lg:border-b-0 lg:border-r flex-shrink-0 overflow-hidden w-full h-full lg:w-[300px]"
      style={{ background: "var(--bg-surface)", borderColor: "var(--border-subtle)" }}>

      {/* ── Header ───────────────────────────────────────────── */}
      <div className="px-3 pt-3 pb-2 border-b flex-shrink-0" style={{ borderColor: "var(--border-subtle)" }}>
        {view === "menu" ? (
          <p className="text-[9px] font-bold uppercase tracking-widest" style={{ color: "var(--text-muted)" }}>
            Asset Library
          </p>
        ) : (
          <button onClick={() => { setView("menu"); setSearch(""); }}
            className="flex items-center gap-1.5 text-xs font-semibold hover:opacity-70 transition-opacity"
            style={{ color: "var(--text-primary)" }}>
            <ChevronLeft size={14} />
            {viewLabel}
          </button>
        )}

        {/* Search bar — shown in category views */}
        {view !== "menu" && view !== "uploads" && (
          <div className="flex items-center gap-1.5 mt-2 px-2.5 py-1.5 rounded-lg border"
            style={{ background: "var(--bg-sunken)", borderColor: "var(--border-subtle)" }}>
            <Search size={11} style={{ color: "var(--text-muted)" }} />
            <input value={search} onChange={e => setSearch(e.target.value)}
              placeholder={`Search ${viewLabel.toLowerCase()}…`}
              className="flex-1 bg-transparent text-xs outline-none"
              style={{ color: "var(--text-primary)" }} />
          </div>
        )}
      </div>

      {/* ── Content ──────────────────────────────────────────── */}
      <div className="flex-1 overflow-y-auto">

        {/* ── MENU ────────────────────────────────────────────── */}
        {view === "menu" && (
          <div className="p-2 flex flex-col gap-1">
            {MENU_ITEMS.map(item => (
              <button key={item.id} onClick={() => setView(item.id)}
                className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl border transition-all hover:border-[var(--green-400)] hover:bg-[var(--green-50)] active:scale-[0.98] text-left"
                style={{ borderColor: "var(--border-subtle)", background: "var(--bg-surface)" }}>
                <span className="w-8 h-8 flex items-center justify-center rounded-lg flex-shrink-0"
                  style={{ background: "var(--bg-sunken)" }}>
                  {item.icon}
                </span>
                <div className="min-w-0">
                  <p className="text-xs font-semibold" style={{ color: "var(--text-primary)" }}>{item.label}</p>
                  <p className="text-[9px]" style={{ color: "var(--text-muted)" }}>{item.description}</p>
                </div>
              </button>
            ))}
          </div>
        )}
        {/* ── BIO ICONS ────────────────────────────────────────── */}
        {view === "bioicons" && (
          <div className="flex flex-col" style={{ height: "100%" }}>
            <div className="flex gap-1 px-2 pt-2 pb-1 overflow-x-auto" style={{ scrollbarWidth: "none" }}>
              {BIOICON_CATEGORIES.map(cat => (
                <button key={cat.id} onClick={() => setBioIconCategory(cat.id)}
                  className="flex-shrink-0 px-2 py-0.5 rounded-full text-[9px] font-semibold border transition-all"
                  style={{
                    background: bioIconCategory === cat.id ? "var(--green-600)" : "var(--bg-surface)",
                    color: bioIconCategory === cat.id ? "white" : "var(--text-muted)",
                    borderColor: bioIconCategory === cat.id ? "var(--green-600)" : "var(--border-subtle)",
                  }}>
                  {cat.emoji} {cat.label}
                </button>
              ))}
            </div>
            <p className="px-3 py-1 text-[8px]" style={{ color: "var(--text-muted)" }}>
              Icons from <a href="https://bioicons.com" target="_blank" rel="noopener" className="underline">bioicons.com</a> · CC0 Open Source
            </p>
            <div className="flex-1 overflow-y-auto">
              <div className="flex gap-1.5 p-2 items-start">
                {[0, 1, 2].map(colIndex => (
                  <div key={colIndex} className="flex-1 flex flex-col gap-1.5">
                    {BIOICONS_CATALOG
                      .filter(icon =>
                        (bioIconCategory === "all" || icon.category === bioIconCategory) &&
                        (!search || icon.label.toLowerCase().includes(search.toLowerCase()))
                      )
                      .slice(0, bioIconLimit)
                      .filter((_, i) => i % 3 === colIndex)
                      .map(icon => (
                    <BioIconTile key={icon.id} icon={icon}
                      onAdd={() => {
                        const img = new Image();
                        img.onload = () => {
                          const cx = slideSize.width / 2;
                          const cy = slideSize.height / 2;
                          let w = img.naturalWidth;
                          let h = img.naturalHeight;
                          const maxW = 140;
                          const maxH = 140;
                          if (w > maxW || h > maxH) {
                            const scale = Math.min(maxW / w, maxH / h);
                            w *= scale;
                            h *= scale;
                          }
                          // Fallback sizes if SVG lacks natural dimensions
                          if (!w || !h) { w = 120; h = 120; }
                          
                          addShape({
                            type: "image", src: icon.url,
                            x: cx - w/2 + (Math.random() - 0.5) * 60,
                            y: cy - h/2 + (Math.random() - 0.5) * 40,
                            width: w, height: h,
                            originalWidth: img.naturalWidth || w,
                            originalHeight: img.naturalHeight || h,
                            rotation: 0, opacity: 1,
                            fill: "transparent", stroke: "transparent", strokeWidth: 0,
                            lockAspect: true,
                          } as any);
                          setTool("select");
                        };
                        img.src = icon.url;
                      }}
                    />
                  ))}
                  </div>
                ))}
              </div>
              {BIOICONS_CATALOG.filter(icon => 
                  (bioIconCategory === "all" || icon.category === bioIconCategory) &&
                  (!search || icon.label.toLowerCase().includes(search.toLowerCase()))
                ).length > bioIconLimit && (
                <div className="flex justify-center p-4 pt-0">
                  <button onClick={() => setBioIconLimit(l => l + 50)} className="px-4 py-2 bg-gray-100 rounded-full text-xs font-medium text-gray-600 hover:bg-gray-200">
                    Load More
                  </button>
                </div>
              )}
            </div>
          </div>
        )}

        {/* ── SHAPES ──────────────────────────────────────────── */}
        {view === "shapes" && (
          <ItemGrid
            items={PRIM_SHAPES.filter(s => !search || s.label.toLowerCase().includes(search.toLowerCase()))}
            onAdd={item => placeAt(item.type, item.props)}
          />
        )}

        {/* ── TEXT ────────────────────────────────────────────── */}
        {view === "text" && (
          <div className="p-2 flex flex-col gap-1.5">
            {TEXT_PRESETS
              .filter(p => !search || p.label.toLowerCase().includes(search.toLowerCase()))
              .map(preset => (
                <button key={preset.id}
                  onClick={() => placeAt("text", Object.assign(
                    { fill: "transparent", strokeWidth: 0, stroke: "#1C1A17" },
                    preset.shapeProps,
                  ))}
                  className="w-full flex items-center justify-between px-3 py-2.5 rounded-xl border transition-all hover:border-[var(--green-400)] hover:bg-[var(--green-50)] active:scale-[0.98] text-left"
                  style={{ borderColor: "var(--border-subtle)", background: "var(--bg-surface)" }}>
                  <span style={{ ...preset.previewStyle as any, color: preset.previewStyle.color ?? "var(--text-primary)" }}>
                    {preset.label}
                  </span>
                  <span className="text-[9px]" style={{ color: "var(--text-muted)" }}>
                    {preset.shapeProps.fontSize}px
                  </span>
                </button>
              ))}
          </div>
        )}

        {/* ── UPLOADS ─────────────────────────────────────────── */}
        {view === "uploads" && (
          <div className="p-3 flex flex-col gap-3">
            <input ref={fileInputRef} type="file" accept="image/*" multiple className="hidden"
              onChange={e => handleFiles(e.target.files)} />

            <div
              onClick={() => fileInputRef.current?.click()}
              onDragOver={e => { e.preventDefault(); setDragOver(true); }}
              onDragLeave={() => setDragOver(false)}
              onDrop={e => { e.preventDefault(); setDragOver(false); handleFiles(e.dataTransfer.files); }}
              className="flex flex-col items-center justify-center gap-2 py-5 rounded-xl border-2 border-dashed cursor-pointer transition-all"
              style={{
                borderColor: dragOver ? "var(--green-400)" : "var(--border-subtle)",
                background: dragOver ? "var(--green-50)" : "var(--bg-sunken)",
              }}>
              {uploading ? (
                <div className="flex flex-col items-center gap-1">
                  <div className="w-5 h-5 border-2 rounded-full animate-spin"
                    style={{ borderColor: "var(--green-400)", borderTopColor: "transparent" }} />
                  <span className="text-[10px]" style={{ color: "var(--text-muted)" }}>Uploading…</span>
                </div>
              ) : (
                <>
                  <Upload size={20} style={{ color: "var(--text-muted)" }} />
                  <p className="text-xs font-semibold text-center" style={{ color: "var(--text-secondary)" }}>Drop image here</p>
                  <p className="text-[9px] text-center" style={{ color: "var(--text-muted)" }}>or click to browse</p>
                </>
              )}
            </div>

            <p className="text-[9px] text-center" style={{ color: "var(--text-muted)" }}>
              Auto-compressed · JPG, PNG, WebP
            </p>

            {/* Recent uploads gallery */}
            {uploadHistory.length > 0 && (
              <div>
                <p className="text-[9px] font-bold uppercase tracking-widest mb-1.5" style={{ color: "var(--text-muted)" }}>Recent</p>
                <div className="columns-2 gap-1.5 space-y-1.5">
                  {uploadHistory.map(img => (
                    <div key={img.id} className="relative group overflow-hidden rounded-lg border border-[var(--border-subtle)] transition-all hover:border-[var(--green-400)] hover:scale-105" style={{ breakInside: "avoid" }}>
                      <button
                        onClick={() => {
                          const imgObj = new Image();
                          imgObj.onload = () => {
                            let w = imgObj.naturalWidth || 300;
                            let h = imgObj.naturalHeight || 200;
                            const maxW = 300;
                            const maxH = 300;
                            if (w > maxW || h > maxH) {
                              const scale = Math.min(maxW / w, maxH / h);
                              w *= scale;
                              h *= scale;
                            }
                            placeAt("image", { src: img.src, width: w, height: h, fill: "transparent", stroke: "transparent", strokeWidth: 0, lockAspect: true, originalWidth: imgObj.naturalWidth || w, originalHeight: imgObj.naturalHeight || h });
                          };
                          imgObj.src = img.src;
                        }}
                        className="w-full cursor-pointer block"
                      >
                        <img src={img.src} alt={img.name} loading="lazy" className="w-full h-auto" />
                      </button>
                      <button
                        onClick={async (e) => {
                          e.stopPropagation();
                          if (window.confirm("Are you sure you want to delete this image?")) {
                            const supabase = createClient();
                            const { data: { user } } = await supabase.auth.getUser();
                            const userId = user?.id || "anonymous";
                            const { error } = await supabase.storage.from("uploads").remove([`${userId}/${img.name}`]);
                            if (!error) {
                              deleteFromUploadHistory(img.id);
                            } else {
                              alert("Failed to delete image: " + error.message);
                            }
                          }
                        }}
                        className="absolute top-1.5 right-1.5 p-1.5 bg-white/90 hover:bg-red-500 hover:text-white text-red-500 rounded-lg opacity-100 md:opacity-0 md:group-hover:opacity-100 transition-opacity backdrop-blur-sm shadow-sm"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {/* ── ELEMENTS CATEGORIES ──────────────────────────────────── */}
        {view === "elements" && (
          <div className="flex flex-col h-full flex-1 overflow-hidden">
            {/* Horizontal scrolling pills */}
            <div className="flex items-center gap-2 px-3 py-2 overflow-x-auto no-scrollbar border-b flex-shrink-0" style={{ borderColor: "var(--border-subtle)" }}>
              {["all", "cells", "dna", "anatomy", "micro"].map(cat => (
                <button 
                  key={cat}
                  onClick={() => setElementCategory(cat)}
                  className={`cursor-pointer px-3 py-1 rounded-full text-[10px] font-bold tracking-wider uppercase whitespace-nowrap transition-all border ${
                    elementCategory === cat ? 'bg-purple-100 text-purple-700 border-purple-200' : 'bg-gray-50 text-gray-500 border-transparent hover:bg-gray-100'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>

            {/* Elements Grid */}
            <div className="flex-1 overflow-y-auto">
                <div className="grid grid-cols-2 gap-1.5 p-2">
                  {/* LOCAL SUPABASE IMAGES */}
                  {loadingElements ? (
                    <p className="text-xs text-center col-span-2 py-4 text-gray-400">Loading...</p>
                  ) : elementImages.length === 0 ? (
                    <p className="text-xs text-center col-span-2 py-4 text-gray-400">No {elementCategory} found.</p>
                  ) : (
                    elementImages.map(img => (
                      <button key={img.id}
                        onClick={() => {
                          placeAt("image", { src: img.url, width: 120, height: 120, fill: "transparent", stroke: "transparent", strokeWidth: 0, lockAspect: true });
                        }}
                        className="cursor-pointer flex flex-col items-center justify-center p-4 rounded-xl border transition-all hover:shadow-sm hover:border-[var(--green-400)] hover:bg-[var(--green-50)] active:scale-95"
                        style={{ borderColor: "var(--border-subtle)", background: "var(--bg-surface)" }}>
                        <img src={img.url} alt={img.name} className="w-12 h-12 object-contain" />
                      </button>
                    ))
                  )}
                </div>
            </div>
          </div>
        )}

        {/* ── WEB ICONS ────────────────────────────────────── */}
        {view === "web" && (
          <div className="flex-1 overflow-y-auto">
            <div className="grid grid-cols-2 gap-1.5 p-2">
              {loadingIconify ? (
                <p className="text-xs text-center col-span-2 py-4 text-gray-400">Searching web...</p>
              ) : iconifyImages.length === 0 ? (
                <p className="text-xs text-center col-span-2 py-4 text-gray-400">No web results found.</p>
              ) : (
                iconifyImages.map(img => (
                  <button key={img.id}
                    onClick={() => {
                      placeAt("image", { src: img.url, width: 120, height: 120, fill: "transparent", stroke: "transparent", strokeWidth: 0, lockAspect: true });
                    }}
                    className="cursor-pointer flex flex-col items-center justify-center p-4 rounded-xl border transition-all hover:shadow-sm hover:border-[var(--green-400)] hover:bg-[var(--green-50)] active:scale-95"
                    style={{ borderColor: "var(--border-subtle)", background: "var(--bg-surface)" }}>
                    <img src={img.url} alt={img.name} className="w-12 h-12 object-contain" />
                  </button>
                ))
              )}
            </div>
          </div>
        )}



        {/* ── CLOUD TEMPLATES ──────────────────────────────────── */}
        {view === "templates" && (
          <div className="p-2 flex flex-col gap-2">
            {loadingTemplates ? (
              <p className="text-xs text-center p-4 text-gray-400">Loading templates...</p>
            ) : cloudTemplates.length === 0 ? (
              <p className="text-xs text-center p-4 text-gray-400">No templates found in Supabase.</p>
            ) : (
              cloudTemplates.map(tpl => (
                <button 
                  key={tpl.id}
                  onClick={() => {
                    if (tpl.shapes && Array.isArray(tpl.shapes)) {
                      tpl.shapes.forEach((s: any) => {
                        const { id, ...rest } = s;
                        addShape(rest);
                      });
                      setTool("select");
                    }
                  }}
                  className="w-full flex flex-col gap-1.5 p-2 rounded-xl border transition-all hover:border-blue-400 hover:bg-blue-50 group active:scale-[0.98]"
                  style={{ borderColor: "var(--border-subtle)", background: "var(--bg-surface)" }}
                >
                  <div className="w-full aspect-video rounded-lg bg-gray-100 flex items-center justify-center overflow-hidden border" style={{ borderColor: "var(--border-subtle)" }}>
                    {tpl.thumbnail_url ? (
                      <img src={tpl.thumbnail_url} alt={tpl.title} className="w-full h-full object-cover" />
                    ) : (
                      <Cloud className="text-gray-300" size={24} />
                    )}
                  </div>
                  <span className="text-[10px] font-bold text-center group-hover:text-blue-700" style={{ color: "var(--text-primary)" }}>{tpl.title}</span>
                </button>
              ))
            )}
          </div>
        )}

      </div>
    </aside>
  );
}
