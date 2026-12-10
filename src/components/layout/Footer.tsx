"use client";

import Link from "next/link";
import { useState } from "react";
import { useLanguage } from "@/lib/i18n/context";
import { EagleMark, RubberStamp, TriangleBullet } from "@/components/ui/Marks";

export function Footer() {
  const { locale, setLocale, t } = useLanguage();
  const [showTakedown, setShowTakedown] = useState(false);

  const igUrl =
    process.env.NEXT_PUBLIC_CLUB_INSTAGRAM || "https://www.instagram.com/ensias_sports_club/";

  return (
    <footer className="relative border-t border-[#262523] bg-[#0B0B0C] pt-14 pb-10">
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <div className="grid gap-10 md:grid-cols-12">
          {/* Brand + Eagle Sign-off */}
          <div className="md:col-span-5 space-y-4">
            <div className="flex items-center gap-3">
              <img src="/esc-logo.svg" alt="ESC Logo" className="h-12 w-auto" />
              <div>
                <p className="font-display text-2xl font-black italic tracking-wide uppercase text-[#F3EFE6]">
                  ENSIAS SPORTS CLUB
                </p>
                <p className="text-xs tracking-widest uppercase text-[#A8A298]">
                  ENSIAS 3ACHT • RABAT
                </p>
              </div>
            </div>
            <p className="max-w-sm text-sm leading-relaxed text-[#A8A298]">{t.footer.location}</p>
            <RubberStamp text="SINCE 2020" />
          </div>

          {/* Quick Links */}
          <div className="md:col-span-4 grid grid-cols-2 gap-3 text-xs uppercase tracking-wider">
            <Link href="/play" className="text-[#A8A298] hover:text-[#F3EFE6]">
              {t.nav.play}
            </Link>
            <Link href="/this-week" className="text-[#A8A298] hover:text-[#F3EFE6]">
              {t.nav.week}
            </Link>
            <Link href="/results" className="text-[#A8A298] hover:text-[#F3EFE6]">
              {t.nav.results}
            </Link>
            <Link href="/teams" className="text-[#A8A298] hover:text-[#F3EFE6]">
              {t.nav.teams}
            </Link>
            <Link href="/hall-of-fame" className="text-[#A8A298] hover:text-[#F3EFE6]">
              {t.nav.hall}
            </Link>
            <Link href="/map" className="text-[#A8A298] hover:text-[#F3EFE6]">
              {t.nav.map}
            </Link>
            <Link href="/posters" className="text-[#A8A298] hover:text-[#F3EFE6]">
              {t.nav.posters}
            </Link>
            <Link href="/gallery" className="text-[#A8A298] hover:text-[#F3EFE6]">
              {t.nav.gallery}
            </Link>
            <Link href="/sponsors" className="text-[#A8A298] hover:text-[#F3EFE6]">
              {t.nav.sponsors}
            </Link>
            <Link href="/join" className="text-[#AF0305] font-bold hover:text-[#D61F22]">
              {t.nav.join}
            </Link>
          </div>

          {/* Actions & Photo Consent */}
          <div className="md:col-span-3 space-y-4">
            <div className="flex flex-wrap gap-2">
              <a
                href={igUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 border border-[#262523] bg-[#151517] px-3.5 py-2 text-xs font-semibold uppercase tracking-wider text-[#F3EFE6] hover:border-[#AF0305]"
              >
                <TriangleBullet className="w-2 h-2 text-[#AF0305]" />
                <span>{t.footer.instagram}</span>
              </a>
              <button
                type="button"
                onClick={() => setLocale(locale === "fr" ? "en" : "fr")}
                className="border border-[#262523] bg-[#151517] px-3 py-2 text-xs font-semibold uppercase tracking-wider text-[#A8A298] hover:text-[#F3EFE6]"
              >
                {locale === "fr" ? "English" : "Français"}
              </button>
            </div>

            <div>
              <button
                type="button"
                onClick={() => setShowTakedown((v) => !v)}
                className="text-left text-xs font-medium underline decoration-[#AF0305] underline-offset-4 text-[#F3EFE6] hover:text-[#AF0305]"
              >
                {t.footer.takedown}
              </button>
              {showTakedown && (
                <div className="mt-2 border border-[#262523] bg-[#151517] p-3 text-xs leading-relaxed text-[#A8A298]">
                  <p>{t.footer.takedownBody}</p>
                  <Link
                    href="/join"
                    className="mt-2 inline-block font-semibold text-[#AF0305] underline"
                  >
                    {locale === "fr" ? "Nous écrire →" : "Contact us →"}
                  </Link>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Eagle sign-off */}
        <div className="mt-12 flex flex-col items-start justify-between gap-4 border-t border-[#262523] pt-6 sm:flex-row sm:items-center">
          <div className="flex items-center gap-3">
            <EagleMark className="h-6 w-7" />
            <span className="font-display text-sm font-bold italic tracking-wider uppercase text-[#F3EFE6]">
              {t.footer.signoff}
            </span>
          </div>
          <div className="flex items-center gap-4 text-xs text-[#A8A298]">
            <Link href="/admin" className="hover:text-[#F3EFE6]">
              /admin
            </Link>
            <span>© 2020–2026 ENSIAS Sports Club</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
