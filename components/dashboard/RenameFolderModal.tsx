"use client";

import { useState, useEffect } from "react";
import { createPortal } from "react-dom";
import { motion, AnimatePresence } from "framer-motion";
import { X, Pencil } from "lucide-react";

interface RenameFolderModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentName: string;
  onConfirm: (newName: string) => void;
}

export function RenameFolderModal({ isOpen, onClose, currentName, onConfirm }: RenameFolderModalProps) {
  const [name, setName] = useState(currentName);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    setName(currentName);
  }, [currentName, isOpen]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (name.trim() && name.trim() !== currentName) {
      onConfirm(name.trim());
    }
    handleClose();
  };

  const handleClose = () => {
    setName(currentName);
    onClose();
  };

  const modalContent = (
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={handleClose}
            className="fixed inset-0 z-[500] bg-black/40 backdrop-blur-sm"
          />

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
              <div
                className="flex items-center justify-between px-6 py-5 border-b"
                style={{ borderColor: "var(--border-subtle)" }}
              >
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-xl flex items-center justify-center bg-blue-100">
                    <Pencil size={18} className="text-blue-600" />
                  </div>
                  <h2 className="font-bold text-base" style={{ color: "var(--text-primary)" }}>
                    Rename Folder
                  </h2>
                </div>
                <button
                  onClick={handleClose}
                  className="p-2 rounded-full hover:bg-gray-100 transition-colors text-gray-500 hover:text-gray-900 cursor-pointer"
                >
                  <X size={18} />
                </button>
              </div>

              <form onSubmit={handleSubmit} className="p-6">
                <div className="mb-6">
                  <label className="block text-sm font-semibold mb-2" style={{ color: "var(--text-primary)" }}>
                    Folder Name
                  </label>
                  <input
                    type="text"
                    required
                    autoFocus
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full px-4 py-3 rounded-xl border text-base outline-none transition-all focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20"
                    style={{
                      background: "var(--bg-sunken)",
                      color: "var(--text-primary)",
                      borderColor: "var(--border-subtle)",
                    }}
                  />
                </div>

                <div className="flex justify-end gap-3">
                  <button
                    type="button"
                    onClick={handleClose}
                    className="px-5 py-2.5 rounded-xl font-semibold text-sm transition-colors border hover:bg-gray-50 cursor-pointer"
                    style={{ color: "var(--text-primary)", borderColor: "var(--border-subtle)" }}
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={!name.trim() || name.trim() === currentName}
                    className={`px-5 py-2.5 rounded-xl font-bold text-sm transition-all shadow-sm ${
                      name.trim() && name.trim() !== currentName
                        ? "bg-blue-600 hover:bg-blue-700 text-white cursor-pointer" 
                        : "bg-blue-200 text-blue-100 cursor-not-allowed"
                    }`}
                  >
                    Save Changes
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
