import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "About | BioArtLab",
  description: "Learn about the mission and team behind BioArtLab.",
  openGraph: {
    title: "About | BioArtLab",
    description: "Learn about the mission and team behind BioArtLab.",
  },
};

export default function AboutPage() {
  return (
    <main className="min-h-screen pt-32 pb-24" style={{ background: "var(--bg-panel)", color: "var(--text-primary)" }}>
      <div className="container-base max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
        <h1 className="text-4xl font-bold font-heading mb-6">About BioArtLab</h1>
        <p className="text-xl mb-12" style={{ color: "var(--text-secondary)" }}>
          Empowering researchers, educators, and students to communicate science visually.
        </p>
        
        <div className="prose prose-invert max-w-none text-left">
          <h2 className="text-2xl font-bold mt-8 mb-4">Our Mission</h2>
          <p className="mb-4 leading-relaxed" style={{ color: "var(--text-secondary)" }}>
            BioArtLab was founded on a simple principle: scientific communication shouldn't be limited by design skills. 
            We believe that every researcher deserves access to premium, scientifically accurate tools to build figures 
            for publications, presentations, and grant proposals.
          </p>
          <p className="mb-4 leading-relaxed" style={{ color: "var(--text-secondary)" }}>
            Our platform bridges the gap between raw data and beautiful, understandable visual communication.
          </p>
        </div>
      </div>
    </main>
  );
}
