"use client";

import { useEffect } from "react";
import styles from "./DeleteNoteModal.module.css";
import { AnimatePresence, motion } from "framer-motion";

interface DeleteNoteModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
}

export function DeleteNoteModal({ isOpen, onClose, onConfirm }: DeleteNoteModalProps) {
  // Add Google Font if not present
  useEffect(() => {
    if (!document.querySelector('link[href*="Skranji"]')) {
      const link = document.createElement("link");
      link.href = "https://fonts.googleapis.com/css2?family=Skranji:wght@400;700&display=swap";
      link.rel = "stylesheet";
      document.head.appendChild(link);
    }
  }, []);

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          className={styles.overlay}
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
          >
            <div className={styles.content}>
              <p>Do you want to Delete this note?</p>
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
                Confirm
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
      )}
    </AnimatePresence>
  );
}
