import type { Metadata } from "next";
import { Plus_Jakarta_Sans, BioRhyme, JetBrains_Mono } from "next/font/google";
import { GlobalCanvas } from "@/components/canvas/GlobalCanvas";
import { Navbar } from "@/components/ui/Navbar";
import { ConditionalShell } from "@/components/ui/ConditionalShell";
import { Analytics } from "@vercel/analytics/react";
import "./globals.css";

const jakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-jakarta",
  display: "swap",
  weight: ["300", "400", "500", "600", "700", "800"],
});

const biorhyme = BioRhyme({
  subsets: ["latin"],
  variable: "--font-biorhyme",
  display: "swap",
  weight: ["400", "700", "800"],
});

const jetbrains = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-mono",
  display: "swap",
  weight: ["400", "500"],
});

export const metadata: Metadata = {
  metadataBase: new URL("https://bioartlabs.com"),
  title: {
    default: "BioArtLab — Free Biology Figure Maker, Canvas & Study Notes",
    template: "%s | BioArtLab",
  },
  description:
    "Create publication-ready scientific diagrams, explore 2,700+ biology icons on an infinite canvas, and study curated biology notes across 12 disciplines — completely free.",
  keywords: [
    "BioArtLab",
    "BioRender alternative free",
    "biology diagram maker",
    "life science figure maker",
    "scientific figure software",
    "scientific canvas",
    "biology notes",
    "biology study notes",
    "molecular biology diagrams",
    "science illustration tool",
  ],
  authors: [{ name: "BioArtLab", url: "https://bioartlabs.com" }],
  creator: "BioArtLab",
  publisher: "BioArtLab",
  alternates: {
    canonical: "/",
  },
  openGraph: {
    type: "website",
    locale: "en_US",
    url: "https://bioartlabs.com",
    siteName: "BioArtLab",
    title: "BioArtLab — Free Biology Figure Maker, Canvas & Study Notes",
    description:
      "Create publication-ready scientific figures with 2,700+ BioIcons, interactive biology notes, and instant PNG/PDF/PPTX export.",
    images: [
      {
        url: "/Logo/BioArtlab.png",
        width: 1200,
        height: 630,
        alt: "BioArtLab — Where Biology Meets Art",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "BioArtLab — Free Biology Figure Maker & Study Notes",
    description:
      "Build publication-ready biology diagrams on an infinite canvas and export notes to PDF & PowerPoint — free.",
    images: ["/Logo/BioArtlab.png"],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-video-preview": -1,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
  verification: process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION
    ? { google: process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION }
    : undefined,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${jakarta.variable} ${biorhyme.variable} ${jetbrains.variable}`}
      suppressHydrationWarning
      data-scroll-behavior="smooth"
    >
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html: `
              try {
                if (localStorage.theme === 'dark') {
                  document.documentElement.classList.add('dark')
                } else {
                  document.documentElement.classList.remove('dark')
                }
              } catch (_) {}
            `,
          }}
        />
      </head>
      <body>
        <ConditionalShell>
          <Navbar />
        </ConditionalShell>
        {children}
        <ConditionalShell>
          <GlobalCanvas />
        </ConditionalShell>
        <Analytics />
      </body>
    </html>
  );
}