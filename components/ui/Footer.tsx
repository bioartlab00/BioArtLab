import Link from "next/link";
import Image from "next/image";
import { SocialWidget } from "./SocialWidget";

const FOOTER_LINKS = {
  Platform: [
    { href: "/explore", label: "Explore Workspace" },
    { href: "/studio/new", label: "Figure Studio" },
    { href: "/features", label: "Features" },
    { href: "/dashboard", label: "Dashboard" },
    { href: "/jobs", label: "Science Jobs" },
  ],
  "Biology Notes": [
    { href: "/notes", label: "All Disciplines" },
    { href: "/notes/cell-biology", label: "Cell Biology" },
    { href: "/notes/genetics", label: "Genetics" },
    { href: "/notes/botany", label: "Botany" },
    { href: "/notes/microbiology", label: "Microbiology" },
    { href: "/notes/biochemistry", label: "Biochemistry" },
  ],
  Company: [
    { href: "/about", label: "About BioArtLab" },
    { href: "/privacy", label: "Privacy Policy" },
    { href: "/terms", label: "Terms of Service" },
  ],
};

const LEGAL_LINKS = [
  { href: "/about", label: "About" },
  { href: "/privacy", label: "Privacy Policy" },
  { href: "/terms", label: "Terms of Service" },
];

export function Footer() {
  return (
    <footer className="relative bg-[var(--bg-panel)] border-t border-[var(--border-subtle)] overflow-hidden">
      {/* Decorative Top Gradient Line */}
      <div className="absolute top-0 left-0 right-0 h-[1px] bg-gradient-to-r from-transparent via-[var(--green-600)] to-transparent opacity-50" />

      {/* Background Ambient Glow */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[800px] h-[360px] bg-[var(--green-600)] opacity-[0.03] blur-[120px] pointer-events-none rounded-full" />

      <div className="container-base relative z-10 py-14 lg:py-20">
        {/* Top Row: Grid Layout */}
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-12 gap-10 xl:gap-8 items-start">
          {/* Brand Column */}
          <div className="col-span-1 sm:col-span-2 xl:col-span-4 flex flex-col items-center xl:items-start text-center xl:text-left">
            <Link
              href="/"
              className="flex items-center gap-2.5 mb-5 group inline-block"
              aria-label="BioArtLab Home"
            >
              <div className="flex items-center transition-transform duration-300 group-hover:scale-105">
                <Image
                  src="/Logo/logo-lit.png"
                  loading="eager"
                  alt="BioArtLab Logo"
                  width={180}
                  height={45}
                  className="h-10 w-auto object-contain opacity-95 transition-opacity group-hover:opacity-100 show-on-light"
                />
                <Image
                  src="/Logo/logo-drk.png"
                  alt="BioArtLab Logo"
                  width={180}
                  height={45}
                  className="h-10 w-auto object-contain opacity-95 transition-opacity group-hover:opacity-100 show-on-dark"
                />
              </div>
            </Link>
            <p className="text-prose text-sm text-[var(--text-secondary)] max-w-xs leading-relaxed mb-4">
              Where biology meets art. Build publication-ready scientific figures, study
              curated biology notes, and export cleanly in PNG, PDF, and PPT.
            </p>
            <span
              className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold border"
              style={{
                background: "var(--bg-surface)",
                borderColor: "var(--border-subtle)",
                color: "var(--green-700)",
              }}
            >
              <span className="w-1.5 h-1.5 rounded-full bg-[var(--green-600)]" />
              bioartlabs.com
            </span>
          </div>

          {/* Organized 3-Column Links */}
          <div className="col-span-1 sm:col-span-2 xl:col-span-5 grid grid-cols-2 sm:grid-cols-3 gap-8 text-center sm:text-left mx-auto xl:mx-0 w-full max-w-2xl xl:max-w-none">
            {Object.entries(FOOTER_LINKS).map(([section, links]) => (
              <div key={section}>
                <h3 className="text-xs font-bold uppercase tracking-widest text-[var(--text-muted)] mb-4">
                  {section}
                </h3>
                <ul className="flex flex-col gap-3 items-center sm:items-start">
                  {links.map(({ href, label }) => (
                    <li key={href}>
                      <Link
                        href={href}
                        title={`Go to ${label}`}
                        aria-label={`Navigate to ${label}`}
                        className="text-sm font-medium text-[var(--text-secondary)] hover:text-[var(--green-600)] transition-colors duration-200 flex items-center gap-2 group"
                      >
                        <span className="w-0 h-[1.5px] bg-[var(--green-600)] transition-all duration-200 group-hover:w-2.5 opacity-0 group-hover:opacity-100 hidden sm:block" />
                        {label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>

          {/* Connect / SocialWidget Column */}
          <div className="col-span-1 sm:col-span-2 xl:col-span-3 flex flex-col items-center xl:items-end justify-center w-full overflow-hidden xl:overflow-visible mt-2 xl:mt-0">
            <h3 className="text-xs font-bold uppercase tracking-widest text-[var(--text-muted)] mb-4 text-center xl:text-right w-full hidden xl:block">
              Connect With Us
            </h3>
            <div className="transform scale-[0.85] sm:scale-90 xl:scale-100 origin-center xl:origin-top-right transition-transform">
              <SocialWidget />
            </div>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="mt-12 md:mt-16 pt-7 border-t border-[var(--border-subtle)] flex flex-col md:flex-row items-center justify-between gap-5">
          <div className="flex flex-col md:flex-row items-center gap-3.5 text-center md:text-left">
            <Link
              href="/"
              title="Return to Homepage"
              aria-label="Return to Homepage"
              className="inline-block opacity-60 hover:opacity-100 transition-opacity duration-200"
            >
              <Image
                src="/Logo/logo-lit.png"
                loading="eager"
                alt="BioArtLab Logo"
                width={100}
                height={24}
                className="h-5 w-auto object-contain show-on-light"
              />
              <Image
                src="/Logo/logo-drk.png"
                alt="BioArtLab Logo"
                width={100}
                height={24}
                className="h-5 w-auto object-contain show-on-dark"
              />
            </Link>
            <span className="hidden md:block w-1.5 h-1.5 rounded-full bg-[var(--border-muted)]" />
            <p className="text-xs font-medium text-[var(--text-muted)]">
              © {new Date().getFullYear()} BioArtLab (bioartlabs.com). All rights reserved.
            </p>
          </div>

          {/* Horizontal Legal Links */}
          <div className="flex flex-wrap justify-center items-center gap-6">
            {LEGAL_LINKS.map(({ href, label }) => (
              <Link
                key={href}
                href={href}
                title={`Read our ${label}`}
                aria-label={`Read our ${label}`}
                className="text-xs font-medium text-[var(--text-muted)] hover:text-[var(--text-primary)] transition-colors duration-200"
              >
                {label}
              </Link>
            ))}
          </div>
        </div>
      </div>
    </footer>
  );
}
