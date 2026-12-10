"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState, useEffect } from "react";
import { Menu, X, LogOut, AlertCircle } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import Image from "next/image";
import { ThemeNavTabs } from "@/components/ui/ThemeNavTabs";
import { ThemeToggle } from "@/components/ui/ThemeToggle";
import { createClient } from "@/utils/supabase/client";

export function Navbar() {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [user, setUser] = useState<any>(null);
  const [showLogoutModal, setShowLogoutModal] = useState(false);

  const supabase = createClient();

  useEffect(() => {
    supabase.auth.getUser().then(({ data: { user } }: any) => {
      setUser(user);
    });

    const { data: { subscription } } = supabase.auth.onAuthStateChange((event: any, session: any) => {
      setUser(session?.user ?? null);
    });

    return () => subscription.unsubscribe();
  }, [supabase.auth]);

  useEffect(() => { setMobileOpen(false); }, [pathname]);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 48);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  if (pathname === '/login' || pathname.startsWith('/dashboard')) return null;

  // ------ derived styles ------
  // In bright/dark mode global setup, we rely on CSS variables.
  const navBg = "transparent";
  const navBorder = scrolled ? "var(--border-subtle)" : "transparent";
  const navShadow = scrolled ? "var(--shadow-sm)" : "none";

  const pathParts = pathname.split("/").filter(Boolean);
  const isCategoryPage = pathParts.length === 2 && pathParts[0] === "notes";
  const forceDarkLogo = isCategoryPage && !scrolled;

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${forceDarkLogo ? 'force-dark-logo' : ''}`}
      style={{
        background: navBg,
        backdropFilter: scrolled ? "blur(14px)" : "none",
        WebkitBackdropFilter: scrolled ? "blur(14px)" : "none",
        borderBottom: `1px solid ${navBorder}`,
        boxShadow: navShadow,
      }}
    >
      <style dangerouslySetInnerHTML={{
        __html: `
        .show-on-dark { display: none !important; }
        .show-on-light { display: block !important; }
        .dark .show-on-dark { display: block !important; }
        .dark .show-on-light { display: none !important; }

        .force-dark-logo .show-on-dark { display: block !important; }
        .force-dark-logo .show-on-light { display: none !important; }

        /* Animated Hamburger CSS */
        .hamburger-nav { cursor: pointer; }
        .hamburger-nav input { display: none; }
        .hamburger-nav svg {
          height: 40px;
          transition: transform 600ms cubic-bezier(0.4, 0, 0.2, 1);
        }
        .hamburger-nav .line {
          fill: none;
          stroke: var(--text-primary);
          stroke-linecap: round;
          stroke-linejoin: round;
          stroke-width: 2.5;
          transition: stroke-dasharray 600ms cubic-bezier(0.4, 0, 0.2, 1), stroke-dashoffset 600ms cubic-bezier(0.4, 0, 0.2, 1);
        }
        .hamburger-nav .line-top-bottom {
          stroke-dasharray: 12 63;
        }
        .hamburger-nav input:checked + svg {
          transform: rotate(-45deg);
        }
        .hamburger-nav input:checked + svg .line-top-bottom {
          stroke-dasharray: 20 300;
          stroke-dashoffset: -32.42;
        }
      `}} />
      <nav
        className="container-base flex items-center justify-between"
        style={{ paddingBlock: "0.8rem" }}
        aria-label="Main navigation"
      >
        {/* Logo */}
        <Link href="/" className="flex items-center group min-w-[160px]" aria-label="BioArtLab Home">
          <Image
            src="/Logo/logo-lit.png"
            loading="eager"
            alt="BioArtLab Logo"
            width={160}
            height={40}
            className="md:h-8 h-6 w-auto object-contain transition-transform duration-200 group-hover:scale-105 rounded-lg show-on-light"
            priority
          />
          <Image
            src="/Logo/logo-drk.png"
            alt="BioArtLab Logo"
            width={160}
            height={40}
            className="md:h-8 h-6 w-auto object-contain transition-transform duration-200 pt-0.5 scale-[1.20] group-hover:scale-[1.10] origin-left rounded-lg show-on-dark"
            priority
          />
        </Link>

        {/* Desktop links / Tabs */}
        <div className="hidden md:flex items-center justify-center flex-1">
          <ThemeNavTabs />
        </div>

        {/* Right side (Auth/CTA) */}
        <div className="hidden md:flex items-center gap-2 min-w-[160px] justify-end">
          {user ? (
            <>
              <Link
                href="/dashboard"
                className="px-3 py-2 rounded-xl text-sm font-semibold transition-all duration-150 hover:bg-[var(--bg-sunken)]"
                style={{ color: "var(--text-secondary)" }}
              >
                Dashboard
              </Link>
              <button
                onClick={() => setShowLogoutModal(true)}
                className="p-2 rounded-xl border transition-all duration-150 hover:opacity-80 cursor-pointer"
                style={{ color: "var(--text-secondary)", borderColor: "var(--border-subtle)", background: "var(--bg-sunken)" }}
                title="Sign Out"
              >
                <LogOut size={18} />
              </button>
            </>
          ) : (
            <a
              href="/login"
              className="px-4 py-2 rounded-xl text-sm font-bold text-white transition-all duration-150 hover:scale-105"
              style={{
                background: "#FF5722",
                boxShadow: "0 2px 12px rgba(255,87,34,0.35)",
                letterSpacing: "0.02em",
                color: "#ffffff",
              }}
            >
              LOG IN
            </a>
          )}
        </div>

        {/* Hamburger */}
        <label className="md:hidden flex items-center justify-center hamburger-nav">
          <input
            type="checkbox"
            checked={mobileOpen}
            onChange={(e) => setMobileOpen(e.target.checked)}
          />
          <svg viewBox="0 0 32 32">
            <path className="line line-top-bottom" d="M27 10 13 10C10.8 10 9 8.2 9 6 9 3.5 10.8 2 13 2 15.2 2 17 3.8 17 6L17 26C17 28.2 18.8 30 21 30 23.2 30 25 28.2 25 26 25 23.8 23.2 22 21 22L7 22"></path>
            <path className="line" d="M7 16 27 16"></path>
          </svg>
        </label>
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
              href="/features"
              className="px-4 py-3 rounded-xl font-medium"
              style={{ color: "var(--text-primary)", background: "var(--bg-sunken)" }}
            >
              Features
            </Link>
            <Link
              href="/jobs"
              className="px-4 py-3 rounded-xl font-medium"
              style={{ color: "var(--text-primary)", background: "var(--bg-sunken)" }}
            >
              Jobs
            </Link>
            <Link
              href="/notes"
              className="px-4 py-3 rounded-xl font-medium"
              style={{ color: "var(--text-primary)", background: "var(--bg-sunken)" }}
            >
              Notes
            </Link>
            <Link
              href="/explore"
              className="px-4 py-3 rounded-xl font-medium"
              style={{ color: "var(--text-primary)", background: "var(--bg-sunken)" }}
            >
              Explore
            </Link>
            {user && (
              <Link
                href="/dashboard"
                className="px-4 py-3 rounded-xl font-medium"
                style={{ color: "var(--text-primary)", background: "var(--bg-sunken)" }}
              >
                Dashboard
              </Link>
            )}

            <div className="flex items-center justify-between px-4 py-3 rounded-xl border mt-2" style={{ background: "var(--bg-sunken)", borderColor: "var(--border-subtle)" }}>
              <span className="font-medium" style={{ color: "var(--text-primary)" }}>Theme</span>
              <ThemeToggle />
            </div>

            <div className="h-px w-full my-2" style={{ background: "var(--border-subtle)" }} />
            {user ? (
              <button
                onClick={() => setShowLogoutModal(true)}
                className="flex items-center justify-center gap-2 px-4 py-3 rounded-xl font-bold border text-center"
                style={{ color: "var(--text-secondary)", borderColor: "var(--border-subtle)" }}
              >
                <LogOut size={18} />
                Sign Out
              </button>
            ) : (
              <a
                href="/login"
                className="px-4 py-3 rounded-xl font-bold text-white text-center"
                style={{ background: "#FF5722" }}
              >
                LOG IN
              </a>
            )}
          </div>
        </div>
      )}
      {/* Logout Confirmation Modal */}
      <AnimatePresence>
        {showLogoutModal && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowLogoutModal(false)}
              className="absolute inset-0 bg-black/60 backdrop-blur-sm"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 10 }}
              className="relative w-full max-w-sm rounded-2xl border p-6 shadow-2xl flex flex-col items-center text-center"
              style={{
                background: "var(--bg-panel)",
                borderColor: "var(--border-subtle)",
              }}
            >
              <div className="w-12 h-12 rounded-full flex items-center justify-center mb-4" style={{ background: "var(--bg-sunken)" }}>
                <AlertCircle size={24} style={{ color: "var(--text-secondary)" }} />
              </div>
              <h3 className="text-xl font-bold mb-2" style={{ color: "var(--text-primary)" }}>Sign Out?</h3>
              <p className="text-sm mb-6" style={{ color: "var(--text-secondary)" }}>
                Are you sure you want to end your session? You can always log back in later.
              </p>
              <div className="flex items-center gap-3 w-full">
                <button
                  onClick={() => setShowLogoutModal(false)}
                  className="flex-1 py-2.5 rounded-xl font-bold border transition-colors hover:bg-black/5 dark:hover:bg-white/5"
                  style={{ borderColor: "var(--border-subtle)", color: "var(--text-primary)" }}
                >
                  Cancel
                </button>
                <button
                  onClick={() => {
                    setShowLogoutModal(false);
                    supabase.auth.signOut();
                  }}
                  className="flex-1 py-2.5 rounded-xl font-bold text-white transition-all hover:opacity-90"
                  style={{ background: "#EF4444" }}
                >
                  Sign Out
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </header>
  );
}
