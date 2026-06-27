// =============================================================
// BioArtLab — Shared TypeScript Types
// =============================================================

// --- Biology Domain / Category ---
export type BioCategory =
  | "botany"
  | "genetics"
  | "cell-biology"
  | "microbiology"
  | "ecology"
  | "zoology"
  | "biochemistry"
  | "physiology"
  | "anatomy"
  | "evolutionary-biology"
  | "bioinformatics"
  | "immunology";

export interface CategoryMeta {
  slug: BioCategory;
  label: string;
  emoji: string;
  description: string;
  color: string; // Tailwind bg class
}

// --- Notes ---
export interface NoteMeta {
  slug: string;
  title: string;
  category: BioCategory;
  excerpt: string;
  coverImage?: string;
  readingTimeMin: number;
  publishedAt: string; // ISO date string
  tags: string[];
  featured?: boolean;
}

export type JobLevel = "Entry" | "Mid-Level" | "Senior" | "Principal" | "Academic";

export interface JobListing {
  id: string;
  title: string;
  organization: string;
  location: string;
  type: "Full-time" | "Part-time" | "Contract" | "Internship" | "Fellowship";
  level: JobLevel;
  category: BioCategory;
  salary: string;
  tags: string[];
  apply_url: string;
  status: "active" | "draft" | "closed";
  featured?: boolean;
  description?: string;
  created_at: string;
}

// --- Canvas State ---
export type CanvasItemType =
  | "image"
  | "shape"
  | "text"
  | "arrow"
  | "icon";

export interface CanvasItem {
  id: string;
  type: CanvasItemType;
  x: number;
  y: number;
  width: number;
  height: number;
  rotation: number;
  zIndex: number;
  opacity: number;
  // Type-specific data
  src?: string;        // For image
  text?: string;       // For text
  fill?: string;       // For shape/text
  stroke?: string;     // For shape/arrow
  strokeWidth?: number;
  iconKey?: string;    // For biology icon library
  shapeType?: "rect" | "ellipse" | "triangle";
}

export interface CanvasState {
  id: string;
  name: string;
  items: CanvasItem[];
  createdAt: string;
  updatedAt: string;
}

// --- Auth / User ---
export interface UserProfile {
  id: string;
  email: string;
  fullName?: string;
  avatarUrl?: string;
  role: "user" | "admin";
  createdAt: string;
}
