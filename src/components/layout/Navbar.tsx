"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { useLanguage } from "@/lib/i18n/context";
import { TriangleBullet } from "@/components/ui/Marks";

export function Navbar() {
  const { locale, toggleLocale, t, pick } = useLanguage();
  const pathname = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);

  const centerLinks = [
    { href: "/play", label: t.nav.play },
    { href: "/this-week", label: t.nav.week },
    { href: "/results", label: t.nav.results },
    { href: "/teams", label: t.nav.teams },
  ];

  const drawerLinks = [
    ...centerLinks,
    { href: "/board", label: t.nav.board },
    { href: "/articles", label: t.nav.articles },
    { href: "/kits", label: t.nav.kits },
    { href: "/hall-of-fame", label: t.nav.hall },
    { href: "/quiz", label: t.nav.quiz },
    { href: "/vote", label: t.nav.vote },
    { href: "/live", label: t.nav.live },
    { href: "/wrapped", label: t.nav.wrapped },
    { href: "/map", label: t.nav.map },
    { href: "/gallery", label: t.nav.gallery },
    { href: "/sponsors", label: t.nav.sponsors },
  ];

  return (
    <header className="sticky top-3 z-50 overflow-hidden rounded-[12px] border border-black/30 bg-[#0C1013]/95 shadow-[0_14px_34px_rgba(0,0,0,0.45)] backdrop-blur-md md:top-5">
      <div className="flex items-center justify-between gap-4 border-b border-[#F4F0E8]/10 px-4 py-3 sm:px-6 md:px-9 md:py-3.5">
        {/* Left: Framed Official ESC Logo + Brand Lockup */}
        <Link
          href="/"
          onClick={() => setMenuOpen(false)}
          className="group inline-flex shrink-0 items-center gap-3 text-[#F4F0E8] transition-opacity hover:opacity-90"
        >
          <div className="flex h-10 w-10 items-center justify-center rounded-lg border border-[#F4F0E8]/20 bg-[#15181C] p-1 md:h-11 md:w-11">
            <img
              src="/esc-logo.svg"
              alt="ENSIAS Sports Club"
              className="h-full w-auto object-contain"
            />
          </div>
          <div className="flex flex-col leading-none">
            <span className="whitespace-nowrap font-display text-lg font-black italic uppercase tracking-[0.06em] text-[#F4F0E8] md:text-xl">
              ENSIAS Sports Club
            </span>
            <span className="mt-0.5 text-[10px] font-bold uppercase tracking-[0.22em] text-[#E02722]">
              {pick("Rabat · Depuis 2020", "Rabat · Est. 2020")}
            </span>
          </div>
        </Link>

        {/* Center / Right Desktop Nav */}
        <nav aria-label="Primary navigation" className="hidden items-center gap-1.5 lg:flex">
          {centerLinks.map((item) => {
            const active = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`rounded-md px-3.5 py-2 font-display text-sm font-extrabold uppercase tracking-[0.12em] transition-colors ${
                  active
                    ? "bg-[#E02722] text-[#F4F0E8]"
                    : "text-[#F4F0E8]/90 hover:bg-[#F4F0E8]/10 hover:text-[#F4F0E8]"
                }`}
              >
                {item.label}
              </Link>
            );
          })}
          <button
            type="button"
            onClick={() => setMenuOpen((v) => !v)}
            aria-expanded={menuOpen}
            className={`rounded-md px-3.5 py-2 font-display text-sm font-extrabold uppercase tracking-[0.12em] transition-colors ${
              menuOpen
                ? "bg-[#F4F0E8] text-[#0C1013]"
                : "text-[#F4F0E8]/85 hover:bg-[#F4F0E8]/10 hover:text-[#F4F0E8]"
            }`}
          >
            {t.nav.more} {menuOpen ? "−" : "+"}
          </button>
        </nav>

        {/* Right: Language Switch + Red Join CTA + Mobile Menu */}
        <div className="flex items-center gap-2 sm:gap-2.5">
          <button
            type="button"
            onClick={toggleLocale}
            aria-label="Switch language between French and English"
            className="inline-flex h-10 items-center rounded-md border border-[#F4F0E8]/25 bg-[#15181C]/80 px-2.5 text-[11px] font-bold uppercase tracking-wider text-[#F4F0E8] transition-colors hover:border-[#E02722]"
          >
            <span className={locale === "fr" ? "text-[#E02722]" : "text-[#F4F0E8]/60"}>FR</span>
            <span className="mx-1 text-[#F4F0E8]/30">/</span>
            <span className={locale === "en" ? "text-[#E02722]" : "text-[#F4F0E8]/60"}>EN</span>
          </button>

          <Link
            href="/join"
            className="hidden sm:inline-flex items-center gap-1.5 rounded-full bg-[#E02722] px-5 py-2.5 font-display text-sm font-black uppercase tracking-[0.12em] text-[#F4F0E8] transition-colors hover:bg-[#F4F0E8] hover:text-[#0C1013]"
          >
            <span>{t.nav.join}</span>
            <span aria-hidden="true">→</span>
          </Link>

          <button
            type="button"
            onClick={() => setMenuOpen((v) => !v)}
            aria-label={menuOpen ? "Close menu" : "Open menu"}
            aria-expanded={menuOpen}
            className="inline-flex h-10 items-center gap-2 rounded-md border border-[#F4F0E8]/30 bg-[#15181C] px-3.5 text-xs font-bold uppercase tracking-wider text-[#F4F0E8] lg:hidden"
          >
            <TriangleBullet
              className={`h-2 w-2 text-[#E02722] transition-transform ${
                menuOpen ? "rotate-180" : ""
              }`}
            />
            <span>{menuOpen ? "Close" : "Menu"}</span>
          </button>
        </div>
      </div>

      {/* Expandable Drawer exposing ALL pages on desktop & mobile */}
      {menuOpen && (
        <div className="bg-[#0C1013] px-4 py-5 sm:px-6 md:px-9">
          <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 md:grid-cols-5">
            {drawerLinks.map((link) => {
              const active = pathname === link.href;
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={() => setMenuOpen(false)}
                  className={`flex items-center gap-2 rounded-md border px-3.5 py-2.5 font-display text-xs font-extrabold uppercase tracking-wider transition-colors ${
                    active
                      ? "border-[#E02722] bg-[#E02722] text-[#F4F0E8]"
                      : "border-[#F4F0E8]/15 bg-[#15181C] text-[#F4F0E8]/85 hover:border-[#E02722] hover:text-[#F4F0E8]"
                  }`}
                >
                  <TriangleBullet className="h-2 w-2 text-[#E02722]" />
                  <span>{link.label}</span>
                </Link>
              );
            })}
            <Link
              href="/join"
              onClick={() => setMenuOpen(false)}
              className="flex items-center justify-center rounded-md bg-[#E02722] px-3.5 py-2.5 font-display text-xs font-black uppercase tracking-wider text-[#F4F0E8] sm:hidden"
            >
              {t.nav.join} →
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}
