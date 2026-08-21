import type { Metadata } from "next";
import { Plus_Jakarta_Sans, Caveat, Inter } from "next/font/google";
import "./globals.css";

// ─── Display / Heading Font: Plus Jakarta Sans ────────────────────────────────
// High-character, punchy geometric modern font with strong personality.
const plusJakartaSans = Plus_Jakarta_Sans({
  variable: "--font-display",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
});

// ─── Handwritten / Accent Font: Caveat ───────────────────────────────────────
// Natural hand-lettered style for key word emphasis in headlines.
const caveat = Caveat({
  variable: "--font-handwritten",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

// ─── Body Font: Inter ─────────────────────────────────────────────────────────
// Clean, highly legible text for body copy and UI details.
const inter = Inter({
  variable: "--font-body",
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700"],
});

export const metadata: Metadata = {
  title: "Universitas Ciputra Debate Society | UCDS",
  description:
    "Portal resmi Universitas Ciputra Debate Society (UCDS) — Tempat Argumen Berbicara. Aktivitas, prestasi, event, sumber belajar, dan cara bergabung.",
  icons: {
    icon: "/images/Logo UCDS 2027.png",
    shortcut: "/images/Logo UCDS 2027.png",
    apple: "/images/Logo UCDS 2027.png",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="id"
      className={`${plusJakartaSans.variable} ${caveat.variable} ${inter.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-bg-main text-fg-primary font-body">
        {children}
      </body>
    </html>
  );
}
