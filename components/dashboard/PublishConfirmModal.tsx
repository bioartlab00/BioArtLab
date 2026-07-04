"use client";

import { useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import styles from "./DeleteNoteModal.module.css";

interface PublishConfirmModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
  targetStatus: "published" | "in_review" | "draft";
  itemName: string;
}

export function PublishConfirmModal({ isOpen, onClose, onConfirm, targetStatus, itemName }: PublishConfirmModalProps) {
  // Add Google Font if not present
  useEffect(() => {
    if (!document.querySelector('link[href*="Skranji"]')) {
      const link = document.createElement("link");
      link.href = "https://fonts.googleapis.com/css2?family=Skranji:wght@400;700&display=swap";
      link.rel = "stylesheet";
      document.head.appendChild(link);
    }
  }, []);

  if (!isOpen) return null;

  const content = {
    published: {
      text: `Do you want to publish this note?`,
      confirm: "Publish"
    },
    in_review: {
      text: `Do you want to submit this note for review?`,
      confirm: "Submit"
    },
    draft: {
      text: `Do you want to unpublish this note?`,
      confirm: "Unpublish"
    }
  };

  const config = content[targetStatus];

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-[9999] flex items-center justify-center p-4">
        <motion.div
          className={styles.overlay}
          style={{ zIndex: 9998 }}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
        >
          <motion.div
            className={styles.containerInner}
            initial={{ scale: 0.8, y: 20 }}
            animate={{ scale: 1, y: 0 }}
            exit={{ scale: 0.8, y: 20, opacity: 0 }}
            onClick={(e) => e.stopPropagation()}
            style={{ zIndex: 9999 }}
          >
            <div className={styles.content}>
              <p style={{ fontSize: '24px' }}>{config.text}</p>
            </div>
            <div className={styles.buttons}>
              <button 
                className={`${styles.btn} ${styles.confirm}`} 
                type="button"
                onClick={() => {
                  onConfirm();
                  onClose();
                }}
              >
                {config.confirm}
              </button>
              <button 
                className={`${styles.btn} ${styles.cancel}`} 
                type="button"
                onClick={onClose}
              >
                Cancel
              </button>
            </div>
          </motion.div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
