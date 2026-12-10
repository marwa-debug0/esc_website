"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { useLanguage } from "@/lib/i18n/context";
import { TriangleBullet } from "@/components/ui/Marks";

export function Navbar() {
  const { locale, toggleLocale, t } = useLanguage();
  const pathname = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);

  const primaryLinks = [
    { href: "/play", label: t.nav.play },
    { href: "/this-week", label: t.nav.week },
    { href: "/results", label: t.nav.results },
    { href: "/teams", label: t.nav.teams },
    { href: "/board", label: t.nav.board },
  ];

  const secondaryLinks = [
    { href: "/hall-of-fame", label: t.nav.hall },
    { href: "/map", label: t.nav.map },
    { href: "/posters", label: t.nav.posters },
    { href: "/gallery", label: t.nav.gallery },
    { href: "/sponsors", label: t.nav.sponsors },
    { href: "/admin", label: t.nav.admin },
  ];

  const allLinks = [...primaryLinks, ...secondaryLinks];

  return (
    <header className="sticky top-0 z-50 border-b border-[#262523] bg-[#0B0B0C]/95 backdrop-blur-sm">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-3 px-4 sm:px-6">
        {/* Left: dot-separated nav on desktop */}
        <nav aria-label="Primary navigation" className="hidden items-center gap-3 lg:flex">
          {primaryLinks.map((item) => {
            const active = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`group flex items-center gap-1.5 text-xs font-medium tracking-wider uppercase transition-colors ${
                  active ? "text-[#F3EFE6]" : "text-[#A8A298] hover:text-[#F3EFE6]"
                }`}
              >
                <span
                  className={`inline-block h-1.5 w-1.5 rounded-full transition-colors ${
                    active ? "bg-[#AF0305]" : "bg-[#A8A298]/60 group-hover:bg-[#F3EFE6]"
                  }`}
                />
                <span>{item.label}</span>
              </Link>
            );
          })}
          <div className="relative group">
            <button
              type="button"
              onClick={() => setMenuOpen((v) => !v)}
              aria-expanded={menuOpen}
              className="flex items-center gap-1 text-xs font-medium tracking-wider uppercase text-[#A8A298] hover:text-[#F3EFE6]"
            >
              <span className="inline-block h-1.5 w-1.5 rounded-full bg-[#A8A298]/60" />
              <span>{t.nav.more}</span>
            </button>
          </div>
        </nav>

        {/* Mobile menu button */}
        <button
          type="button"
          onClick={() => setMenuOpen((v) => !v)}
          aria-label={menuOpen ? "Close menu" : "Open menu"}
          aria-expanded={menuOpen}
          className="flex h-10 items-center gap-2 border border-[#262523] px-3 text-xs font-semibold uppercase tracking-wider text-[#F3EFE6] lg:hidden"
        >
          <TriangleBullet className={`w-2.5 h-2.5 text-[#AF0305] transition-transform ${menuOpen ? "rotate-180" : ""}`} />
          <span>{menuOpen ? "Close" : "Menu"}</span>
        </button>

        {/* Center: Official ESC Logo */}
        <Link
          href="/"
          aria-label="ENSIAS Sports Club Home"
          className="flex items-center gap-2.5 shrink-0"
          onClick={() => setMenuOpen(false)}
        >
          <img
            src="/esc-logo.svg"
            alt="ENSIAS Sports Club"
            className="h-9 w-auto object-contain"
          />
          <span className="hidden sm:inline-block font-display text-lg font-black italic tracking-wide uppercase text-[#F3EFE6]">
            ESC
          </span>
        </Link>

        {/* Right: FR/EN toggle + primary Join CTA */}
        <div className="flex items-center gap-2 sm:gap-3">
          <button
            type="button"
            onClick={toggleLocale}
            aria-label="Switch language between French and English"
            className="flex h-9 items-center border border-[#262523] bg-[#151517] px-2.5 font-display text-xs font-bold tracking-widest uppercase text-[#F3EFE6] hover:border-[#AF0305]"
          >
            <span className={locale === "fr" ? "text-[#AF0305]" : "text-[#A8A298]"}>FR</span>
            <span className="mx-1 text-[#262523]">/</span>
            <span className={locale === "en" ? "text-[#AF0305]" : "text-[#A8A298]"}>EN</span>
          </button>

          <Link
            href="/join"
            className="clip-triangle-corner inline-flex h-9 items-center gap-1.5 bg-[#AF0305] px-3.5 sm:px-4 font-display text-xs sm:text-sm font-extrabold tracking-wider uppercase text-[#F3EFE6] transition-colors hover:bg-[#D61F22]"
          >
            <span>{t.nav.join}</span>
          </Link>
        </div>
      </div>

      {/* Expandable drawer for mobile + desktop "More" routes */}
      {menuOpen && (
        <div className="border-t border-[#262523] bg-[#151517]">
          <div className="mx-auto grid max-w-7xl grid-cols-2 gap-2 px-4 py-5 sm:grid-cols-3 md:grid-cols-6 sm:px-6">
            {allLinks.map((link) => {
              const active = pathname === link.href;
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={() => setMenuOpen(false)}
                  className={`flex items-center gap-2 border px-3 py-2.5 text-xs font-semibold uppercase tracking-wider transition-colors ${
                    active
                      ? "border-[#AF0305] bg-[#AF0305]/15 text-[#F3EFE6]"
                      : "border-[#262523] bg-[#0B0B0C] text-[#A8A298] hover:border-[#F3EFE6]/40 hover:text-[#F3EFE6]"
                  }`}
                >
                  <TriangleBullet className="h-2 w-2 text-[#AF0305]" />
                  <span>{link.label}</span>
                </Link>
              );
            })}
          </div>
        </div>
      )}
    </header>
  );
}
