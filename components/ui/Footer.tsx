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
    { href: "/studio", label: "Figure Studio" },
    { href: "/jobs", label: "Science Jobs" },
  ],
  Account: [
    { href: "/login", label: "Log In" },
    { href: "/register", label: "Get Started" },
    { href: "/dashboard", label: "Dashboard" },
  ],
};

const LEGAL_LINKS = [
  { href: "/about", label: "About" },
  { href: "/privacy", label: "Privacy Policy" },
  { href: "/terms", label: "Terms of Service" },
];

export function Footer() {
  return (
    <footer
      className="border-t"
      style={{
        borderColor: "var(--border-subtle)",
        background: "var(--bg-panel)",
      }}
    >
      <div className="container-base" style={{ paddingBlock: "var(--space-16)" }}>
        {/* Top row */}
        <div className="grid grid-cols-2 md:grid-cols-6 gap-10 md:gap-8 items-start">
          {/* Brand column */}
          <div className="col-span-2">
            <Link
              href="/"
              className="flex items-center gap-2.5 mb-4"
              aria-label="BioArtLab Home"
            >
              <div className="flex items-center">
                <Image
                  src="/Logo/logo-lit.png"
                  alt="BioArtLab Logo"
                  width={160}
                  height={40}
                  className="h-8 w-auto object-contain opacity-90 transition-opacity hover:opacity-100 show-on-light"
                />
                <Image
                  src="/Logo/logo-drk.png"
                  alt="BioArtLab Logo"
                  width={160}
                  height={40}
                  className="h-8 w-auto object-contain opacity-90 transition-opacity hover:opacity-100 show-on-dark"
                />
              </div>
            </Link>
            <p
              className="text-prose"
              style={{ fontSize: "0.875rem", maxWidth: "26ch" }}
            >
              Where biology meets art. Premium workspace for life science
              researchers and students.
            </p>
          </div>

          {/* Link columns */}
          {Object.entries(FOOTER_LINKS).map(([section, links]) => (
            <div key={section} className="col-span-1">
              <h3
                className="text-label mb-4"
                style={{ color: "var(--text-muted)" }}
              >
                {section}
              </h3>
              <ul className="flex flex-col gap-2.5">
                {links.map(({ href, label }) => (
                  <li key={href}>
                    <Link
                      href={href}
                      className="footer-link"
                    >
                      {label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}

          {/* Connect (SocialWidget) column where Privacy/Terms used to be */}
          <div className="col-span-1 flex flex-col justify-start ">

            <div className="scale-90 origin-top-left md:origin-top-right">
              <SocialWidget />
            </div>
          </div>
        </div>

        {/* Bottom bar */}
        <hr className="divider mt-12 mb-6" />
        <div className="flex flex-col sm:flex-row items-center justify-between gap-6">
          <div className="flex items-center gap-3">
            <Image
              src="/Logo/logo-lit.png"
              alt="BioArtLab Logo"
              width={100}
              height={100}
              className="h-3 w-auto object-contain opacity-50 grayscale hover:grayscale-0 transition-all show-on-light"
            />
            <Image
              src="/Logo/logo-dark.png"
              alt="BioArtLab Logo"
              width={100}
              height={100}
              className="h-3 w-auto object-contain opacity-50 grayscale hover:grayscale-0 transition-all show-on-dark"
            />
            <p className="text-muted" style={{ fontSize: "0.8125rem" }}>
              © {new Date().getFullYear()} BioArtLab. All rights reserved.
            </p>
          </div>

          {/* Horizontal Legal Links */}
          <div className="flex items-center gap-6">
            {LEGAL_LINKS.map(({ href, label }) => (
              <Link
                key={href}
                href={href}
                className="text-muted hover:text-[var(--green-800)] transition-colors"
                style={{ fontSize: "0.8125rem", fontWeight: 500 }}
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
