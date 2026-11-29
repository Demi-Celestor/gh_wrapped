import type { Metadata, Viewport } from "next";
import { Space_Grotesk, JetBrains_Mono, Archivo_Black } from "next/font/google";
import { Analytics } from "@vercel/analytics/react";
import { SITE } from "@/lib/site";
import "./globals.css";

// Two families, three roles: expressive display, ultra-heavy slam
// face for tier names, and mono for code accents.
const display = Space_Grotesk({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-space-grotesk",
  display: "swap",
});

const slam = Archivo_Black({
  subsets: ["latin"],
  weight: "400",
  variable: "--font-archivo-black",
  display: "swap",
});

const mono = JetBrains_Mono({
  subsets: ["latin"],
  weight: ["400", "500", "700"],
  variable: "--font-jetbrains",
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: `${SITE.name} — ${SITE.tagline}`,
    template: `%s · ${SITE.name}`,
  },
  description:
    "Type any GitHub username and watch a cinematic story of their coding year — contributions, streaks, languages, and a developer personality with an attitude.",
  metadataBase: new URL(SITE.url),
  authors: [{ name: SITE.author, url: SITE.github }],
  creator: SITE.author,
  openGraph: {
    siteName: SITE.name,
    type: "website",
    title: `${SITE.name} — ${SITE.tagline}`,
    description: "Your year in code, as a story you can share.",
  },
  twitter: { card: "summary_large_image" },
};

export const viewport: Viewport = {
  themeColor: "#0d1117",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html
      lang="en"
      className={`${display.variable} ${mono.variable} ${slam.variable}`}
    >
      <body className="min-h-dvh bg-ink font-sans text-fg antialiased">
        {children}
        <Analytics />
      </body>
    </html>
  );
}
