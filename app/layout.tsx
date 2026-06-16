import type { Metadata } from "next";
import { Plus_Jakarta_Sans, BioRhyme, JetBrains_Mono } from "next/font/google";
import { GlobalCanvas } from "@/components/canvas/GlobalCanvas";
import { Navbar } from "@/components/ui/Navbar";
import { ConditionalShell } from "@/components/ui/ConditionalShell";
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
  title: {
    default: "BioArtLab — Where Biology Meets Art",
    template: "%s | BioArtLab",
  },
  description:
    "Premium life science workspace for researchers and students. Curated biology notes, interactive figure builder, and a global canvas — all in one place.",
  keywords: [
    "biology notes",
    "life science figure maker",
    "biology diagram tool",
    "science canvas",
    "BioArtLab",
  ],
  authors: [{ name: "BioArtLab" }],
  openGraph: {
    type: "website",
    locale: "en_US",
    siteName: "BioArtLab",
    title: "BioArtLab — Where Biology Meets Art",
    description:
      "Premium life science workspace for researchers and students.",
  },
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
                if (localStorage.theme === 'dark' || (!('theme' in localStorage) && window.matchMedia('(prefers-color-scheme: dark)').matches)) {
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
      </body>
    </html>
  );
}