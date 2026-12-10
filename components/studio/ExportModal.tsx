"use client";

import { useState, useEffect } from "react";
import { X, Image as ImageIcon, FileText, Presentation } from "lucide-react";
import { createClient } from "@/utils/supabase/client";
import { LoginPromptModal } from "@/components/auth/LoginPromptModal";

export function ExportModal() {
  const [isOpen, setIsOpen] = useState(false);
  const [includeBg, setIncludeBg] = useState(true);
  const [showLoginPrompt, setShowLoginPrompt] = useState(false);

  useEffect(() => {
    const handleOpen = () => setIsOpen(true);
    window.addEventListener("studio:open-export", handleOpen);
    return () => window.removeEventListener("studio:open-export", handleOpen);
  }, []);

  const handleExport = async (format: "png" | "pdf" | "pptx") => {
    const supabase = createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) {
      setIsOpen(false);
      setShowLoginPrompt(true);
      return;
    }

    window.dispatchEvent(new CustomEvent(`studio:export-${format}`, { 
      detail: { includeBackground: includeBg } 
    }));
    setIsOpen(false);
  };

  return (
    <>
      <LoginPromptModal
        isOpen={showLoginPrompt}
        onClose={() => setShowLoginPrompt(false)}
        title="Sign in to download your diagram"
        description="Building diagrams on the BioArtLab Canvas is free to try. Log in or create a free account to export high-resolution PNG, PDF, and PowerPoint files."
      />
      {isOpen && (
    <div className="fixed inset-0 z-[9999] bg-black/60 flex items-center justify-center p-8 backdrop-blur-sm">
      <div className="bg-white rounded-2xl shadow-2xl flex flex-col w-full max-w-md overflow-hidden animate-in fade-in zoom-in duration-200">
        
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100">
          <h3 className="font-semibold text-gray-800 text-lg">Export Options</h3>
          <button 
            onClick={() => setIsOpen(false)} 
            className="p-1.5 rounded-lg hover:bg-gray-100 text-gray-500 transition-colors"
          >
            <X size={20} />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 space-y-6">
          <div className="space-y-3">
            <label className="flex items-center gap-3 p-3 rounded-xl border cursor-pointer hover:bg-gray-50 transition-colors">
              <input 
                type="checkbox" 
                checked={includeBg} 
                onChange={(e) => setIncludeBg(e.target.checked)}
                className="w-5 h-5 rounded border-gray-300 text-green-500 focus:ring-green-500"
              />
              <span className="font-medium text-gray-700">Include Background Color</span>
            </label>
            <p className="text-xs text-gray-500 px-1">
              Uncheck this to export with a transparent background (perfect for pasting into slides).
            </p>
          </div>

          <div className="grid grid-cols-3 gap-3">
            <button 
              onClick={() => handleExport("png")}
              className="flex flex-col items-center justify-center gap-2 p-4 rounded-xl border border-gray-200 hover:border-green-400 hover:bg-green-50 transition-all group cursor-pointer"
            >
              <div className="p-3 bg-gray-50 rounded-full group-hover:bg-green-100 transition-colors">
                <ImageIcon className="text-gray-600 group-hover:text-green-600" size={22} />
              </div>
              <span className="font-semibold text-sm text-gray-700 group-hover:text-green-700">PNG Image</span>
            </button>

            <button 
              onClick={() => handleExport("pdf")}
              className="flex flex-col items-center justify-center gap-2 p-4 rounded-xl border border-gray-200 hover:border-red-400 hover:bg-red-50 transition-all group cursor-pointer"
            >
              <div className="p-3 bg-gray-50 rounded-full group-hover:bg-red-100 transition-colors">
                <FileText className="text-gray-600 group-hover:text-red-600" size={22} />
              </div>
              <span className="font-semibold text-sm text-gray-700 group-hover:text-red-700">PDF Doc</span>
            </button>

            <button 
              onClick={() => handleExport("pptx")}
              className="flex flex-col items-center justify-center gap-2 p-4 rounded-xl border border-gray-200 hover:border-orange-400 hover:bg-orange-50 transition-all group cursor-pointer"
            >
              <div className="p-3 bg-gray-50 rounded-full group-hover:bg-orange-100 transition-colors">
                <Presentation className="text-gray-600 group-hover:text-orange-600" size={22} />
              </div>
              <span className="font-semibold text-sm text-gray-700 group-hover:text-orange-700">PPT Slide</span>
            </button>
          </div>
        </div>
      </div>
    </div>
      )}
    </>
  );
}
