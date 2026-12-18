"use client";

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
  const ticks = [
    { x: "22%", y: "18%", r: 12 },
    { x: "48%", y: "26%", r: -18 },
    { x: "66%", y: "20%", r: 28 },
    { x: "78%", y: "36%", r: -10 },
    { x: "38%", y: "68%", r: 16 },
    { x: "56%", y: "74%", r: -24 },
    { x: "84%", y: "72%", r: 15 },
    { x: "14%", y: "76%", r: -12 },
  ];

  return (
    <section className="relative overflow-hidden border-b border-[#262523] bg-[#0B0B0C] py-14 text-[#F3EFE6] sm:py-20">
      {/* Deep dark-to-crimson atmospheric gradient */}
      <div
        aria-hidden="true"
        className="absolute inset-0"
        style={{
          background:
            "radial-gradient(110% 95% at 50% 108%, rgba(175,3,5,0.72) 0%, rgba(110,8,10,0.42) 45%, rgba(11,11,12,0.96) 82%), linear-gradient(180deg, #0B0B0C 0%, #140708 100%)",
        }}
      />

      {/* Fine blueprint grid */}
      <div aria-hidden="true" className="bg-court-grid pointer-events-none absolute inset-0 opacity-75" />

      {/* Curved tactical court / ball panel bands */}
      <svg
        viewBox="0 0 1440 420"
        preserveAspectRatio="xMidYMid slice"
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 h-full w-full opacity-35"
      >
        {/* Outer frame curves */}
        <path
          d="M 140 0 Q 20 210 140 420"
          stroke="#0B0B0C"
          strokeWidth="26"
          fill="none"
        />
        <path
          d="M 1300 0 Q 1420 210 1300 420"
          stroke="#0B0B0C"
          strokeWidth="26"
          fill="none"
        />
        {/* Inner symmetric arcs */}
        <path
          d="M 410 0 Q 320 210 410 420"
          stroke="#0B0B0C"
          strokeWidth="24"
          fill="none"
        />
        <path
          d="M 1030 0 Q 1120 210 1030 420"
          stroke="#0B0B0C"
          strokeWidth="24"
          fill="none"
        />
        {/* Center cross */}
        <line x1="720" y1="0" x2="720" y2="420" stroke="#0B0B0C" strokeWidth="26" />
        <line x1="0" y1="210" x2="1440" y2="210" stroke="#0B0B0C" strokeWidth="24" />
      </svg>

      {/* Top diagonal chevron stripe */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-4 left-1/2 hidden h-2 w-72 -translate-x-1/2 opacity-80 sm:block"
        style={{
          backgroundImage:
            "repeating-linear-gradient(-55deg, #F3EFE6 0 6px, transparent 6px 14px)",
        }}
      />

      {/* 4-point corner registration stars */}
      {[
        "top-4 left-4",
        "top-4 right-4",
        "bottom-4 left-4",
        "bottom-4 right-4",
      ].map((pos) => (
        <svg
          key={pos}
          viewBox="0 0 24 24"
          aria-hidden="true"
          className={`pointer-events-none absolute ${pos} h-4 w-4 text-[#F3EFE6]/80`}
        >
          <path
            d="M12 1 L14.5 9.5 L23 12 L14.5 14.5 L12 23 L9.5 14.5 L1 12 L9.5 9.5 Z"
            fill="currentColor"
          />
        </svg>
      ))}

      {/* Scattered corner-bracket micro accents */}
      {ticks.map((tk, i) => (
        <span
          key={i}
          aria-hidden="true"
          className="pointer-events-none absolute hidden h-2 w-2 border-t-2 border-r-2 border-[#F3EFE6]/45 sm:block"
          style={{ left: tk.x, top: tk.y, transform: `rotate(${tk.r}deg)` }}
        />
      ))}

      {/* Vertical micro-labels on outer edges */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute left-4 top-1/2 hidden -translate-y-1/2 -rotate-90 text-[10px] font-semibold tracking-[0.22em] uppercase text-[#F3EFE6]/55 xl:block"
      >
        ENSIAS • RABAT
      </span>
      <span
        aria-hidden="true"
        className="pointer-events-none absolute right-4 top-1/2 hidden -translate-y-1/2 rotate-90 text-[10px] font-semibold tracking-[0.22em] uppercase text-[#F3EFE6]/55 xl:block"
      >
        SINCE 2020
      </span>

      {/* Content */}
      <div className="relative z-10 mx-auto max-w-7xl px-5 sm:px-8 lg:px-12">
        <div className="flex flex-wrap items-center gap-3">
          <span className="inline-flex items-center gap-2 rounded-full bg-[#AF0305] px-3.5 py-1 font-display text-xs font-extrabold tracking-[0.16em] uppercase text-[#F3EFE6]">
            <TriangleBullet className="h-2 w-2" />
            {eyebrow}
          </span>
          {stamp && (
            <span className="rounded-full border border-[#F3EFE6]/30 bg-[#0B0B0C]/60 px-3 py-1 font-display text-xs font-bold tracking-[0.16em] uppercase text-[#F3EFE6]/90 backdrop-blur-sm">
              {stamp}
            </span>
          )}
        </div>

        <h1 className="mt-4 max-w-4xl font-display text-5xl font-black italic uppercase leading-[0.88] tracking-[-0.02em] text-[#F3EFE6] drop-shadow-[0_4px_18px_rgba(0,0,0,0.6)] sm:text-7xl lg:text-8xl">
          {title}
        </h1>

        <p className="mt-4 max-w-2xl border-l-4 border-[#AF0305] pl-4 text-sm font-medium leading-relaxed text-[#E6E1D6]/85 sm:text-base">
          {subtitle}
        </p>
      </div>
    </section>
  );
}
