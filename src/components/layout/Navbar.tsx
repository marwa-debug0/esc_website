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

  const isHome = pathname === "/";

  const centerLinks = [
    { href: "/play", label: t.nav.play },
    { href: "/this-week", label: t.nav.week },
    { href: "/results", label: t.nav.results },
    { href: "/teams", label: t.nav.teams },
    { href: "/board", label: t.nav.board },
  ];

  const drawerLinks = [
    ...centerLinks,
    { href: "/articles", label: t.nav.articles },
    { href: "/kits", label: t.nav.kits },
    { href: "/hall-of-fame", label: t.nav.hall },
    { href: "/map", label: t.nav.map },
    { href: "/gallery", label: t.nav.gallery },
    { href: "/sponsors", label: t.nav.sponsors },
    { href: "/admin", label: t.nav.admin },
  ];

  return (
    <header
      className={
        isHome
          ? "absolute inset-x-0 top-0 z-50"
          : "sticky top-0 z-50 border-b border-[#262523] bg-[#0B0B0C]/95 backdrop-blur-sm"
      }
    >
      <div className="mx-auto flex max-w-[1440px] items-center justify-between gap-4 px-5 py-6 sm:px-10 lg:px-14">
        {/* Left: Official ESC Logo */}
        <Link
          href="/"
          onClick={() => setMenuOpen(false)}
          className="group inline-flex shrink-0 items-center gap-2.5 rounded-full border border-[#F3EFE6]/15 bg-[#0B0B0C]/70 py-1.5 pr-4 pl-2 backdrop-blur-md shadow-[0_6px_20px_rgba(0,0,0,0.5)] transition-colors hover:border-[#F3EFE6]/40"
        >
          <img
            src="/esc-logo.svg"
            alt="ENSIAS Sports Club"
            className="h-7 w-auto object-contain sm:h-8"
          />
          <span className="flex flex-col leading-none">
            <span className="whitespace-nowrap font-sans text-[13px] font-semibold tracking-[0.06em] uppercase text-[#F3EFE6] sm:text-[14px]">
              ENSIAS Sports Club
            </span>
          </span>
        </Link>

        {/* Center: Clean Horizontal Nav */}
        <nav aria-label="Primary navigation" className="hidden items-center gap-8 lg:flex">
          {centerLinks.map((item) => {
            const active = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`text-[15px] font-medium transition-opacity hover:opacity-75 ${
                  active ? "text-[#AF0305] font-semibold" : "text-[#F3EFE6]"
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
            className="text-[15px] font-medium text-[#F3EFE6]/80 transition-opacity hover:opacity-100"
          >
            {t.nav.more} +
          </button>
        </nav>

        {/* Right: Language Switch + Red Pill CTA */}
        <div className="flex items-center gap-2.5 sm:gap-3">
          <button
            type="button"
            onClick={toggleLocale}
            aria-label="Switch language between French and English"
            className="inline-flex h-10 items-center rounded-full border border-[#F3EFE6]/30 bg-[#0B0B0C]/60 px-3 text-xs font-semibold uppercase tracking-wider text-[#F3EFE6] backdrop-blur-sm hover:border-[#F3EFE6]"
          >
            <span className={locale === "fr" ? "text-[#AF0305]" : "text-[#F3EFE6]/70"}>FR</span>
            <span className="mx-1 text-[#F3EFE6]/30">/</span>
            <span className={locale === "en" ? "text-[#AF0305]" : "text-[#F3EFE6]/70"}>EN</span>
          </button>

          <Link
            href="/join"
            className="hidden sm:inline-flex items-center rounded-full bg-[#AF0305] px-6 py-3 text-[15px] font-semibold text-white transition-colors hover:bg-[#D61F22]"
          >
            {t.nav.join}
          </Link>

          <button
            type="button"
            onClick={() => setMenuOpen((v) => !v)}
            aria-label={menuOpen ? "Close menu" : "Open menu"}
            aria-expanded={menuOpen}
            className="inline-flex h-10 items-center gap-2 rounded-full border border-[#F3EFE6]/30 bg-[#0B0B0C]/70 px-3.5 text-xs font-semibold uppercase tracking-wider text-[#F3EFE6] lg:hidden"
          >
            <TriangleBullet
              className={`h-2 w-2 text-[#AF0305] transition-transform ${
                menuOpen ? "rotate-180" : ""
              }`}
            />
            <span>{menuOpen ? "Close" : "Menu"}</span>
          </button>
        </div>
      </div>

      {/* Expandable Full Routes Drawer */}
      {menuOpen && (
        <div className="border-y border-[#262523] bg-[#0B0B0C]/95 backdrop-blur-md">
          <div className="mx-auto grid max-w-[1440px] grid-cols-2 gap-2.5 px-5 py-5 sm:grid-cols-3 md:grid-cols-6 sm:px-10 lg:px-14">
            {drawerLinks.map((link) => {
              const active = pathname === link.href;
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={() => setMenuOpen(false)}
                  className={`flex items-center gap-2 rounded-lg border px-3.5 py-2.5 text-xs font-semibold uppercase tracking-wider transition-colors ${
                    active
                      ? "border-[#AF0305] bg-[#AF0305] text-white"
                      : "border-[#262523] bg-[#151517] text-[#F3EFE6]/85 hover:border-[#F3EFE6]/50 hover:text-white"
                  }`}
                >
                  <TriangleBullet className="h-2 w-2 text-[#AF0305]" />
                  <span>{link.label}</span>
                </Link>
              );
            })}
            <Link
              href="/join"
              onClick={() => setMenuOpen(false)}
              className="flex items-center justify-center rounded-lg bg-[#AF0305] px-3.5 py-2.5 text-xs font-semibold uppercase tracking-wider text-white sm:hidden"
            >
              {t.nav.join}
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}
