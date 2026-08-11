import Link from "next/link";
import Image from "next/image";
import { SocialWidget } from "./SocialWidget";

const FOOTER_LINKS = {
  Learn: [
    { href: "/notes", label: "Biology Notes" },
    { href: "/notes/cell-biology", label: "Cell Biology" },
    { href: "/notes/genetics", label: "Genetics" },
    { href: "/notes/botany", label: "Botany" },
  ],
  Tools: [
    { href: "/studio/new", label: "Figure Studio" },
    { href: "/jobs", label: "Science Jobs" },
  ],
};

const LEGAL_LINKS = [
  { href: "/about", label: "About" },
  { href: "/privacy", label: "Privacy Policy" },
  { href: "/terms", label: "Terms of Service" },
];

export function Footer() {
  return (
    <footer className="relative bg-[var(--bg-panel)] overflow-hidden">
      {/* Decorative Top Gradient Line */}
      <div className="absolute top-0 left-0 right-0 h-[1px] bg-gradient-to-r from-transparent via-[var(--green-600)] to-transparent opacity-50" />

      {/* Background Ambient Glow */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[800px] h-[400px] bg-[var(--green-600)] opacity-[0.03] blur-[120px] pointer-events-none rounded-full" />

      <div className="container-base relative z-10 py-16 lg:py-24">
        {/* Top Row: Grid Layout */}
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-12 gap-12 xl:gap-8 items-start">

          {/* Brand Column */}
          <div className="col-span-1 sm:col-span-2 xl:col-span-5 flex flex-col items-center xl:items-start text-center xl:text-left">
            <Link
              href="/"
              className="flex items-center gap-2.5 mb-6 group inline-block"
              aria-label="BioArtLab Home"
            >
              <div className="flex items-center transition-transform duration-500 group-hover:scale-105">
                <Image
                  src="/Logo/logo-lit.png"
                  loading="eager"
                  alt="BioArtLab Logo"
                  width={180}
                  height={45}
                  className="h-10 w-auto object-contain opacity-90 transition-opacity group-hover:opacity-100 show-on-light"
                />
                <Image
                  src="/Logo/logo-drk.png"
                  alt="BioArtLab Logo"
                  width={180}
                  height={45}
                  className="h-10 w-auto object-contain opacity-90 transition-opacity group-hover:opacity-100 show-on-dark"
                />
              </div>
            </Link>
            <p className="text-prose text-sm text-[var(--text-secondary)] max-w-sm">
              Where biology meets art. Build stunning, perfectly-scaled life science figures in seconds. Our premium workspace is designed specifically for researchers and students.
            </p>
          </div>

          {/* Links Columns Container */}
          <div className="col-span-1 sm:col-span-2 xl:col-span-4 grid grid-cols-2 gap-10 text-center sm:text-left mx-auto xl:mx-0 w-full max-w-2xl xl:max-w-none">
            {Object.entries(FOOTER_LINKS).map(([section, links]) => (
              <div key={section}>
                <h3 className="text-xs font-bold uppercase tracking-widest text-[var(--text-muted)] mb-5">
                  {section}
                </h3>
                <ul className="flex flex-col gap-3.5 items-center sm:items-start">
                  {links.map(({ href, label }) => (
                    <li key={href}>
                      <Link
                        href={href}
                        title={`Go to ${label}`}
                        aria-label={`Navigate to ${label}`}
                        className="text-sm font-medium text-[var(--text-secondary)] hover:text-[var(--green-600)] transition-colors duration-300 flex items-center gap-2 group"
                      >
                        <span className="w-0 h-[1px] bg-[var(--green-600)] transition-all duration-300 group-hover:w-3 opacity-0 group-hover:opacity-100 hidden sm:block"></span>
                        {label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>

          {/* Connect / SocialWidget Column */}
          <div className="col-span-1 sm:col-span-2 xl:col-span-3 flex flex-col items-center xl:items-end justify-center w-full overflow-hidden xl:overflow-visible mt-4 xl:mt-0">
            <h3 className="text-xs font-bold uppercase tracking-widest text-[var(--text-muted)] mb-5 text-center xl:text-right w-full hidden xl:block">
              Connect With Us
            </h3>
            {/* Wrapper to safely scale the external widget on smaller devices to prevent horizontal scroll issues */}
            <div className="transform scale-[0.85] sm:scale-90 xl:scale-100 origin-center xl:origin-top-right transition-transform">
              <SocialWidget />
            </div>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="mt-16 md:mt-24 pt-8 border-t border-[var(--border-subtle)] flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="flex flex-col md:flex-row items-center gap-4 text-center md:text-left">
            <Link
              href="/"
              title="Return to Homepage"
              aria-label="Return to Homepage"
              className="inline-block opacity-40 hover:opacity-100 transition-all duration-300 grayscale hover:grayscale-0"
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
            <span className="hidden md:block w-1.5 h-1.5 rounded-full bg-[var(--border-muted)]"></span>
            <p className="text-xs font-medium text-[var(--text-muted)]">
              © {new Date().getFullYear()} BioArtLab Inc. All rights reserved.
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
                className="text-xs font-medium text-[var(--text-muted)] hover:text-[var(--text-primary)] transition-colors duration-300"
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
