"use client";

import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { useStudioStore } from "@/store/studio";

export async function requestFloatingWindow(): Promise<Window | null> {
  try {
    let newWindow: Window;

    // 1. Try Document PiP API (Chrome/Edge 116+)
    if ("documentPictureInPicture" in window) {
      newWindow = await (window as any).documentPictureInPicture.requestWindow({
        width: 800,
        height: 600,
      });
    } else {
      // 2. Fallback to standard window.open
      newWindow = window.open("", "_blank", "width=800,height=600,left=200,top=200,menubar=no,toolbar=no,location=no,status=no")!;
    }

    if (!newWindow) {
      console.error("Failed to open floating window");
      return null;
    }

    // Copy styles
    const styles = Array.from(document.styleSheets);
    styles.forEach((styleSheet) => {
      try {
        if (styleSheet.href) {
          const link = newWindow.document.createElement("link");
          link.rel = "stylesheet";
          link.href = styleSheet.href;
          newWindow.document.head.appendChild(link);
        } else {
          const cssRules = Array.from(styleSheet.cssRules).map(rule => rule.cssText).join("");
          const style = newWindow.document.createElement("style");
          style.textContent = cssRules;
          newWindow.document.head.appendChild(style);
        }
      } catch (e) {
        if (styleSheet.href) {
          const link = newWindow.document.createElement("link");
          link.rel = "stylesheet";
          link.href = styleSheet.href;
          newWindow.document.head.appendChild(link);
        }
      }
    });

    // Add base styles to body
    newWindow.document.body.style.margin = "0";
    newWindow.document.body.style.padding = "0";
    newWindow.document.body.style.overflow = "hidden";
    newWindow.document.body.style.width = "100vw";
    newWindow.document.body.style.height = "100vh";
    newWindow.document.body.style.background = "var(--bg-base)";

    // Sync theme class
    if (document.documentElement.classList.contains("dark")) {
      newWindow.document.documentElement.classList.add("dark");
    }

    // Listen for close to reset state
    newWindow.addEventListener("pagehide", () => {
      useStudioStore.getState().setIsFloating(false);
    });

    return newWindow;
  } catch (err) {
    console.error("Error opening PiP window:", err);
    return null;
  }
}

export function FloatingCanvas({ children }: { children: React.ReactNode }) {
  const { isFloating, pipWindow } = useStudioStore();
  const [container, setContainer] = useState<HTMLElement | null>(null);

  useEffect(() => {
    if (isFloating && pipWindow && pipWindow.document) {
      const rootDiv = pipWindow.document.createElement("div");
      rootDiv.style.width = "100%";
      rootDiv.style.height = "100%";
      rootDiv.style.display = "flex";
      rootDiv.style.flexDirection = "column";
      pipWindow.document.body.appendChild(rootDiv);
      setContainer(rootDiv);
    } else {
      setContainer(null);
    }
  }, [isFloating, pipWindow]);

  if (!isFloating || !container) return null;

  return createPortal(children, container);
}
