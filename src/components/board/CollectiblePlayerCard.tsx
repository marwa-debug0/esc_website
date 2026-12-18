"use client";

import { useState, type KeyboardEvent, type MouseEvent } from "react";
import type { BoardMember } from "@/lib/types";
import { CLUB_LINKS, toMailtoHref } from "@/lib/club-links";
import { useLanguage } from "@/lib/i18n/context";
import { getSportLabel } from "@/lib/i18n/dictionary";
import { EagleMark, SportMark, TriangleBullet } from "@/components/ui/Marks";

export function CollectiblePlayerCard({ member }: { member: BoardMember }) {
  const { locale, t, pick } = useLanguage();
  const [flipped, setFlipped] = useState(false);
  const [tilt, setTilt] = useState({ rx: 0, ry: 0 });

  const handleMouseMove = (e: MouseEvent<HTMLDivElement>) => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width - 0.5;
    const py = (e.clientY - rect.top) / rect.height - 0.5;
    setTilt({ rx: -py * 8, ry: px * 8 });
  };

  const handleMouseLeave = () => {
    setTilt({ rx: 0, ry: 0 });
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      setFlipped((f) => !f);
    }
  };

  const statRows = [
    { label: t.board.stats.stamina, val: member.stats.stamina },
    { label: t.board.stats.organization, val: member.stats.organization },
    { label: t.board.stats.hype, val: member.stats.hype },
    { label: t.board.stats.trashTalk, val: member.stats.trashTalk },
  ];

  const memberEmail = member.email || CLUB_LINKS.clubEmail;
  const memberLinkedIn = member.linkedin_url || CLUB_LINKS.linkedin;

  return (
    <div className="perspective-1000 w-full">
      <div
        role="button"
        tabIndex={0}
        onClick={() => setFlipped((f) => !f)}
        onKeyDown={handleKeyDown}
        onMouseMove={handleMouseMove}
        onMouseLeave={handleMouseLeave}
        aria-pressed={flipped}
        aria-label={`${member.name} — ${t.board.flipHint}`}
        className="group relative block h-[420px] w-full cursor-pointer text-left focus-visible:outline-none"
      >
        <div
          className="preserve-3d relative h-full w-full transition-transform duration-500 ease-out"
          style={{
            transform: `rotateX(${tilt.rx}deg) rotateY(${flipped ? 180 + tilt.ry : tilt.ry}deg)`,
          }}
        >
          {/* FRONT OF COLLECTIBLE CARD — Printed Trading Card Look */}
          <div className="backface-hidden clip-triangle-corner absolute inset-0 flex flex-col justify-between rounded-2xl border-2 border-[#0B0B0C] bg-[#F3EFE6] p-3.5 text-[#0B0B0C] shadow-[6px_6px_0_#AF0305] transition-colors group-hover:border-[#AF0305]">
            {/* Top Header */}
            <div className="flex items-center justify-between border-b-2 border-[#0B0B0C] pb-2">
              <div className="flex items-center gap-2">
                <span className="rounded-full bg-[#AF0305] px-2.5 py-0.5 font-display text-sm font-black italic tracking-wider text-[#F3EFE6]">
                  {member.promo}
                </span>
                <span className="font-display text-xs font-black tracking-[0.2em] uppercase text-[#0B0B0C]/65">
                  ESC CARD
                </span>
              </div>
              <div className="flex items-center gap-1.5">
                <SportMark sport={member.fav_sport} className="h-5 w-5 text-[#AF0305]" />
                <span className="text-[11px] font-bold uppercase tracking-wider text-[#0B0B0C]/75">
                  {getSportLabel(member.fav_sport, locale)}
                </span>
              </div>
            </div>

            {/* Portrait Window */}
            <div className="relative my-2.5 h-44 w-full overflow-hidden rounded-lg border-2 border-[#0B0B0C] bg-[#151517]">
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
                <div className="relative flex h-full w-full flex-col justify-between p-3">
                  <svg
                    viewBox="0 0 300 200"
                    preserveAspectRatio="xMidYMid slice"
                    aria-hidden="true"
                    className="absolute inset-0 h-full w-full"
                  >
                    <rect width="300" height="200" fill="#141416" />
                    <polygon points="0,180 300,30 300,95 0,200" fill="#AF0305" opacity="0.9" />
                    <circle cx="150" cy="76" r="28" fill="#F3EFE6" opacity="0.22" />
                    <path d="M90 198 C96 130, 204 130, 210 198 Z" fill="#F3EFE6" opacity="0.22" />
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
              <div className="absolute bottom-2 left-2 rounded-full bg-[#0B0B0C] px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-widest text-[#F3EFE6]">
                {t.board.flipHint} ↻
              </div>
            </div>

            {/* Name & Role */}
            <div>
              <h3 className="truncate font-display text-2xl font-black uppercase tracking-tight text-[#0B0B0C]">
                {member.name}
              </h3>
              <p className="truncate text-xs font-semibold text-[#0B0B0C]/70">
                {pick(member.role_fr, member.role_en)}
              </p>
            </div>

            {/* Compact 4-Stat Strip */}
            <div className="mt-2.5 grid grid-cols-4 gap-1.5 border-t-2 border-[#0B0B0C] pt-2.5">
              {statRows.map((st) => (
                <div key={st.label} className="rounded bg-[#0B0B0C] px-1.5 py-1 text-center text-[#F3EFE6]">
                  <div className="font-display text-base font-black text-[#F3EFE6]">{st.val}</div>
                  <div className="truncate text-[9px] font-semibold uppercase tracking-wider text-[#A8A298]">
                    {st.label}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* BACK OF COLLECTIBLE CARD */}
          <div className="backface-hidden rotate-y-180 clip-triangle-corner absolute inset-0 flex flex-col justify-between rounded-2xl border-2 border-[#AF0305] bg-[#0B0B0C] p-4 text-[#F3EFE6] shadow-[6px_6px_0_#F3EFE6]">
            <div>
              <div className="flex items-center justify-between border-b border-[#262523] pb-2.5">
                <span className="font-display text-xs font-extrabold tracking-[0.22em] uppercase text-[#AF0305]">
                  ENSIAS T3ICH • {member.promo}
                </span>
                <EagleMark className="h-6 w-7" />
              </div>

              <h3 className="mt-3 font-display text-2xl font-black uppercase text-[#F3EFE6]">
                {member.name}
              </h3>
              <p className="text-xs font-semibold uppercase tracking-wider text-[#AF0305]">
                {pick(member.role_fr, member.role_en)}
              </p>

              <blockquote className="mt-3 border-l-2 border-[#AF0305] pl-3 text-sm italic leading-relaxed text-[#F3EFE6]/90">
                “{pick(member.fun_line_fr, member.fun_line_en)}”
              </blockquote>
            </div>

            {/* Detailed Stat Bars + Member Contact Links */}
            <div className="space-y-1.5 border-t border-[#262523] pt-2.5">
              {statRows.map((st) => (
                <div key={st.label} className="space-y-0.5">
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

              <div className="flex flex-wrap items-center justify-between gap-2 pt-2 text-[10px] uppercase tracking-widest text-[#A8A298]">
                <div className="flex items-center gap-2">
                  <a
                    href={toMailtoHref(memberEmail)}
                    onClick={(e) => e.stopPropagation()}
                    className="border border-[#262523] bg-[#151517] px-2 py-0.5 font-bold text-[#F3EFE6] hover:border-[#AF0305]"
                  >
                    Email
                  </a>
                  <a
                    href={memberLinkedIn}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={(e) => e.stopPropagation()}
                    className="border border-[#AF0305]/60 bg-[#AF0305]/15 px-2 py-0.5 font-bold text-[#F3EFE6] hover:bg-[#AF0305]"
                  >
                    LinkedIn ↗
                  </a>
                </div>
                <span className="flex items-center gap-1">
                  <TriangleBullet className="h-2 w-2 text-[#AF0305]" />
                  {t.board.flipHint} ↻
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
