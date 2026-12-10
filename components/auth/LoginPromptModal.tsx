"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { Lock, Sparkles, X, ArrowRight } from "lucide-react";

interface LoginPromptModalProps {
  isOpen: boolean;
  onClose: () => void;
  title?: string;
  description?: string;
}

export function LoginPromptModal({
  isOpen,
  onClose,
  title = "Sign in to download",
  description = "You can browse all notes, posters, presentations, and the canvas for free. Create a free account or log in to download materials and save your work.",
}: LoginPromptModalProps) {
  const pathname = usePathname();
  const nextUrl = encodeURIComponent(pathname || "/explore");

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-[9999] flex items-center justify-center p-4">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-black/55 backdrop-blur-sm"
          />
          <motion.div
            initial={{ opacity: 0, scale: 0.94, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.94, y: 12 }}
            transition={{ duration: 0.2 }}
            className="relative w-full max-w-md rounded-2xl border p-6 shadow-2xl"
            style={{
              background: "var(--bg-surface)",
              borderColor: "var(--border-subtle)",
            }}
          >
            <button
              onClick={onClose}
              aria-label="Close modal"
              className="absolute top-4 right-4 p-1.5 rounded-lg transition-colors hover:bg-[var(--bg-sunken)]"
              style={{ color: "var(--text-muted)" }}
            >
              <X size={18} />
            </button>

            <div className="flex flex-col items-center text-center pt-2">
              <div
                className="w-12 h-12 rounded-2xl flex items-center justify-center mb-4"
                style={{ background: "var(--green-100)", color: "var(--green-800)" }}
              >
                <Lock size={22} />
              </div>

              <h3
                className="text-xl font-bold mb-2"
                style={{ color: "var(--text-primary)" }}
              >
                {title}
              </h3>

              <p
                className="text-sm leading-relaxed mb-6"
                style={{ color: "var(--text-secondary)" }}
              >
                {description}
              </p>

              <div className="flex flex-col sm:flex-row gap-3 w-full">
                <Link
                  href={`/login?next=${nextUrl}`}
                  className="flex-1 inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl font-bold text-sm text-white transition-all hover:opacity-95 shadow-sm"
                  style={{ background: "var(--green-700, #2D6A4F)" }}
                >
                  <Sparkles size={16} />
                  Log In / Sign Up Free
                  <ArrowRight size={15} />
                </Link>
                <button
                  onClick={onClose}
                  className="px-4 py-2.5 rounded-xl font-semibold text-sm border transition-colors hover:bg-[var(--bg-sunken)]"
                  style={{
                    borderColor: "var(--border-subtle)",
                    color: "var(--text-secondary)",
                  }}
                >
                  Keep Browsing
                </button>
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
