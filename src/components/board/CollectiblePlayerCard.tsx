"use client";

import { useState, type MouseEvent } from "react";
import type { BoardMember } from "@/lib/types";
import { useLanguage } from "@/lib/i18n/context";
import { getSportLabel } from "@/lib/i18n/dictionary";
import { EagleMark, SportMark, TriangleBullet } from "@/components/ui/Marks";

export function CollectiblePlayerCard({ member }: { member: BoardMember }) {
  const { locale, t, pick } = useLanguage();
  const [flipped, setFlipped] = useState(false);
  const [tilt, setTilt] = useState({ rx: 0, ry: 0 });

  const handleMouseMove = (e: MouseEvent<HTMLButtonElement>) => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width - 0.5;
    const py = (e.clientY - rect.top) / rect.height - 0.5;
    setTilt({ rx: -py * 8, ry: px * 8 });
  };

  const handleMouseLeave = () => {
    setTilt({ rx: 0, ry: 0 });
  };

  const statRows = [
    { label: t.board.stats.stamina, val: member.stats.stamina },
    { label: t.board.stats.organization, val: member.stats.organization },
    { label: t.board.stats.hype, val: member.stats.hype },
    { label: t.board.stats.trashTalk, val: member.stats.trashTalk },
  ];

  return (
    <div className="perspective-1000 w-full">
      <button
        type="button"
        onClick={() => setFlipped((f) => !f)}
        onMouseMove={handleMouseMove}
        onMouseLeave={handleMouseLeave}
        aria-pressed={flipped}
        aria-label={`${member.name} — ${t.board.flipHint}`}
        className="group relative block h-[410px] w-full text-left focus-visible:outline-none"
      >
        <div
          className="preserve-3d relative h-full w-full transition-transform duration-500 ease-out"
          style={{
            transform: `rotateX(${tilt.rx}deg) rotateY(${flipped ? 180 + tilt.ry : tilt.ry}deg)`,
          }}
        >
          {/* FRONT OF COLLECTIBLE CARD */}
          <div className="backface-hidden clip-triangle-corner absolute inset-0 flex flex-col justify-between border-2 border-[#262523] bg-[#151517] p-3.5 shadow-[6px_6px_0_#AF0305] transition-colors group-hover:border-[#F3EFE6]/60">
            {/* Top Header */}
            <div className="flex items-center justify-between border-b border-[#262523] pb-2">
              <div className="flex items-center gap-2">
                <span className="bg-[#AF0305] px-2 py-0.5 font-display text-sm font-black italic tracking-wider text-[#F3EFE6]">
                  {member.promo}
                </span>
                <span className="font-display text-xs font-bold tracking-[0.2em] uppercase text-[#A8A298]">
                  ESC
                </span>
              </div>
              <div className="flex items-center gap-1.5 text-[#F3EFE6]">
                <SportMark sport={member.fav_sport} className="h-5 w-5 text-[#AF0305]" />
                <span className="text-[11px] font-semibold uppercase tracking-wider text-[#A8A298]">
                  {getSportLabel(member.fav_sport, locale)}
                </span>
              </div>
            </div>

            {/* Portrait Window */}
            <div className="relative my-2.5 h-44 w-full overflow-hidden border border-[#262523] bg-[#0B0B0C]">
              {member.photo_url ? (
                <>
                  <img
                    src={member.photo_url}
                    alt={member.name}
                    loading="lazy"
                    className="halftone-photo h-full w-full object-cover"
                  />
                  <div className="halftone-overlay pointer-events-none absolute inset-0" />
                </>
              ) : (
                <div className="flex h-full w-full flex-col items-center justify-center gap-1.5 p-3 text-center">
                  <div className="halftone-overlay pointer-events-none absolute inset-0 opacity-60" />
                  <EagleMark className="relative z-10 h-9 w-11 opacity-75" />
                  <span className="relative z-10 border border-[#F3EFE6]/25 bg-[#0B0B0C] px-2 py-0.5 font-display text-[11px] font-bold tracking-widest uppercase text-[#F3EFE6]">
                    PHOTO PLACEHOLDER
                  </span>
                </div>
              )}
              <div className="absolute bottom-0 left-0 bg-[#0B0B0C]/90 px-2 py-0.5 text-[10px] font-bold uppercase tracking-widest text-[#AF0305]">
                {t.board.flipHint} ↻
              </div>
            </div>

            {/* Name & Role */}
            <div>
              <h3 className="truncate font-display text-xl font-black uppercase tracking-wide text-[#F3EFE6]">
                {member.name}
              </h3>
              <p className="truncate text-xs font-medium text-[#A8A298]">
                {pick(member.role_fr, member.role_en)}
              </p>
            </div>

            {/* Compact 4-Stat Strip */}
            <div className="mt-2.5 grid grid-cols-4 gap-1.5 border-t border-[#262523] pt-2.5">
              {statRows.map((st) => (
                <div key={st.label} className="bg-[#0B0B0C] px-1.5 py-1 text-center">
                  <div className="font-display text-base font-black text-[#F3EFE6]">{st.val}</div>
                  <div className="truncate text-[9px] font-semibold uppercase tracking-wider text-[#A8A298]">
                    {st.label}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* BACK OF COLLECTIBLE CARD */}
          <div className="backface-hidden rotate-y-180 clip-triangle-corner absolute inset-0 flex flex-col justify-between border-2 border-[#AF0305] bg-[#0B0B0C] p-4 shadow-[6px_6px_0_#F3EFE6]">
            <div>
              <div className="flex items-center justify-between border-b border-[#262523] pb-2.5">
                <span className="font-display text-xs font-extrabold tracking-[0.22em] uppercase text-[#AF0305]">
                  ENSIAS 3ACHT • {member.promo}
                </span>
                <EagleMark className="h-6 w-7" />
              </div>

              <h3 className="mt-3 font-display text-2xl font-black uppercase text-[#F3EFE6]">
                {member.name}
              </h3>
              <p className="text-xs font-semibold uppercase tracking-wider text-[#AF0305]">
                {pick(member.role_fr, member.role_en)}
              </p>

              <blockquote className="mt-4 border-l-2 border-[#AF0305] pl-3 text-sm italic leading-relaxed text-[#F3EFE6]/90">
                “{pick(member.fun_line_fr, member.fun_line_en)}”
              </blockquote>
            </div>

            {/* Detailed Stat Bars */}
            <div className="space-y-2 border-t border-[#262523] pt-3">
              {statRows.map((st) => (
                <div key={st.label} className="space-y-1">
                  <div className="flex items-center justify-between text-[11px] font-semibold uppercase tracking-wider">
                    <span className="text-[#A8A298]">{st.label}</span>
                    <span className="font-display text-sm font-bold text-[#F3EFE6]">{st.val}</span>
                  </div>
                  <div className="h-1.5 w-full bg-[#151517]">
                    <div
                      className="h-full bg-[#AF0305]"
                      style={{ width: `${Math.min(100, Math.max(0, st.val))}%` }}
                    />
                  </div>
                </div>
              ))}

              <div className="flex items-center justify-between pt-2 text-[10px] uppercase tracking-widest text-[#A8A298]">
                <span className="flex items-center gap-1">
                  <TriangleBullet className="h-2 w-2 text-[#AF0305]" />
                  {getSportLabel(member.fav_sport, locale)}
                </span>
                <span>{t.board.flipHint} ↻</span>
              </div>
            </div>
          </div>
        </div>
      </button>
    </div>
  );
}
