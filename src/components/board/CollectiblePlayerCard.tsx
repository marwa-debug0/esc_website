"use client";

import { useState, type KeyboardEvent, type MouseEvent } from "react";
import type { BoardMember, PlayerAbilityStat } from "@/lib/types";
import { CLUB_LINKS, toMailtoHref } from "@/lib/club-links";
import { useLanguage } from "@/lib/i18n/context";
import { getSportLabel } from "@/lib/i18n/dictionary";
import { HaikyuuRadarChart } from "@/components/teams/TeamPlayerCard";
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

  const toFiveScale = (val: number) => Math.max(1, Math.min(5, Math.round(val / 20)));

  const statRows = [
    { label: t.board.stats.stamina, val: member.stats.stamina },
    { label: t.board.stats.organization, val: member.stats.organization },
    { label: t.board.stats.hype, val: member.stats.hype },
    { label: t.board.stats.trashTalk, val: member.stats.trashTalk },
  ];

  // Build 6-axis radar stats matching player performance cards
  const radarStats: PlayerAbilityStat[] = [
    { label_fr: "Endurance", label_en: "Stamina", value: toFiveScale(member.stats.stamina) },
    { label_fr: "Orga", label_en: "Org", value: toFiveScale(member.stats.organization) },
    { label_fr: "Hype", label_en: "Hype", value: toFiveScale(member.stats.hype) },
    { label_fr: "Trash", label_en: "Trash", value: toFiveScale(member.stats.trashTalk) },
    {
      label_fr: "Esprit",
      label_en: "Spirit",
      value: toFiveScale(Math.round((member.stats.stamina + member.stats.hype) / 2)),
    },
    {
      label_fr: "Leader",
      label_en: "Lead",
      value: toFiveScale(Math.round((member.stats.organization + member.stats.hype) / 2)),
    },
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
        className="group relative block h-[465px] w-full cursor-pointer text-left focus-visible:outline-none"
      >
        <div
          className="preserve-3d relative h-full w-full transition-transform duration-500 ease-out"
          style={{
            transform: `rotateX(${tilt.rx}deg) rotateY(${flipped ? 180 + tilt.ry : tilt.ry}deg)`,
          }}
        >
          {/* FRONT — Bold Dark Poster Card */}
          <div className="backface-hidden absolute inset-0 flex flex-col justify-between rounded-2xl border-2 border-[#F4F0E8]/20 bg-[#14181D] p-4 text-[#F4F0E8] shadow-[6px_6px_0_#E02722] transition-colors group-hover:border-[#E02722]">
            <div className="flex items-center justify-between border-b border-[#F4F0E8]/15 pb-2.5">
              <div className="flex items-center gap-2">
                <span className="rounded-md bg-[#E02722] px-2.5 py-0.5 font-anton text-base tracking-wide text-[#F4F0E8]">
                  {member.promo}
                </span>
                <span className="font-display text-xs font-extrabold tracking-[0.2em] uppercase text-[#F4F0E8]/60">
                  ESC BOARD
                </span>
              </div>
              <div className="flex items-center gap-1.5">
                <SportMark sport={member.fav_sport} className="h-5 w-5 text-[#E02722]" />
                <span className="text-[11px] font-bold uppercase tracking-wider text-[#F4F0E8]/75">
                  {getSportLabel(member.fav_sport, locale)}
                </span>
              </div>
            </div>

            {/* Portrait Window (no blurry dots) */}
            <div className="relative my-3 h-52 w-full overflow-hidden rounded-xl border border-[#F4F0E8]/15 bg-[#0C1013]">
              {member.photo_url ? (
                <img
                  src={member.photo_url}
                  alt={member.name}
                  loading="lazy"
                  className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                />
              ) : (
                <div className="relative flex h-full w-full flex-col justify-between p-3">
                  <svg
                    viewBox="0 0 300 200"
                    preserveAspectRatio="xMidYMid slice"
                    aria-hidden="true"
                    className="absolute inset-0 h-full w-full"
                  >
                    <rect width="300" height="200" fill="#0C1013" />
                    <polygon points="0,180 300,30 300,95 0,200" fill="#E02722" opacity="0.88" />
                    <circle cx="150" cy="76" r="28" fill="#F4F0E8" opacity="0.22" />
                    <path d="M90 198 C96 130, 204 130, 210 198 Z" fill="#F4F0E8" opacity="0.22" />
                  </svg>
                  <div className="relative z-10 flex items-center justify-between">
                    <EagleMark className="h-6 w-7" />
                  </div>
                </div>
              )}
              <div className="absolute right-2.5 bottom-2.5 rounded-full bg-[#0C1013]/90 px-2.5 py-1 text-[10px] font-bold uppercase tracking-widest text-[#F4F0E8]">
                {t.board.flipHint} ↻
              </div>
            </div>

            <div>
              <div className="font-display text-xs font-extrabold tracking-[0.16em] uppercase text-[#E02722]">
                {pick(member.role_fr, member.role_en)}
              </div>
              <h3 className="mt-0.5 truncate font-anton text-3xl uppercase leading-none text-[#F4F0E8]">
                {member.name}
              </h3>
            </div>

            <div className="mt-2.5 grid grid-cols-4 gap-1.5 border-t border-[#F4F0E8]/15 pt-2.5">
              {statRows.map((st) => (
                <div key={st.label} className="rounded bg-[#0C1013] px-1.5 py-1 text-center text-[#F4F0E8]">
                  <div className="font-anton text-base leading-none text-[#E02722]">{st.val}</div>
                  <div className="mt-0.5 truncate text-[9px] font-semibold uppercase tracking-wider text-[#F4F0E8]/65">
                    {st.label}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* BACK — Radar Chart Sheet matching TeamPlayerCard */}
          <div className="backface-hidden rotate-y-180 absolute inset-0 flex flex-col justify-between rounded-2xl border-2 border-[#0C1013] bg-[#F4F0E8] p-4 text-[#0C1013] shadow-[6px_6px_0_#E02722]">
            <div className="border-b-2 border-[#0C1013] pb-2">
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <h3 className="truncate font-anton text-2xl uppercase leading-none text-[#0C1013]">
                    {member.name}
                  </h3>
                  <div className="mt-1 text-[11px] font-bold uppercase tracking-wider text-[#0C1013]/75">
                    ESC BOARD • {member.promo} • {getSportLabel(member.fav_sport, locale)}
                  </div>
                </div>
                <span className="shrink-0 rounded bg-[#E02722] px-2 py-0.5 font-display text-xs font-black uppercase text-[#F4F0E8]">
                  {pick(member.role_fr, member.role_en)}
                </span>
              </div>
            </div>

            <div className="my-1 flex flex-col items-center">
              <div className="text-center text-[10px] font-extrabold tracking-[0.14em] uppercase text-[#0C1013]">
                {pick("PARAMÈTRES D'APTITUDE (SUR 5)", "ABILITY PARAMETERS (OUT OF 5)")}
              </div>
              <HaikyuuRadarChart stats={radarStats} accentColor="#E02722" locale={locale} />
            </div>

            <div className="border-t-2 border-[#0C1013] pt-2">
              <p className="line-clamp-2 text-xs italic font-semibold leading-snug text-[#0C1013]">
                “{pick(member.fun_line_fr, member.fun_line_en)}”
              </p>

              <div className="mt-2 flex flex-wrap items-center justify-between gap-2 text-[10px] uppercase tracking-widest text-[#0C1013]/70">
                <div className="flex items-center gap-2">
                  <a
                    href={toMailtoHref(memberEmail)}
                    onClick={(e) => e.stopPropagation()}
                    className="rounded border border-[#0C1013]/30 bg-[#0C1013] px-2 py-0.5 font-bold text-[#F4F0E8] hover:bg-[#E02722]"
                  >
                    Email
                  </a>
                  <a
                    href={memberLinkedIn}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={(e) => e.stopPropagation()}
                    className="rounded bg-[#E02722] px-2 py-0.5 font-bold text-[#F4F0E8] hover:bg-[#0C1013]"
                  >
                    LinkedIn ↗
                  </a>
                </div>
                <span className="flex items-center gap-1 font-bold">
                  <TriangleBullet className="h-2 w-2 text-[#E02722]" />
                  {pick("Retourner ↻", "Flip back ↻")}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
