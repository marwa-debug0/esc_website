"use client";

import { RubberStamp, StarburstSticker, TriangleBullet } from "./Marks";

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
    <section className="relative overflow-hidden border-b-2 border-[#0B0B0C] bg-[#F3EFE6] bg-paper-grid py-12 text-[#0B0B0C] sm:py-16">
      <div className="mx-auto flex max-w-7xl flex-col justify-between gap-6 px-4 sm:flex-row sm:items-end sm:px-6">
        <div className="max-w-3xl">
          <div className="flex flex-wrap items-center gap-3">
            <span className="inline-flex items-center gap-2 rounded-full border-2 border-[#0B0B0C] bg-[#AF0305] px-3 py-0.5 font-display text-xs font-black tracking-[0.16em] uppercase text-[#F3EFE6]">
              <TriangleBullet className="h-2 w-2" />
              {eyebrow}
            </span>
            {stamp && <RubberStamp text={stamp} />}
          </div>
          <h1 className="mt-4 font-display text-5xl font-black italic uppercase leading-[0.86] tracking-[-0.02em] text-[#0B0B0C] sm:text-7xl lg:text-8xl">
            {title}
          </h1>
          <p className="mt-4 max-w-2xl border-l-4 border-[#AF0305] pl-4 text-sm font-medium leading-relaxed text-[#0B0B0C]/80 sm:text-base">
            {subtitle}
          </p>
        </div>

        <div className="hidden shrink-0 sm:block">
          <StarburstSticker
            topText="ENSIAS"
            bottomText="3ACHT"
            variant="black"
            className="rotate-6"
          />
        </div>
      </div>
    </section>
  );
}
