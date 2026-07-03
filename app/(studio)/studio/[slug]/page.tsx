"use client";

import { useEffect, use, useRef, useState } from "react";
import { StudioToolbar } from "@/components/studio/StudioToolbar";
import { AssetLibrary } from "@/components/studio/AssetLibrary";
import { useFolderStore } from "@/store/folders";
import { PropertiesPanel } from "@/components/studio/PropertiesPanel";
import { StudioCanvas } from "@/components/studio/StudioCanvas";
import { FloatingCanvas } from "@/components/studio/FloatingCanvas";
import { CropModal } from "@/components/studio/CropModal";
import { ExportModal } from "@/components/studio/ExportModal";
import { useStudioStore } from "@/store/studio";
import { Plus, SlidersHorizontal, X } from "lucide-react";

export default function StudioPage({ params }: { params: Promise<{ slug: string }> }) {
  const resolvedParams = use(params);
  const slug = resolvedParams.slug;
  const [mobilePanel, setMobilePanel] = useState<"assets" | "properties" | null>(null);
  const isFloating = useStudioStore((s) => s.isFloating);
  const setIsFloating = useStudioStore((s) => s.setIsFloating);
  const clearCanvas = useStudioStore((s) => s.clearCanvas);
  const projects = useFolderStore((s) => s.projects);

  const initialLoadRef = useRef(false);

  // 1. Sync project title separately so it can react to project renaming without re-fetching shapes
  useEffect(() => {
    const proj = projects.find((p) => p.id === slug);
    if (proj) {
      useStudioStore.getState().setProjectName(proj.title);
    }
  }, [slug, projects]);

  // 2. Fetch project shapes from DB exactly ONCE per project load
  useEffect(() => {
    if (slug === "new") {
      clearCanvas();
      useStudioStore.getState().setIsLoadingProject(false);
      initialLoadRef.current = true;
      return;
    }

    if (initialLoadRef.current) return;

    const loadProjectShapes = async () => {
      // Fetch project shapes and settings from DB so canvas works across devices
      const { createClient } = await import('@/utils/supabase/client');
      const supabase = createClient();
      const { data, error } = await supabase
        .from('projects')
        .select('shapes, canvas_background, slide_width, slide_height')
        .eq('id', slug)
        .single();
      
      if (data) {
        if (data.canvas_background) {
          useStudioStore.getState().setCanvasBackground(data.canvas_background);
        }
        if (data.shapes && Array.isArray(data.shapes)) {
          useStudioStore.setState({ shapes: data.shapes });
        }
        if (data.slide_width && data.slide_height) {
          useStudioStore.getState().setSlideSize({
            width: data.slide_width,
            height: data.slide_height,
            label: useStudioStore.getState().slideSize.label
          });
        }
      }
      useStudioStore.getState().setIsLoadingProject(false);
      initialLoadRef.current = true;
    };

    loadProjectShapes();
  }, [slug, clearCanvas]);

  return (
    <div className="flex flex-col h-full w-full overflow-hidden">
      <StudioToolbar />
      <div className="flex flex-col lg:flex-row flex-1 overflow-hidden relative">
        {/* Desktop Sidebar */}
        <div className="hidden lg:flex flex-shrink-0">
          <AssetLibrary />
        </div>
        
        {isFloating ? (
          <div className="flex-1 flex flex-col items-center justify-center p-8 text-center" style={{ background: "var(--bg-base)" }}>
            <div className="w-16 h-16 rounded-2xl flex items-center justify-center mb-4" style={{ background: "var(--bg-sunken)" }}>
              <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ color: "var(--text-secondary)" }}><rect x="2" y="4" width="20" height="16" rx="2"/><path d="M10 4v4"/><path d="M2 8h20"/><path d="M6 4v4"/></svg>
            </div>
            <h2 className="text-xl font-bold mb-2" style={{ color: "var(--text-primary)" }}>Canvas is Floating</h2>
            <p className="text-sm mb-6 max-w-sm" style={{ color: "var(--text-secondary)" }}>
              Your canvas is currently running in a separate always-on-top window. You can drag and drop images directly into it from anywhere!
            </p>
            <button 
              onClick={() => setIsFloating(false)}
              className="px-5 py-2.5 rounded-xl font-bold text-white transition-all hover:opacity-90"
              style={{ background: "var(--green-600)" }}
            >
              Bring Canvas Back
            </button>
          </div>
        ) : (
          <StudioCanvas />
        )}
        
        {/* Desktop Properties */}
        <div className="hidden lg:flex flex-shrink-0 z-10">
          <PropertiesPanel />
        </div>

        {/* Mobile Overlays */}
        {mobilePanel === "assets" && (
          <div className="absolute inset-0 z-40 bg-white lg:hidden flex flex-col">
            <div className="flex justify-between items-center p-3 border-b shadow-sm">
              <h3 className="font-bold">Asset Library</h3>
              <button onClick={() => setMobilePanel(null)} className="p-2 rounded-full hover:bg-gray-100">
                <X size={20} />
              </button>
            </div>
            <div className="flex-1 overflow-hidden relative">
              <AssetLibrary />
            </div>
          </div>
        )}

        {mobilePanel === "properties" && (
          <div className="absolute inset-x-0 bottom-0 top-[20%] z-40 bg-white lg:hidden flex flex-col rounded-t-2xl shadow-[0_-10px_40px_rgba(0,0,0,0.1)] border-t border-gray-200">
            <div className="flex justify-between items-center p-3 border-b">
              <h3 className="font-bold ml-2">Properties</h3>
              <button onClick={() => setMobilePanel(null)} className="p-2 rounded-full hover:bg-gray-100">
                <X size={20} />
              </button>
            </div>
            <div className="flex-1 overflow-hidden relative">
              <PropertiesPanel />
            </div>
          </div>
        )}

        {/* Mobile Bottom Action Bar */}
        <div className="lg:hidden absolute bottom-6 left-1/2 -translate-x-1/2 flex items-center gap-2 bg-white rounded-full shadow-[0_4px_20px_rgba(0,0,0,0.15)] border border-gray-200 px-4 py-2 z-30">
          <button 
            className="flex items-center justify-center p-2 rounded-full transition-colors active:bg-gray-100 text-gray-700" 
            onClick={() => setMobilePanel("assets")}
          >
            <Plus size={24} />
          </button>
          <div className="w-px h-6 bg-gray-200" />
          <button 
            className="flex items-center justify-center p-2 rounded-full transition-colors active:bg-gray-100 text-gray-700" 
            onClick={() => setMobilePanel("properties")}
          >
            <SlidersHorizontal size={24} />
          </button>
        </div>
      </div>

      {isFloating && (
        <FloatingCanvas>
          <StudioCanvas />
        </FloatingCanvas>
      )}

      <CropModal />
      <ExportModal />
    </div>
  );
}
