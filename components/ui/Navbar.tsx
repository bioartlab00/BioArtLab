"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState, useEffect } from "react";
import { Menu, X } from "lucide-react";
import Image from "next/image";
import { ThemeNavTabs } from "@/components/ui/ThemeNavTabs";

export function Navbar() {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => { setMobileOpen(false); }, [pathname]);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 48);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // ------ derived styles ------
  // In bright/dark mode global setup, we rely on CSS variables.
  const navBg = scrolled ? "var(--bg-surface)" : "transparent";
  const navBorder = scrolled ? "var(--border-subtle)" : "transparent";
  const navShadow = scrolled ? "var(--shadow-sm)" : "none";

  return (
    <header
      className="fixed top-0 left-0 right-0 z-50 transition-all duration-300"
      style={{
        background: navBg,
        backdropFilter: scrolled ? "blur(14px)" : "none",
        WebkitBackdropFilter: scrolled ? "blur(14px)" : "none",
        borderBottom: `1px solid ${navBorder}`,
        boxShadow: navShadow,
      }}
    >
      <style dangerouslySetInnerHTML={{__html: `
        .show-on-dark { display: none !important; }
        .show-on-light { display: block !important; }
        .dark .show-on-dark { display: block !important; }
        .dark .show-on-light { display: none !important; }
      `}} />
      <nav
        className="container-base flex items-center justify-between"
        style={{ paddingBlock: "0.8rem" }}
        aria-label="Main navigation"
      >
        {/* Logo */}
        <Link href="/" className="flex items-center group" aria-label="BioArtLab Home">
          <Image
            src="/Logo/logo-lit.png"
            alt="BioArtLab Logo"
            width={160}
            height={40}
            className="h-8 w-auto object-contain transition-transform duration-200 group-hover:scale-105 rounded-lg show-on-light"
            priority
          />
          <Image
            src="/Logo/logo-drk.png"
            alt="BioArtLab Logo"
            width={160}
            height={40}
            className="h-8 w-auto object-contain transition-transform duration-200 group-hover:scale-105 rounded-lg show-on-dark"
            priority
          />
        </Link>

        {/* Desktop links / Tabs */}
        <div className="hidden md:flex items-center justify-center flex-1">
          <ThemeNavTabs />
        </div>

        {/* CTA buttons */}
        <div className="hidden md:flex items-center gap-2">
          <Link
            href="/login"
            className="px-4 py-2 rounded-lg text-sm font-semibold transition-all duration-150"
            style={{ color: "var(--text-secondary)" }}
            onMouseEnter={e => { (e.currentTarget as HTMLElement).style.color = "var(--text-primary)"; }}
            onMouseLeave={e => { (e.currentTarget as HTMLElement).style.color = "var(--text-secondary)"; }}
          >
            Log in
          </Link>

          <Link
            href="/register"
            className="px-4 py-2 rounded-xl text-sm font-bold text-white transition-all duration-150 hover:scale-105"
            style={{
              background: "#FF5722",
              boxShadow: "0 2px 12px rgba(255,87,34,0.35)",
              letterSpacing: "0.02em",
              color: "#ffffff",
            }}
          >
            GET STARTED
          </Link>
        </div>

        {/* Hamburger */}
        <button
          className="md:hidden p-2 rounded-lg transition-colors"
          style={{ color: "var(--text-primary)" }}
          aria-label={mobileOpen ? "Close menu" : "Open menu"}
          aria-expanded={mobileOpen}
          onClick={() => setMobileOpen(v => !v)}
        >
          {mobileOpen ? <X size={20} /> : <Menu size={20} />}
        </button>
      </nav>

      {/* Mobile menu */}
      {mobileOpen && (
        <div
          className="md:hidden absolute top-full left-0 right-0 border-t"
          style={{
            background: "var(--bg-surface)",
            borderColor: "var(--border-subtle)",
            boxShadow: "var(--shadow-md)",
          }}
        >
          <div className="flex flex-col px-4 py-4 gap-2">
            <Link
              href="/"
              className="px-4 py-3 rounded-xl font-medium"
              style={{ color: "var(--text-primary)", background: "var(--bg-sunken)" }}
            >
              Features
            </Link>
            <Link
              href="/studio"
              className="px-4 py-3 rounded-xl font-medium"
              style={{ color: "var(--text-primary)", background: "var(--bg-sunken)" }}
            >
              Studio
            </Link>
            <Link
              href="/notes"
              className="px-4 py-3 rounded-xl font-medium"
              style={{ color: "var(--text-primary)", background: "var(--bg-sunken)" }}
            >
              Notes
            </Link>

            <div className="h-px w-full my-2" style={{ background: "var(--border-subtle)" }} />

            <Link
              href="/login"
              className="px-4 py-3 font-semibold text-center"
              style={{ color: "var(--text-secondary)" }}
            >
              Log in
            </Link>
            <Link
              href="/register"
              className="px-4 py-3 rounded-xl font-bold text-white text-center"
              style={{ background: "#FF5722" }}
            >
              GET STARTED
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}
