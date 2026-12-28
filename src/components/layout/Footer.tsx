"use client";

import Link from "next/link";
import { useState } from "react";
import { useLanguage } from "@/lib/i18n/context";
import { CLUB_LINKS, toMailtoHref } from "@/lib/club-links";
import { EagleMark, TriangleBullet } from "@/components/ui/Marks";

export function Footer() {
  const { locale, setLocale, t, pick } = useLanguage();
  const [showTakedown, setShowTakedown] = useState(false);

  return (
    <footer className="relative overflow-hidden rounded-[12px] border border-black/30 bg-[#0C1013] px-5 py-12 text-[#F4F0E8] shadow-[0_24px_60px_rgba(0,0,0,0.45)] md:px-10 md:py-14">
      <div className="w-full space-y-10">
        {/* Top Row: Poster Brand + Links + Socials */}
        <div className="grid gap-10 lg:grid-cols-12 lg:items-start">
          {/* Brand Lockup */}
          <div className="space-y-4 lg:col-span-5">
            <div className="flex items-center gap-3.5">
              <div className="flex h-14 w-14 items-center justify-center rounded-xl border border-[#F4F0E8]/20 bg-[#15181C] p-1.5">
                <img src="/esc-logo.svg" alt="ESC Logo" className="h-full w-auto object-contain" />
              </div>
              <div>
                <p className="font-anton text-3xl uppercase leading-none tracking-wide text-[#E02722] sm:text-4xl">
                  ENSIAS Sports Club
                </p>
                <p className="mt-1 font-display text-xs font-extrabold uppercase tracking-[0.24em] text-[#F4F0E8]/70">
                  ENSIAS T3ICH · RABAT · EST. 2020
                </p>
              </div>
            </div>
            <p className="max-w-md text-sm leading-relaxed text-[#F4F0E8]/75">
              {t.footer.location}
            </p>
            <div className="inline-block -rotate-2 border-2 border-[#E02722] px-3 py-1 font-marker text-xs uppercase tracking-wider text-[#F4F0E8]">
              {pick("Depuis 2020", "Since 2020")}
            </div>
          </div>

          {/* Quick Navigation Links */}
          <div className="grid grid-cols-2 gap-x-6 gap-y-2.5 sm:grid-cols-3 lg:col-span-4">
            {[
              { href: "/play", label: t.nav.play },
              { href: "/this-week", label: t.nav.week },
              { href: "/results", label: t.nav.results },
              { href: "/teams", label: t.nav.teams },
              { href: "/board", label: t.nav.board },
              { href: "/hall-of-fame", label: t.nav.hall },
              { href: "/quiz", label: t.nav.quiz },
              { href: "/vote", label: t.nav.vote },
              { href: "/live", label: t.nav.live },
              { href: "/wrapped", label: t.nav.wrapped },
              { href: "/map", label: t.nav.map },
              { href: "/gallery", label: t.nav.gallery },
              { href: "/articles", label: t.nav.articles },
              { href: "/kits", label: t.nav.kits },
              { href: "/sponsors", label: t.nav.sponsors },
            ].map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="font-display text-xs font-extrabold uppercase tracking-[0.14em] text-[#F4F0E8]/75 transition-colors hover:text-[#E02722]"
              >
                {item.label}
              </Link>
            ))}
            <Link
              href="/join"
              className="font-display text-xs font-black uppercase tracking-[0.14em] text-[#E02722] hover:text-[#F4F0E8]"
            >
              {t.nav.join} →
            </Link>
          </div>

          {/* Single Socials + Language + Takedown */}
          <div className="space-y-4 lg:col-span-3">
            <div className="font-display text-xs font-extrabold uppercase tracking-[0.22em] text-[#E02722]">
              {pick("Suivre le club", "Follow ESC")}
            </div>
            <div className="flex flex-wrap gap-2.5">
              <a
                href={CLUB_LINKS.instagram}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-full bg-[#E02722] px-4 py-2 font-display text-xs font-black uppercase tracking-wider text-[#F4F0E8] transition-colors hover:bg-[#F4F0E8] hover:text-[#0C1013]"
              >
                <span>{t.footer.instagram}</span>
                <span aria-hidden="true">↗</span>
              </a>
              <a
                href={CLUB_LINKS.linkedin}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-full border-2 border-[#F4F0E8]/40 px-4 py-2 font-display text-xs font-black uppercase tracking-wider text-[#F4F0E8] transition-colors hover:border-[#E02722] hover:bg-[#E02722]"
              >
                <span>LinkedIn</span>
                <span aria-hidden="true">↗</span>
              </a>
              <button
                type="button"
                onClick={() => setLocale(locale === "fr" ? "en" : "fr")}
                className="rounded-full border border-[#F4F0E8]/25 bg-[#15181C] px-3.5 py-2 font-display text-xs font-bold uppercase tracking-wider text-[#F4F0E8]/80 hover:border-[#E02722] hover:text-[#F4F0E8]"
              >
                {locale === "fr" ? "English" : "Français"}
              </button>
            </div>

            <div className="pt-1">
              <button
                type="button"
                onClick={() => setShowTakedown((v) => !v)}
                className="text-left text-xs font-semibold underline decoration-[#E02722] underline-offset-4 text-[#F4F0E8]/85 hover:text-[#E02722]"
              >
                {t.footer.takedown}
              </button>
              {showTakedown && (
                <div className="mt-2.5 rounded-lg border border-[#F4F0E8]/20 bg-[#15181C] p-3 text-xs leading-relaxed text-[#F4F0E8]/75">
                  <p>{t.footer.takedownBody}</p>
                  <Link
                    href="/join"
                    className="mt-2 inline-block font-bold text-[#E02722] underline"
                  >
                    {pick("Nous écrire →", "Contact us →")}
                  </Link>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Contact Us Strip — Bold Paper Poster Cards */}
        <div className="border-t border-[#F4F0E8]/15 pt-8">
          <div className="mb-4 flex items-center gap-2 font-display text-xs font-extrabold tracking-[0.22em] uppercase text-[#E02722]">
            <TriangleBullet className="h-2.5 w-2.5" />
            <span>{pick("CONTACTEZ-NOUS", "CONTACT US")}</span>
          </div>

          <div className="grid gap-5 md:grid-cols-2">
            <div className="rounded-[10px] border-2 border-[#0C1013] bg-[#F4F0E8] p-5 text-[#0C1013] shadow-[5px_5px_0_#E02722]">
              <div className="font-display text-xs font-black tracking-[0.18em] uppercase text-[#E02722]">
                {pick("Email Officiel du Club", "Official Club Email")}
              </div>
              <p className="mt-1 font-anton text-2xl uppercase">ENSIAS Sports Club</p>
              <a
                href={toMailtoHref(CLUB_LINKS.clubEmail)}
                className="mt-1 inline-block text-sm font-semibold text-[#0C1013]/85 underline decoration-[#E02722] underline-offset-4 hover:text-[#E02722]"
              >
                {CLUB_LINKS.clubEmail}
              </a>
            </div>

            <div className="rounded-[10px] border-2 border-[#0C1013] bg-[#F4F0E8] p-5 text-[#0C1013] shadow-[5px_5px_0_#E02722]">
              <div className="font-display text-xs font-black tracking-[0.18em] uppercase text-[#E02722]">
                {pick("Trouver les terrains", "Find the courts")}
              </div>
              <p className="mt-1.5 text-sm leading-relaxed text-[#0C1013]/85">
                {t.footer.directions}
              </p>
            </div>
          </div>
        </div>

        {/* Eagle Sign-Off */}
        <div className="flex flex-col items-start justify-between gap-4 border-t border-[#F4F0E8]/15 pt-6 sm:flex-row sm:items-center">
          <div className="flex items-center gap-3">
            <EagleMark className="h-6 w-7" />
            <span className="font-sans text-sm font-medium text-[#F4F0E8] sm:text-base">
              {t.footer.signoff}
            </span>
          </div>
          <span className="font-display text-xs font-bold uppercase tracking-[0.18em] text-[#F4F0E8]/60">
            © 2020–2026 ENSIAS Sports Club
          </span>
        </div>
      </div>
    </footer>
  );
}
