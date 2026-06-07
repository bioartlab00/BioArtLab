// app/(marketing)/page.tsx — Homepage (temporary scaffold)
// Full implementation coming next!

import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "BioArtLab — Where Biology Meets Art",
  description:
    "Premium life science workspace. Curated biology notes, interactive figure builder, and a global canvas for researchers and students.",
};

export default function HomePage() {
  return (
    <div
      style={{
        minHeight: "80vh",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        flexDirection: "column",
        gap: "var(--space-4)",
        padding: "var(--space-8)",
        textAlign: "center",
      }}
    >
      <p className="text-label" style={{ color: "var(--green-800)" }}>
        🌿 Design system active
      </p>
      <h1 className="text-hero">
        Where Biology
        <br />
        <span style={{ color: "var(--green-800)" }}>Meets Art.</span>
      </h1>
      <p
        className="text-body"
        style={{ maxWidth: "48ch", color: "var(--text-secondary)" }}
      >
        Premium workspace for life science researchers and students. Notes,
        canvas, and figure builder — coming next.
      </p>
      <div className="flex items-center gap-3 flex-wrap justify-center" style={{ marginTop: "var(--space-4)" }}>
        <a href="/notes" className="btn btn-primary btn-lg">
          Explore Notes
        </a>
        <a href="/studio" className="btn btn-secondary btn-lg">
          Open Studio
        </a>
      </div>
    </div>
  );
}
