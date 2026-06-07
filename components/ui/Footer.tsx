import Link from "next/link";
import { FlaskConical, GitFork, MessageCircle } from "lucide-react";
import Image from "next/image";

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
  Company: [
    { href: "/about", label: "About" },
    { href: "/privacy", label: "Privacy Policy" },
    { href: "/terms", label: "Terms of Service" },
  ],
};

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
        <div className="grid grid-cols-2 md:grid-cols-6 gap-10 md:gap-8">
          {/* Brand column */}
          <div className="col-span-2">
            <Link
              href="/"
              className="flex items-center gap-2.5 mb-4"
              aria-label="BioArtLab Home"
            >
              <div className="flex items-center">
                <Image 
                  src="/Logo/logo-nav.png" 
                  alt="BioArtLab Logo" 
                  width={160} 
                  height={40} 
                  className="h-9 w-auto object-contain opacity-90 transition-opacity hover:opacity-100" 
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
            {/* Social */}
            <div className="flex items-center gap-3 mt-5">
              <a
                href="https://github.com"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="GitHub"
                className="btn btn-ghost btn-sm p-2 rounded-lg"
              >
                <GitFork size={16} />
              </a>
              <a
                href="https://twitter.com"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Twitter / X"
                className="btn btn-ghost btn-sm p-2 rounded-lg"
              >
                <MessageCircle size={16} />
              </a>
            </div>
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
        </div>

        {/* Bottom bar */}
        <hr className="divider mt-12 mb-6" />
        <div className="flex flex-col sm:flex-row items-center justify-between gap-3">
          <p className="text-muted" style={{ fontSize: "0.8125rem" }}>
            © {new Date().getFullYear()} BioArtLab. All rights reserved.
          </p>
          <p className="text-muted" style={{ fontSize: "0.8125rem" }}>
            Built for life science. Designed with care.
          </p>
        </div>
      </div>
    </footer>
  );
}
