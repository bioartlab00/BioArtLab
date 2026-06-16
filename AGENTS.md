<!-- BEGIN:nextjs-agent-rules -->
# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` before writing any code. Heed deprecation notices.
<!-- END:nextjs-agent-rules -->

---

# BioArtLab: Week-1 Frontend Execution Order

**The Rule:** We work page by page, feature by feature. NOTHING moves to backend/Supabase until every page below is complete and polished. We use Zustand for all state.

**Legend:** ✅ Done | 🔨 In Progress | ⬜ Not Started

---

## Sprint 1: Dashboard & Organization (Days 1–2)
Complete the workspace so users can organize everything before we build what they organize.

### ✅ 1A — Folder Zustand Store
**File:** `store/folders.ts`
- State: `folders[]`, `projects[]` with `folderId`
- Actions: `addFolder`, `deleteFolder`, `renameFolder`, `moveProjectToFolder`
- Seed with 3 mock folders + 6 mock projects

### ✅ 1B — Create Folder Modal
**File:** `components/dashboard/CreateFolderModal.tsx`
- Glassmorphic popup with animated entry
- Input for folder name → auto-generates a URL slug
- Triggered by the `+` icon in Sidebar AND Mobile Nav
- On submit → updates `useFolderStore` and closes modal

### ✅ 1C — Connect Sidebar & Mobile Nav to Store
**Files:** `DashboardSidebar.tsx`, `DashboardMobileNav.tsx`
- Replace hardcoded mock folders with `useFolderStore().folders`
- "+" icon opens `CreateFolderModal`

### ✅ 1D — Folder Detail Page
**Route:** `app/(dashboard)/dashboard/folders/[slug]/page.tsx`
- Reads slug from URL, finds folder from store
- Shows folder name in header with edit/delete options
- Renders the same project grid (filtered by this folder's projects)
- "Add Project" button → opens new project in Studio with this folder pre-selected

### ✅ 1E — "Move to Folder" on Project Cards
**File:** `components/dashboard/DashboardClient.tsx`
- Add "Move to Folder" to the 3-dot project card dropdown
- Shows a sub-menu/flyout with all available folders
- On click → calls `moveProjectToFolder` in Zustand store

---

## Sprint 2: Figure Builder Studio (Days 2–4)
The heart of the product. This is the most complex piece — must be done right.

### ✅ 2A — Studio Shell Layout
**Route:** `app/(studio)/studio/page.tsx` (currently empty dir)
- Full-screen layout with NO global navbar or sidebar
- Three-column layout: Left Asset Panel | Canvas | Right Properties Panel
- Top toolbar bar with tool buttons
- `"use client"` page with studio-specific layout

### ✅ 2B — Studio Zustand Store
**File:** `store/studio.ts`
- `shapes[]`, `selectedShapeId`, `tool` (select/pan/draw)
- `history[]` for undo/redo stack
- `stageConfig` (zoom, pan offset)

### ✅ 2C — Top Toolbar
**File:** `components/studio/StudioToolbar.tsx`
- Tool selection: Select, Pan, Draw
- Zoom in/out controls + current zoom %
- Undo / Redo buttons (reads from history stack)
- Export button (PNG / SVG) — client-side
- Save button (saves to Zustand projects store, goes into selected folder)

### ✅ 2D — Left Asset Library Panel
**File:** `components/studio/AssetLibrary.tsx`
- Categories: Cells, DNA, Organelles, Text
- Clicking an asset adds it to the canvas

### ✅ 2E — Konva.js Canvas
**File:** `components/studio/StudioCanvas.tsx`
- Integrate `react-konva`
- Render shapes from `studio` store onto Stage/Layer
- Drag to move, corner handles to resize, rotation handle
- Click to select (sets `selectedShapeId` in store)
- Support: Ellipse (cell), Rectangle, Text, Image (SVG shape), Arrow

### ✅ 2F — Right Properties Panel
**File:** `components/studio/PropertiesPanel.tsx`
- Shows when a shape is selected
- Controls: Fill Color, Stroke Color, Stroke Width, Opacity
- Order: Bring Forward, Send Back, Bring to Front, Send to Back
- Delete shape button

---

## Sprint 3: Scientific Note Editor (Days 4–5)
A Notion-style editor for research notes. Connects back to the Studio.

### ⬜ 3A — Notes Home Polish
**Route:** `app/(learn)/notes/page.tsx` (exists, needs polish)
- Hero section: "Your Research Notes"
- Category grid: Cell Biology, Genetics, Botany etc.
- "Recent Notes" list with thumbnails
- "Create New Note" CTA → goes to `/notes/create`

### ⬜ 3B — Create/Edit Note Route
**Route:** `app/(learn)/notes/create/page.tsx` ← NEW
- Full-page rich text editor
- Use **BlockNote** or **TipTap** with scientific formatting:
  - Headings (H1–H3), Lists, Quotes
  - Subscript / Superscript (H₂O, CO²)
  - Bold, Italic, Highlight
- Auto-save to Zustand notes store
- Note title + category picker at top

### ⬜ 3C — Canvas Embed Block in Notes
**File:** `components/notes/DiagramBlock.tsx`
- A special block type inside the note editor
- Shows a picker of saved studio diagrams
- Embeds the diagram as an image in the note

### ⬜ 3D — Note Detail View Polish
**Route:** `app/(learn)/notes/[category]/[slug]/page.tsx` (exists, needs polish)
- Clean reading view with serif font
- Shows embedded diagrams inline
- "Edit" button → goes back to `/notes/create?id=...`

---

## Sprint 4: Jobs Page (Day 5)
Currently an empty route. Quick build.

### ⬜ 4A — Jobs Feed
**Route:** `app/(learn)/jobs/page.tsx` (empty dir, needs page)
- Hero: "BioScience Careers"
- Filter bar: Job Type, Location, Level
- Job cards: Title, Company, Location, Salary, Tags
- Fully mocked data, ready for API later

---

## Sprint 5: Gamification & Settings (Days 5–6)
The sticky layer that keeps users coming back.

### ⬜ 5A — Activity Feed Page
**Route:** `app/(dashboard)/dashboard/activity/page.tsx` ← NEW
- Full chronological timeline of all workspace activity
- Filter by type: Created, Edited, Bookmarked, Exported

### ⬜ 5B — Learning Streaks Widget
**File:** `components/dashboard/StreakWidget.tsx`
- "Daily Streak" counter with fire emoji animation
- 7-day heatmap calendar showing active days
- Plugged into DashboardClient home view

### ⬜ 5C — Profile & Settings Page
**Route:** `app/(dashboard)/dashboard/settings/page.tsx` ← NEW
- Account info: Name, Email, Avatar (editable UI)
- Preferences: Dark mode toggle, notification settings
- Danger Zone: Delete account (UI only, no backend)

---

## Sprint 6: Final Polish (Day 7)
No new pages. Just making everything feel premium.

### ⬜ 6A — Responsive Audit
- Test every page at 375px (mobile), 768px (tablet), 1440px (desktop)
- Fix any broken layouts or overflowing elements

### ⬜ 6B — Animation Pass
- Add Framer Motion `staggerChildren` to all grids and lists
- Add page transition `AnimatePresence` between routes
- Micro-animations on all buttons and interactive elements

### ⬜ 6C — Empty States
- Every list/grid needs a beautiful empty state illustration + CTA
- Dashboard no projects → "Create your first project" 
- Folder empty → "No projects here yet, drag some in"
- Notes empty → "Write your first research note"

---

## NOT in this sprint (Phase 2 — Backend)
- Supabase tables (`projects`, `folders`, `notes`, `users`)
- Real-time saving / cloud sync
- Auth-gated API routes
- Image/file uploads to Supabase Storage
