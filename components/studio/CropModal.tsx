"use client";

import { useState, useRef, useEffect } from "react";
import ReactCrop, { type Crop } from "react-image-crop";
import "react-image-crop/dist/ReactCrop.css";
import { useStudioStore } from "@/store/studio";
import { X, Check, AlertCircle } from "lucide-react";

export function CropModal() {
  const [shapeId, setShapeId] = useState<string | null>(null);
  const [crop, setCrop] = useState<Crop>();
  const [error, setError] = useState<string | null>(null);
  const imgRef = useRef<HTMLImageElement>(null);
  
  const shape = useStudioStore(s => s.shapes.find(sh => sh.id === shapeId));

  useEffect(() => {
    const onCropReq = (e: CustomEvent) => {
      setShapeId(e.detail.shapeId);
      setCrop(undefined);
    };
    window.addEventListener("studio:crop-image", onCropReq as EventListener);
    return () => window.removeEventListener("studio:crop-image", onCropReq as EventListener);
  }, []);

  if (!shapeId || !shape || shape.type !== "image" || !shape.src) return null;

  const handleSave = () => {
    if (!imgRef.current || !crop || crop.width === 0 || crop.height === 0) {
      setShapeId(null);
      return;
    }

    const canvas = document.createElement("canvas");
    const scaleX = imgRef.current.naturalWidth / imgRef.current.width;
    const scaleY = imgRef.current.naturalHeight / imgRef.current.height;
    canvas.width = crop.width;
    canvas.height = crop.height;
    const ctx = canvas.getContext("2d");
    
    if (!ctx) return;

    const pixelRatio = window.devicePixelRatio;
    canvas.width = crop.width * pixelRatio;
    canvas.height = crop.height * pixelRatio;
    ctx.scale(pixelRatio, pixelRatio);
    ctx.imageSmoothingQuality = 'high';

    const cropX = crop.x * scaleX;
    const cropY = crop.y * scaleY;
    const cropWidth = crop.width * scaleX;
    const cropHeight = crop.height * scaleY;

    ctx.drawImage(
      imgRef.current,
      cropX,
      cropY,
      cropWidth,
      cropHeight,
      0,
      0,
      crop.width,
      crop.height
    );

    try {
      const base64Image = canvas.toDataURL("image/png");
      
      const aspect = crop.width / crop.height;
      const newW = shape.width;
      const newH = shape.width / aspect;

      useStudioStore.getState().updateShape(shape.id, { 
        src: base64Image,
        width: newW,
        height: newH,
        originalSrc: shape.originalSrc || shape.src,
        originalWidth: shape.originalWidth || shape.width,
        originalHeight: shape.originalHeight || shape.height,
      });
      useStudioStore.getState().pushHistory();
      setShapeId(null);
      setError(null);
    } catch (err: any) {
      console.error(err);
      setError("Cannot crop this image due to cross-origin security restrictions.");
    }
  };

  return (
    <div className="fixed inset-0 z-[9999] bg-black/60 flex flex-col items-center justify-center p-8">
      <div className="bg-white rounded-2xl shadow-2xl flex flex-col w-full max-w-3xl overflow-hidden max-h-full">
        
        {/* Header */}
        <div className="flex items-center justify-between px-4 py-3 border-b border-gray-100">
          <h3 className="font-semibold text-gray-800">Crop Image</h3>
          <button onClick={() => { setShapeId(null); setError(null); }} className="p-1 rounded-lg hover:bg-gray-100 text-gray-500 transition-colors">
            <X size={20} />
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-auto bg-gray-50 p-6 flex flex-col items-center justify-center min-h-[400px]">
          {error && (
            <div className="mb-4 w-full max-w-md p-3 bg-red-50 text-red-700 text-sm rounded-xl border border-red-200 flex items-start gap-2">
              <AlertCircle size={16} className="mt-0.5 shrink-0" />
              <span>{error}</span>
            </div>
          )}
          <ReactCrop crop={crop} onChange={c => setCrop(c)}>
            <img 
              ref={imgRef}
              src={shape.src} 
              alt="Crop target" 
              className="max-w-full max-h-[60vh] object-contain rounded shadow-sm"
              // Removed crossOrigin="anonymous" to allow standard rendering without throwing on fetch if no CORS headers exist
            />
          </ReactCrop>
        </div>

        {/* Footer */}
        <div className="flex justify-end gap-2 px-4 py-3 border-t border-gray-100 bg-white">
          <button onClick={() => { setShapeId(null); setError(null); }} className="px-4 py-2 rounded-xl text-sm font-semibold text-gray-600 hover:bg-gray-100 transition-colors">
            Cancel
          </button>
          <button onClick={handleSave} className="flex items-center gap-1.5 px-4 py-2 rounded-xl text-sm font-semibold text-white bg-green-500 hover:bg-green-600 transition-colors">
            <Check size={16} /> Apply Crop
          </button>
        </div>

      </div>
    </div>
  );
}
