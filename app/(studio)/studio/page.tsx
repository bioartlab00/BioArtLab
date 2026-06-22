"use client";

import { StudioToolbar } from "@/components/studio/StudioToolbar";
import { AssetLibrary } from "@/components/studio/AssetLibrary";
import { PropertiesPanel } from "@/components/studio/PropertiesPanel";
import { StudioCanvas } from "@/components/studio/StudioCanvas";
import { FloatingCanvas } from "@/components/studio/FloatingCanvas";
import { useStudioStore } from "@/store/studio";

export default function StudioPage() {
  const isFloating = useStudioStore((s) => s.isFloating);
  const setIsFloating = useStudioStore((s) => s.setIsFloating);

  return (
    <div className="flex flex-col h-full w-full overflow-hidden">
      <StudioToolbar />
      <div className="flex flex-1 overflow-hidden">
        <AssetLibrary />
        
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
        
        <PropertiesPanel />
      </div>

      {isFloating && (
        <FloatingCanvas>
          <StudioCanvas />
        </FloatingCanvas>
      )}
    </div>
  );
}
