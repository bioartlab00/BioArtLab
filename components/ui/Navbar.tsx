"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState, useEffect } from "react";
import {
  Menu,
  X,
  FlaskConical,
  BookOpen,
  PenTool,
  Briefcase,
  LogIn,
} from "lucide-react";
import Image from "next/image";

const NAV_LINKS = [
  { href: "/notes", label: "Notes", icon: BookOpen },
  { href: "/studio", label: "Studio", icon: PenTool },
  { href: "/jobs", label: "Jobs", icon: Briefcase },
];

export function Navbar() {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  // Close mobile menu on route change
  useEffect(() => {
    setMobileOpen(false);
  }, [pathname]);

  // Add shadow on scroll
  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 8);
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  return (
    <header
      className="sticky top-0 z-[var(--z-sticky)] transition-all duration-250"
      style={{
        background: scrolled
          ? "rgba(245, 242, 236, 0.92)"
          : "rgba(245, 242, 236, 0.8)",
        backdropFilter: "blur(12px)",
        WebkitBackdropFilter: "blur(12px)",
        borderBottom: `1px solid ${scrolled ? "var(--border-subtle)" : "transparent"}`,
        boxShadow: scrolled ? "var(--shadow-sm)" : "none",
      }}
    >
      <nav
        className="container-base flex items-center justify-between"
        style={{ paddingBlock: "0.875rem" }}
        aria-label="Main navigation"
      >
        {/* Logo */}
        <Link
          href="/"
          className="flex items-center gap-2.5 group"
          aria-label="BioArtLab Home"
        >
          {/* Logo image */}
          <div className="flex items-center">
            <Image 
              src="/Logo/logo-nav.png" 
              alt="BioArtLab Logo" 
              width={160} 
              height={40} 
              className="h-10 w-auto object-contain transition-transform duration-200 group-hover:scale-105" 
              priority
            />
          </div>
        </Link>

        {/* Desktop Nav Links */}
        <ul className="hidden md:flex items-center gap-1" role="list">
          {NAV_LINKS.map(({ href, label, icon: Icon }) => {
            const isActive =
              pathname === href || pathname.startsWith(href + "/");
            return (
              <li key={href}>
                <Link
                  href={href}
                  className="flex items-center gap-1.5 px-3 py-2 rounded-lg text-sm font-medium transition-all duration-150"
                  style={{
                    color: isActive
                      ? "var(--green-800)"
                      : "var(--text-secondary)",
                    background: isActive ? "var(--green-50)" : "transparent",
                    fontWeight: isActive ? 600 : 500,
                  }}
                  onMouseEnter={(e) => {
                    if (!isActive) {
                      (e.currentTarget as HTMLElement).style.background =
                        "var(--bg-panel)";
                      (e.currentTarget as HTMLElement).style.color =
                        "var(--text-primary)";
                    }
                  }}
                  onMouseLeave={(e) => {
                    if (!isActive) {
                      (e.currentTarget as HTMLElement).style.background =
                        "transparent";
                      (e.currentTarget as HTMLElement).style.color =
                        "var(--text-secondary)";
                    }
                  }}
                  aria-current={isActive ? "page" : undefined}
                >
                  <Icon size={15} strokeWidth={2} />
                  {label}
                </Link>
              </li>
            );
          })}
        </ul>

        {/* Desktop CTA */}
        <div className="hidden md:flex items-center gap-2">
          <Link
            href="/login"
            className="btn btn-ghost btn-sm flex items-center gap-1.5"
          >
            <LogIn size={14} strokeWidth={2} />
            Log in
          </Link>
          <Link href="/register" className="btn btn-primary btn-sm">
            Get Started
          </Link>
        </div>

        {/* Mobile menu toggle */}
        <button
          className="md:hidden btn btn-ghost btn-sm p-2"
          aria-label={mobileOpen ? "Close menu" : "Open menu"}
          aria-expanded={mobileOpen}
          onClick={() => setMobileOpen((v) => !v)}
        >
          {mobileOpen ? <X size={20} /> : <Menu size={20} />}
        </button>
      </nav>

      {/* Mobile Menu */}
      {mobileOpen && (
        <div
          className="md:hidden border-t"
          style={{
            borderColor: "var(--border-subtle)",
            background: "var(--bg-base)",
          }}
        >
          <div className="container-base py-4 flex flex-col gap-1">
            {NAV_LINKS.map(({ href, label, icon: Icon }) => {
              const isActive =
                pathname === href || pathname.startsWith(href + "/");
              return (
                <Link
                  key={href}
                  href={href}
                  className="flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-colors"
                  style={{
                    color: isActive ? "var(--green-800)" : "var(--text-secondary)",
                    background: isActive ? "var(--green-50)" : "transparent",
                    fontWeight: isActive ? 600 : 500,
                  }}
                  aria-current={isActive ? "page" : undefined}
                >
                  <Icon size={16} strokeWidth={2} />
                  {label}
                </Link>
              );
            })}

            <hr className="divider my-2" />

            <div className="flex flex-col gap-2 px-1">
              <Link
                href="/login"
                className="btn btn-secondary btn-sm w-full justify-center"
              >
                Log in
              </Link>
              <Link
                href="/register"
                className="btn btn-primary btn-sm w-full justify-center"
              >
                Get Started
              </Link>
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
