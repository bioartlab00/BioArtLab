import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Privacy Policy | BioArtLab",
  description: "Learn how BioArtLab collects, uses, and protects your personal information.",
  openGraph: {
    title: "Privacy Policy | BioArtLab",
    description: "Learn how BioArtLab collects, uses, and protects your personal information.",
  },
};

export default function PrivacyPage() {
  return (
    <main className="min-h-screen pt-32 pb-24" style={{ background: "var(--bg-panel)", color: "var(--text-primary)" }}>
      <div className="container-base max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <h1 className="text-4xl font-bold font-heading mb-6">Privacy Policy</h1>
        <p className="text-sm mb-12" style={{ color: "var(--text-secondary)" }}>Last updated: {new Date().toLocaleDateString()}</p>
        
        <div className="prose prose-invert max-w-none prose-a:text-[var(--green-500)] hover:prose-a:text-[var(--green-400)]">
          <h2 className="text-2xl font-bold mt-8 mb-4">1. Information We Collect</h2>
          <p className="mb-4 leading-relaxed" style={{ color: "var(--text-secondary)" }}>
            We collect information you provide directly to us when you create an account, subscribe to our newsletter, 
            or communicate with us. This may include your name, email address, institutional affiliation, and any 
            diagrams, notes, or files you upload to our platform.
          </p>

          <h2 className="text-2xl font-bold mt-8 mb-4">2. How We Use Your Information</h2>
          <p className="mb-4 leading-relaxed" style={{ color: "var(--text-secondary)" }}>
            We use the information we collect to operate and improve BioArtLab, personalize your experience, 
            and communicate with you about product updates and scientific opportunities. We do not sell your personal data.
          </p>

          <h2 className="text-2xl font-bold mt-8 mb-4">3. Data Storage and Security</h2>
          <p className="mb-4 leading-relaxed" style={{ color: "var(--text-secondary)" }}>
            Your scientific diagrams and notes are securely stored. We use industry-standard encryption to protect 
            your data both in transit and at rest.
          </p>

          <h2 className="text-2xl font-bold mt-8 mb-4">4. Your Rights</h2>
          <p className="mb-4 leading-relaxed" style={{ color: "var(--text-secondary)" }}>
            You have the right to access, correct, or delete your personal data at any time. You can manage these 
            preferences from your account settings or by contacting our support team.
          </p>

          <h2 className="text-2xl font-bold mt-8 mb-4">5. Contact Us</h2>
          <p className="mb-4 leading-relaxed" style={{ color: "var(--text-secondary)" }}>
            If you have any questions about this Privacy Policy, please contact us at privacy@bioartlabs.com.
          </p>
        </div>
      </div>
    </main>
  );
}
