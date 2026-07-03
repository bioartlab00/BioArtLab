"use client";

import { useState, useEffect } from "react";
import { X, Image as ImageIcon, FileText, Download } from "lucide-react";

export function ExportModal() {
  const [isOpen, setIsOpen] = useState(false);
  const [includeBg, setIncludeBg] = useState(true);

  useEffect(() => {
    const handleOpen = () => setIsOpen(true);
    window.addEventListener("studio:open-export", handleOpen);
    return () => window.removeEventListener("studio:open-export", handleOpen);
  }, []);

  if (!isOpen) return null;

  const handleExport = (format: "png" | "pdf") => {
    window.dispatchEvent(new CustomEvent(`studio:export-${format}`, { 
      detail: { includeBackground: includeBg } 
    }));
    setIsOpen(false);
  };

  return (
    <div className="fixed inset-0 z-[9999] bg-black/60 flex items-center justify-center p-8 backdrop-blur-sm">
      <div className="bg-white rounded-2xl shadow-2xl flex flex-col w-full max-w-sm overflow-hidden animate-in fade-in zoom-in duration-200">
        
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

          <div className="grid grid-cols-2 gap-3">
            <button 
              onClick={() => handleExport("png")}
              className="flex flex-col items-center justify-center gap-2 p-4 rounded-xl border border-gray-200 hover:border-green-400 hover:bg-green-50 transition-all group"
            >
              <div className="p-3 bg-gray-50 rounded-full group-hover:bg-green-100 transition-colors">
                <ImageIcon className="text-gray-600 group-hover:text-green-600" size={24} />
              </div>
              <span className="font-semibold text-gray-700 group-hover:text-green-700">PNG Image</span>
            </button>

            <button 
              onClick={() => handleExport("pdf")}
              className="flex flex-col items-center justify-center gap-2 p-4 rounded-xl border border-gray-200 hover:border-red-400 hover:bg-red-50 transition-all group"
            >
              <div className="p-3 bg-gray-50 rounded-full group-hover:bg-red-100 transition-colors">
                <FileText className="text-gray-600 group-hover:text-red-600" size={24} />
              </div>
              <span className="font-semibold text-gray-700 group-hover:text-red-700">PDF Document</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
