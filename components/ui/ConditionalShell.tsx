"use client";

import { usePathname } from "next/navigation";

// Routes where Navbar + GlobalCanvas should be hidden
const HIDDEN_ROUTES = ["/studio", "/notes/create", "/admin", "/dashboard"];

export function ConditionalShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const isHidden = HIDDEN_ROUTES.some((route) => pathname === route || pathname.startsWith(route + "/"));
  if (isHidden) return null;
  return <>{children}</>;
}
