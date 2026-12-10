"use client";

import { RubberStamp, TriangleBullet } from "./Marks";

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
    <section className="relative border-b border-[#262523] bg-[#151517]/70 py-12 sm:py-16">
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <span className="flex items-center gap-2 font-display text-xs font-extrabold tracking-[0.22em] uppercase text-[#AF0305]">
            <TriangleBullet className="h-2.5 w-2.5" />
            {eyebrow}
          </span>
          {stamp && <RubberStamp text={stamp} />}
        </div>
        <h1 className="mt-3 font-display text-5xl font-black italic uppercase leading-[0.9] tracking-tight text-[#F3EFE6] sm:text-7xl">
          {title}
        </h1>
        <p className="mt-4 max-w-2xl border-l-4 border-[#AF0305] pl-4 text-sm leading-relaxed text-[#A8A298] sm:text-base">
          {subtitle}
        </p>
      </div>
    </section>
  );
}
