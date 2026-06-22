"use client";

import { ReactNode, useEffect } from "react";

export function SmoothScroll({ children }: { children: ReactNode }) {
  useEffect(() => {
    let locomotiveScroll: any;
    
    import("locomotive-scroll").then((LocomotiveScroll) => {
      locomotiveScroll = new LocomotiveScroll.default({
        lenisOptions: {
          lerp: 0.05,
          duration: 1.5,
          smoothWheel: true,
        }
      });
    });

    return () => {
      if (locomotiveScroll) {
        locomotiveScroll.destroy();
      }
    };
  }, []);

  return <>{children}</>;
}
