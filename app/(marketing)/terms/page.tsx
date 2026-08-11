import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Terms of Service | BioArtLab",
  description: "Read the Terms of Service for using BioArtLab.",
  openGraph: {
    title: "Terms of Service | BioArtLab",
    description: "Read the Terms of Service for using BioArtLab.",
  },
};

export default function TermsPage() {
  return (
    <main className="min-h-screen pt-32 pb-24" style={{ background: "var(--bg-panel)", color: "var(--text-primary)" }}>
      <div className="container-base max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <h1 className="text-4xl font-bold font-heading mb-6">Terms of Service</h1>
        <p className="text-sm mb-12" style={{ color: "var(--text-secondary)" }}>Last updated: {new Date().toLocaleDateString()}</p>
        
        <div className="prose prose-invert max-w-none prose-a:text-[var(--green-500)] hover:prose-a:text-[var(--green-400)]">
          <h2 className="text-2xl font-bold mt-8 mb-4">1. Acceptance of Terms</h2>
          <p className="mb-4 leading-relaxed" style={{ color: "var(--text-secondary)" }}>
            By accessing or using BioArtLab, you agree to be bound by these Terms of Service. If you disagree 
            with any part of the terms, you may not access the service.
          </p>

          <h2 className="text-2xl font-bold mt-8 mb-4">2. Use License</h2>
          <p className="mb-4 leading-relaxed" style={{ color: "var(--text-secondary)" }}>
            Permission is granted to temporarily download one copy of the materials (information or software) on 
            BioArtLab for personal, non-commercial transitory viewing only. This is the grant of a license, 
            not a transfer of title.
          </p>

          <h2 className="text-2xl font-bold mt-8 mb-4">3. User Content</h2>
          <p className="mb-4 leading-relaxed" style={{ color: "var(--text-secondary)" }}>
            You retain all rights to the scientific diagrams, notes, and other content you create or upload to 
            BioArtLab. By using our service, you grant us a license to host and display this content solely for 
            the purpose of providing the service to you.
          </p>

          <h2 className="text-2xl font-bold mt-8 mb-4">4. Limitations</h2>
          <p className="mb-4 leading-relaxed" style={{ color: "var(--text-secondary)" }}>
            In no event shall BioArtLab or its suppliers be liable for any damages (including, without limitation, 
            damages for loss of data or profit, or due to business interruption) arising out of the use or inability 
            to use the materials on BioArtLab's website.
          </p>

          <h2 className="text-2xl font-bold mt-8 mb-4">5. Revisions and Errata</h2>
          <p className="mb-4 leading-relaxed" style={{ color: "var(--text-secondary)" }}>
            The materials appearing on BioArtLab's website could include technical, typographical, or photographic errors. 
            BioArtLab does not warrant that any of the materials on its website are accurate, complete, or current.
          </p>
        </div>
      </div>
    </main>
  );
}
