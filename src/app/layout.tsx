import type { Metadata } from "next";
import { Anton, Barlow_Condensed, IBM_Plex_Sans, Permanent_Marker } from "next/font/google";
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

const anton = Anton({
  subsets: ["latin"],
  weight: ["400"],
  variable: "--font-anton",
  display: "swap",
});

const permanentMarker = Permanent_Marker({
  subsets: ["latin"],
  weight: ["400"],
  variable: "--font-permanent-marker",
  display: "swap",
});

export const metadata: Metadata = {
  title: "ENSIAS Sports Club (ESC) — ENSIAS T3ICH",
  description:
    "Club sportif étudiant de l'ENSIAS à Rabat, fondé en 2020. 8 disciplines, équipes école et terrain extérieur toujours vivant.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${barlowCondensed.variable} ${ibmPlexSans.variable} ${anton.variable} ${permanentMarker.variable}`}
    >
      <body className="min-h-screen text-[#F4F0E8] antialiased selection:bg-[#E02722] selection:text-[#F4F0E8]">
        <LanguageProvider>
          <div className="poster-grain pointer-events-none fixed inset-0 z-[1] opacity-30" aria-hidden="true" />
          <EagleCursor />
          <div className="relative z-10 flex min-h-screen flex-col gap-3 p-2 sm:gap-4 sm:p-3 md:gap-4 md:p-4">
            <Navbar />
            <main className="flex-1 space-y-3 sm:space-y-4 md:space-y-4">{children}</main>
            <Footer />
          </div>
        </LanguageProvider>
      </body>
    </html>
  );
}
