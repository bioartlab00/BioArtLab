"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, FolderPlus, Loader2 } from "lucide-react";
import { useFolderStore } from "@/store/folders";
import { useRouter } from "next/navigation";

interface CreateFolderModalProps {
  isOpen: boolean;
  onClose: () => void;
  parentId?: string | null;
}

export function CreateFolderModal({ isOpen, onClose, parentId = null }: CreateFolderModalProps) {
  const [name, setName] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const addFolder = useFolderStore((s) => s.addFolder);
  const router = useRouter();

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
    const folder = addFolder(name.trim(), parentId);
    setIsLoading(false);
    setName("");
    onClose();
    router.push(`/dashboard/folders/${folder.slug}`);
  };

  const handleClose = () => {
    setName("");
    onClose();
  };

  return (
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
}
