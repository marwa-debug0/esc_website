"use client";

import { useState, type MouseEvent } from "react";
import type { PlayerAbilityStat, TeamPlayer } from "@/lib/types";
import { useLanguage } from "@/lib/i18n/context";
import { getSportLabel } from "@/lib/i18n/dictionary";
import { EagleMark, SportMark } from "@/components/ui/Marks";

function HaikyuuRadarChart({
  stats,
  accentColor,
  locale,
}: {
  stats: PlayerAbilityStat[];
  accentColor: string;
  locale: "fr" | "en";
}) {
  const safeStats =
    stats.length >= 6
      ? stats.slice(0, 6)
      : [
          ...stats,
          ...Array.from({ length: 6 - stats.length }, (_, i) => ({
            label_fr: `Stat ${stats.length + i + 1}`,
            label_en: `Stat ${stats.length + i + 1}`,
            value: 3,
          })),
        ];

  const cx = 130;
  const cy = 112;
  const maxR = 64;

  // Start at -90deg (top vertex) and step clockwise by 60deg
  const pointAt = (index: number, level: number) => {
    const angle = (-Math.PI / 2) + (index * (2 * Math.PI)) / 6;
    const r = (Math.min(5, Math.max(0, level)) / 5) * maxR;
    return {
      x: cx + r * Math.cos(angle),
      y: cy + r * Math.sin(angle),
      angle,
    };
  };

  const outerPoints = safeStats
    .map((_, i) => {
      const p = pointAt(i, 5);
      return `${p.x.toFixed(1)},${p.y.toFixed(1)}`;
    })
    .join(" ");

  const dataPoints = safeStats
    .map((st, i) => {
      const p = pointAt(i, st.value);
      return `${p.x.toFixed(1)},${p.y.toFixed(1)}`;
    })
    .join(" ");

  // Tick mark perpendicular to each spoke at levels 1..4
  const renderTicks = (index: number) => {
    const angle = (-Math.PI / 2) + (index * (2 * Math.PI)) / 6;
    const px = -Math.sin(angle) * 3.5;
    const py = Math.cos(angle) * 3.5;
    return [1, 2, 3, 4].map((lvl) => {
      const c = pointAt(index, lvl);
      return (
        <line
          key={`${index}-${lvl}`}
          x1={(c.x - px).toFixed(1)}
          y1={(c.y - py).toFixed(1)}
          x2={(c.x + px).toFixed(1)}
          y2={(c.y + py).toFixed(1)}
          stroke="#0B0B0C"
          strokeWidth="1.2"
        />
      );
    });
  };

  return (
    <svg viewBox="0 0 260 226" className="mx-auto w-full max-w-[245px]" aria-label="Ability parameters radar">
      {/* Outer hexagon frame */}
      <polygon
        points={outerPoints}
        fill="none"
        stroke="#0B0B0C"
        strokeWidth="1.8"
      />

      {/* 6 spokes + Haikyuu-style tick marks */}
      {safeStats.map((_, i) => {
        const end = pointAt(i, 5);
        return (
          <g key={i}>
            <line
              x1={cx}
              y1={cy}
              x2={end.x.toFixed(1)}
              y2={end.y.toFixed(1)}
              stroke="#0B0B0C"
              strokeWidth="1.2"
            />
            {renderTicks(i)}
          </g>
        );
      })}

      {/* Shaded ability polygon */}
      <polygon
        points={dataPoints}
        fill={accentColor || "#AF0305"}
        fillOpacity="0.34"
        stroke="#0B0B0C"
        strokeWidth="2"
      />

      {/* Labels + 1-5 numbers outside each vertex */}
      {safeStats.map((st, i) => {
        const angle = (-Math.PI / 2) + (i * (2 * Math.PI)) / 6;
        const labelR = maxR + 22;
        const lx = cx + labelR * Math.cos(angle);
        const ly = cy + labelR * Math.sin(angle);
        const textAnchor =
          Math.abs(Math.cos(angle)) < 0.2
            ? "middle"
            : Math.cos(angle) > 0
            ? "start"
            : "end";
        const label = (locale === "fr" ? st.label_fr : st.label_en).toUpperCase();

        return (
          <g key={`${label}-${i}`}>
            <text
              x={lx.toFixed(1)}
              y={(ly - 3).toFixed(1)}
              textAnchor={textAnchor}
              fill="#0B0B0C"
              fontSize="8.5"
              fontWeight="800"
              letterSpacing="0.4"
              className="font-sans"
            >
              {label}
            </text>
            <text
              x={lx.toFixed(1)}
              y={(ly + 8).toFixed(1)}
              textAnchor={textAnchor}
              fill={accentColor || "#AF0305"}
              fontSize="10.5"
              fontWeight="900"
              className="font-display"
            >
              {st.value}
            </text>
          </g>
        );
      })}
    </svg>
  );
}

export function TeamPlayerCard({ player }: { player: TeamPlayer }) {
  const { locale, pick } = useLanguage();
  const [flipped, setFlipped] = useState(false);
  const [tilt, setTilt] = useState({ rx: 0, ry: 0 });

  const accent = player.accent_color || "#AF0305";

  const handleMouseMove = (e: MouseEvent<HTMLButtonElement>) => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width - 0.5;
    const py = (e.clientY - rect.top) / rect.height - 0.5;
    setTilt({ rx: -py * 7, ry: px * 7 });
  };

  return (
    <div className="perspective-1000 w-full">
      <button
        type="button"
        onClick={() => setFlipped((f) => !f)}
        onMouseMove={handleMouseMove}
        onMouseLeave={() => setTilt({ rx: 0, ry: 0 })}
        aria-pressed={flipped}
        aria-label={`${player.name} — ${pick("Retourner la fiche stats", "Flip for ability sheet")}`}
        className="group relative block h-[465px] w-full text-left focus-visible:outline-none"
      >
        <div
          className="preserve-3d relative h-full w-full transition-transform duration-500 ease-out"
          style={{
            transform: `rotateX(${tilt.rx}deg) rotateY(${flipped ? 180 + tilt.ry : tilt.ry}deg)`,
          }}
        >
          {/* FRONT — Player Performance Card */}
          <div
            className="backface-hidden absolute inset-0 flex flex-col justify-between rounded-2xl border-2 border-[#262523] bg-[#141416] p-4 text-[#F3EFE6] transition-colors group-hover:border-[#F3EFE6]/50"
            style={{ boxShadow: `6px 6px 0 ${accent}` }}
          >
            {/* Top Bar: Jersey # + Sport + Gender */}
            <div className="flex items-center justify-between border-b border-[#262523] pb-2.5">
              <div className="flex items-center gap-2">
                <span
                  className="rounded-md px-2.5 py-0.5 font-display text-lg font-black italic text-white"
                  style={{ backgroundColor: accent }}
                >
                  #{player.jersey_number || "00"}
                </span>
                <span className="rounded-full border border-[#262523] bg-[#0B0B0C] px-2.5 py-0.5 font-display text-xs font-bold uppercase text-[#A8A298]">
                  {player.promo}
                </span>
              </div>

              <div className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#A8A298]">
                <SportMark sport={player.sport} className="h-4 w-4 text-[#AF0305]" />
                <span>{getSportLabel(player.sport, locale)}</span>
              </div>
            </div>

            {/* Portrait Window */}
            <div className="relative my-3 h-52 w-full overflow-hidden rounded-xl border border-[#262523] bg-[#0B0B0C]">
              {player.photo_url ? (
                <>
                  <img
                    src={player.photo_url}
                    alt={player.name}
                    loading="lazy"
                    className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                  />
                  <div
                    aria-hidden="true"
                    className="absolute inset-0 bg-gradient-to-t from-[#0B0B0C]/80 via-transparent to-transparent"
                  />
                </>
              ) : (
                <div className="relative flex h-full w-full flex-col justify-between p-3">
                  <svg
                    viewBox="0 0 300 220"
                    preserveAspectRatio="xMidYMid slice"
                    aria-hidden="true"
                    className="absolute inset-0 h-full w-full"
                  >
                    <rect width="300" height="220" fill="#101012" />
                    <polygon points="0,195 300,35 300,110 0,220" fill={accent} opacity="0.85" />
                    <circle cx="150" cy="82" r="30" fill="#F3EFE6" opacity="0.22" />
                    <path d="M84 220 C92 142, 208 142, 216 220 Z" fill="#F3EFE6" opacity="0.22" />
                  </svg>
                  <div className="halftone-overlay pointer-events-none absolute inset-0" />
                  <div className="relative z-10 flex items-center justify-between">
                    <EagleMark className="h-6 w-7" />
                    <span className="border border-[#F3EFE6]/30 bg-[#0B0B0C]/90 px-2 py-0.5 font-display text-[10px] font-bold tracking-widest uppercase text-[#A8A298]">
                      PHOTO PLACEHOLDER
                    </span>
                  </div>
                </div>
              )}

              <span
                className={`absolute top-2.5 left-2.5 rounded-full px-2.5 py-0.5 font-display text-[11px] font-black uppercase tracking-wider ${
                  player.gender === "girls"
                    ? "bg-[#F3EFE6] text-[#0B0B0C]"
                    : "bg-[#0B0B0C]/90 text-[#F3EFE6]"
                }`}
              >
                {player.gender === "girls" ? pick("Équipe Filles", "Girls' Team") : pick("Équipe Garçons", "Boys' Team")}
              </span>

              <span className="absolute right-2.5 bottom-2.5 rounded-full bg-[#0B0B0C]/90 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-[#F3EFE6]">
                {pick("Voir les stats ↻", "View stats ↻")}
              </span>
            </div>

            {/* Player Name + Position */}
            <div className="space-y-1.5">
              <div className="font-display text-xs font-extrabold tracking-[0.16em] uppercase" style={{ color: accent }}>
                {pick("POSTE :", "POSITION:")} {pick(player.position_fr, player.position_en)}
              </div>
              <h3 className="truncate font-display text-2xl font-black uppercase leading-none text-[#F3EFE6]">
                {player.name}
              </h3>
              <p className="line-clamp-2 text-xs leading-relaxed text-[#A8A298]">
                {pick(player.bio_fr, player.bio_en)}
              </p>
            </div>

            {/* Signature Weapon Footer */}
            <div className="mt-2 flex items-center justify-between border-t border-[#262523] pt-2.5 text-[11px]">
              <span className="truncate font-medium text-[#F3EFE6]/85">
                ⚡ {pick(player.signature_move_fr, player.signature_move_en)}
              </span>
            </div>
          </div>

          {/* BACK — Haikyuu Manga Character Sheet & Radar Chart */}
          <div
            className="backface-hidden rotate-y-180 absolute inset-0 flex flex-col justify-between rounded-2xl border-2 border-[#0B0B0C] bg-[#F3EFE6] p-4 text-[#0B0B0C]"
            style={{ boxShadow: `6px 6px 0 ${accent}` }}
          >
            {/* Header Info Block like Haikyuu Profile */}
            <div className="border-b-2 border-[#0B0B0C] pb-2">
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <h3 className="truncate font-display text-2xl font-black uppercase leading-none text-[#0B0B0C]">
                    {player.name}
                  </h3>
                  <div className="mt-1 text-[11px] font-bold uppercase tracking-wider text-[#0B0B0C]/75">
                    ENSIAS {getSportLabel(player.sport, locale)} • {player.promo} • #{player.jersey_number || "00"}
                  </div>
                </div>
                <span
                  className="shrink-0 rounded px-2 py-0.5 font-display text-xs font-black uppercase text-white"
                  style={{ backgroundColor: accent }}
                >
                  {pick(player.position_fr, player.position_en)}
                </span>
              </div>
            </div>

            {/* Radar Title & Drawing */}
            <div className="my-1 flex flex-col items-center">
              <div className="text-center text-[10px] font-extrabold tracking-[0.14em] uppercase text-[#0B0B0C]">
                {pick("PARAMÈTRES D'APTITUDE (SUR 5)", "ABILITY PARAMETERS (OUT OF 5)")}
              </div>
              <HaikyuuRadarChart
                stats={player.ability_stats}
                accentColor={accent}
                locale={locale}
              />
            </div>

            {/* Haikyuu "Current Concern" Quote */}
            <div className="border-t-2 border-[#0B0B0C] pt-2">
              <div className="text-[10px] font-black tracking-[0.14em] uppercase" style={{ color: accent }}>
                {pick("PRÉOCCUPATION DU MOMENT :", "CURRENT CONCERN:")}
              </div>
              <p className="mt-0.5 line-clamp-2 text-xs italic font-semibold leading-snug text-[#0B0B0C]">
                {pick(player.concern_fr, player.concern_en)}
              </p>
              <div className="mt-1 text-right text-[10px] font-bold uppercase tracking-widest text-[#0B0B0C]/60">
                {pick("Retourner ↻", "Flip back ↻")}
              </div>
            </div>
          </div>
        </div>
      </button>
    </div>
  );
}
