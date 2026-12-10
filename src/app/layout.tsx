import type { Metadata } from "next";
import { Barlow_Condensed, IBM_Plex_Sans } from "next/font/google";
import "./globals.css";
import { LanguageProvider } from "@/lib/i18n/context";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { EagleCursor } from "@/components/layout/EagleCursor";

const barlowCondensed = Barlow_Condensed({
  subsets: ["latin"],
  weight: ["700", "800", "900"],
  style: ["normal", "italic"],
  variable: "--font-barlow-condensed",
  display: "swap",
});

const ibmPlexSans = IBM_Plex_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-ibm-plex-sans",
  display: "swap",
});

export const metadata: Metadata = {
  title: "ENSIAS Sports Club (ESC) — ENSIAS 3ACHT",
  description:
    "Club sportif étudiant de l'ENSIAS à Rabat, fondé en 2020. 8 disciplines, équipes école et terrain extérieur toujours vivant.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="fr" className={`${barlowCondensed.variable} ${ibmPlexSans.variable}`}>
      <body className="min-h-screen bg-[#0B0B0C] text-[#F3EFE6] antialiased selection:bg-[#AF0305] selection:text-[#F3EFE6]">
        <LanguageProvider>
          <div className="poster-grain pointer-events-none fixed inset-0 z-[1] opacity-60" aria-hidden="true" />
          <EagleCursor />
          <div className="relative z-10 flex min-h-screen flex-col">
            <Navbar />
            <main className="flex-1">{children}</main>
            <Footer />
          </div>
        </LanguageProvider>
      </body>
    </html>
  );
}
