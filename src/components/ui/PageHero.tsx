"use client";

import Image from "next/image";
import { TriangleBullet } from "./Marks";

export function PageHero({
  eyebrow,
  title,
  subtitle,
  stamp,
}: {
  eyebrow: string;
  title: string;
  subtitle: string;
  stamp?: string;
}) {
  return (
    <section className="esc-poster-hero relative overflow-hidden rounded-[12px] border border-black/30 bg-[#0C1013] px-6 py-14 text-[#F4F0E8] shadow-[0_24px_60px_rgba(0,0,0,0.4)] sm:px-10 sm:py-20">
      {/* Banner backdrop for inner pages */}
      <Image
        src="/images/Gg.jpeg"
        alt=""
        fill
        sizes="100vw"
        className="scale-[1.18] object-cover object-center opacity-[0.85]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            "linear-gradient(90deg, rgba(12,16,19,0.82) 0%, rgba(12,16,19,0.55) 55%, rgba(12,16,19,0.45) 100%)",
        }}
      />

      <div className="relative z-10 w-full space-y-4 px-2 sm:px-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2 font-display text-xs font-extrabold tracking-[0.24em] uppercase text-[#E02722]">
            <TriangleBullet className="h-2.5 w-2.5 text-[#E02722]" />
            <span>{eyebrow}</span>
          </div>
          {stamp && (
            <span className="-rotate-3 rounded border-2 border-[#E02722] px-3 py-1 font-marker text-xs uppercase tracking-wider text-[#F4F0E8]">
              {stamp}
            </span>
          )}
        </div>

        <h1 className="font-anton text-[clamp(48px,9vw,108px)] uppercase leading-[0.88] tracking-[-0.01em] text-[#E02722]">
          {title}
        </h1>

        <svg
          viewBox="0 0 260 22"
          fill="none"
          aria-hidden="true"
          className="h-4 w-48 sm:w-64"
        >
          <path
            d="M4 14 L96 6 L90 18 L134 8 L128 18 L256 8"
            stroke="#E02722"
            strokeWidth="4"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>

        <p className="max-w-2xl pt-1 text-sm leading-relaxed text-[#F4F0E8]/80 sm:text-base">
          {subtitle}
        </p>
      </div>
    </section>
  );
}
