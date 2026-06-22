"use client";

import { useState, useEffect } from "react";
import { createPortal } from "react-dom";
import { motion, AnimatePresence } from "framer-motion";
import { X, FolderPlus, Loader2 } from "lucide-react";
import { useFolderStore } from "@/store/folders";
import { useRouter } from "next/navigation";

interface CreateFolderModalProps {
  isOpen: boolean;
  onClose: () => void;
  parentId?: string | null;
}

const FOLDER_ACCENTS = [
  { bg: "#B7DFC8", front: "#A2CCB3", text: "#2D6A4F", star: "#2D6A4F" }, // green
  { bg: "#F2B8CB", front: "#E6A8BC", text: "#A0294C", star: "#A0294C" }, // pink
  { bg: "#C5CAE9", front: "#B3B9D9", text: "#3949AB", star: "#3949AB" }, // blue
  { bg: "#FFCC80", front: "#F2BE72", text: "#E65100", star: "#E65100" }, // orange
  { bg: "#CE93D8", front: "#BD84C7", text: "#6A1D94", star: "#6A1D94" }, // purple
  { bg: "#80DEEA", front: "#71CDDA", text: "#00696F", star: "#00696F" }, // teal
];

export function CreateFolderModal({ isOpen, onClose, parentId = null }: CreateFolderModalProps) {
  const [name, setName] = useState("");
  const [colorId, setColorId] = useState(0);
  const [isLoading, setIsLoading] = useState(false);
  const [mounted, setMounted] = useState(false);
  const addFolder = useFolderStore((s) => s.addFolder);
  const router = useRouter();

  useEffect(() => {
    setMounted(true);
  }, []);

  const slug = name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    setIsLoading(true);

    // Small delay for UX polish
    await new Promise((r) => setTimeout(r, 300));
    const folder = await addFolder(name.trim(), parentId, colorId);
    setIsLoading(false);
    setName("");
    setColorId(0);
    onClose();
    router.push(`/dashboard/folders/${folder.slug}`);
  };

  const handleClose = () => {
    setName("");
    setColorId(0);
    onClose();
  };

  const modalContent = (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={handleClose}
            className="fixed inset-0 z-[500] bg-black/40 backdrop-blur-sm"
          />

          {/* Modal */}
          <motion.div
            initial={{ opacity: 0, scale: 0.92, y: 16 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.92, y: 16 }}
            transition={{ type: "spring", bounce: 0.2, duration: 0.4 }}
            className="fixed inset-0 z-[501] flex items-center justify-center px-4 pointer-events-none"
          >
            <div
              className="w-full max-w-md pointer-events-auto rounded-2xl border shadow-xl overflow-hidden"
              style={{
                background: "var(--bg-surface)",
                borderColor: "var(--border-subtle)",
              }}
            >
              {/* Header */}
              <div
                className="flex items-center justify-between px-6 py-5 border-b"
                style={{ borderColor: "var(--border-subtle)" }}
              >
                <div className="flex items-center gap-3">
                  <div
                    className="w-9 h-9 rounded-xl flex items-center justify-center"
                    style={{ background: "var(--green-100)" }}
                  >
                    <FolderPlus size={18} style={{ color: "var(--green-800)" }} />
                  </div>
                  <h2 className="font-bold text-base" style={{ color: "var(--text-primary)" }}>
                    Create New Folder
                  </h2>
                </div>
                <button
                  onClick={handleClose}
                  className="p-2 rounded-lg transition-colors hover:bg-[var(--bg-sunken)]"
                  style={{ color: "var(--text-muted)" }}
                >
                  <X size={18} />
                </button>
              </div>

              {/* Body */}
              <form onSubmit={handleSubmit} className="p-6 flex flex-col gap-5">
                <div className="flex flex-col gap-2">
                  <label
                    htmlFor="folder-name"
                    className="text-xs font-bold uppercase tracking-widest"
                    style={{ color: "var(--text-muted)" }}
                  >
                    Folder Name
                  </label>
                  <input
                    id="folder-name"
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="e.g. Cell Biology, Genetics..."
                    autoFocus
                    className="input"
                    maxLength={50}
                  />
                  {name && (
                    <motion.p
                      initial={{ opacity: 0, y: -4 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="text-xs"
                      style={{ color: "var(--text-muted)" }}
                    >
                      URL: <span style={{ color: "var(--green-600)" }}>/dashboard/folders/{slug}</span>
                    </motion.p>
                  )}
                </div>

                <div className="flex flex-col gap-2 pt-2">
                  <label className="text-xs font-bold uppercase tracking-widest" style={{ color: "var(--text-muted)" }}>
                    Folder Color
                  </label>
                  <div className="flex items-center gap-3">
                    {FOLDER_ACCENTS.map((accent, idx) => (
                      <button
                        key={idx}
                        type="button"
                        onClick={() => setColorId(idx)}
                        className={`w-8 h-8 rounded-full transition-all ${colorId === idx ? "ring-2 ring-offset-2 ring-gray-800 scale-110" : "hover:scale-110 opacity-70 hover:opacity-100"}`}
                        style={{ background: accent.bg }}
                      />
                    ))}
                  </div>
                </div>

                <div className="flex items-center gap-3 pt-1">
                  <button
                    type="button"
                    onClick={handleClose}
                    className="flex-1 py-2.5 rounded-xl text-sm font-semibold border transition-colors hover:bg-[var(--bg-sunken)]"
                    style={{ color: "var(--text-secondary)", borderColor: "var(--border-subtle)" }}
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={!name.trim() || isLoading}
                    className="flex-[2] flex items-center justify-center gap-2 py-2.5 rounded-xl text-sm font-bold transition-all hover:opacity-90 disabled:opacity-50 disabled:cursor-not-allowed"
                    style={{ background: "var(--green-800)", color: "#FFFFFF" }}
                  >
                    {isLoading ? (
                      <Loader2 size={16} className="animate-spin" />
                    ) : (
                      <FolderPlus size={16} />
                    )}
                    {isLoading ? "Creating..." : "Create Folder"}
                  </button>
                </div>
              </form>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );

  if (!mounted) return null;
  return createPortal(modalContent, document.body);
}
