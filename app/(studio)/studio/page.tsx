"use client";

import { StudioToolbar } from "@/components/studio/StudioToolbar";
import { AssetLibrary } from "@/components/studio/AssetLibrary";
import { PropertiesPanel } from "@/components/studio/PropertiesPanel";
import { StudioCanvas } from "@/components/studio/StudioCanvas";

export default function StudioPage() {
  return (
    <div className="flex flex-col h-full w-full overflow-hidden">
      <StudioToolbar />
      <div className="flex flex-1 overflow-hidden">
        <AssetLibrary />
        <StudioCanvas />
        <PropertiesPanel />
      </div>
    </div>
  );
}
