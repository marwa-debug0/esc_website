"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import gsap from "gsap";
import type {
  BoardMember,
  ClubEvent,
  ClubStat,
  GalleryAlbum,
  MatchOfWeek,
  SchoolTeam,
  SponsorItem,
  WeeklySlot,
} from "@/lib/types";
import { SPORTS_META } from "@/data/seed";
import { useLanguage } from "@/lib/i18n/context";
import { getSportLabel } from "@/lib/i18n/dictionary";
import { computeEventBadge, isItemVisible } from "@/lib/data/repository";
import { readDemoStore } from "@/lib/data/demo-store";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { CourtLinesCanvas } from "./CourtLinesCanvas";
import { CollectiblePlayerCard } from "@/components/board/CollectiblePlayerCard";
import {
  PosterSectionDivider,
  RubberStamp,
  ScribbleArrow,
  SportMark,
  TapeStrip,
  TornCutoutPhoto,
  TriangleBullet,
} from "@/components/ui/Marks";

interface HomeClientProps {
  initialData: {
    events: ClubEvent[];
    weeklySlots: WeeklySlot[];
    matchOfWeek: MatchOfWeek;
    boardMembers: BoardMember[];
    sponsors: SponsorItem[];
    albums: GalleryAlbum[];
    teams: SchoolTeam[];
    stats: ClubStat[];
  };
}

function useCountdown(targetIso: string) {
  const [diff, setDiff] = useState<number>(() =>
    Math.max(0, new Date(targetIso).getTime() - Date.now())
  );

  useEffect(() => {
    const tick = () => {
      setDiff(Math.max(0, new Date(targetIso).getTime() - Date.now()));
    };
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, [targetIso]);

  const totalSec = Math.floor(diff / 1000);
  const days = Math.floor(totalSec / 86400);
  const hours = Math.floor((totalSec % 86400) / 3600);
  const mins = Math.floor((totalSec % 3600) / 60);
  const secs = totalSec % 60;
  return { days, hours, mins, secs, isZero: diff <= 0 };
}

export function HomeClient({ initialData }: HomeClientProps) {
  const { locale, t, pick } = useLanguage();
  const heroRef = useRef<HTMLDivElement>(null);

  const [data, setData] = useState(initialData);

  // If running on local seed mode, pick up live edits saved in /admin via localStorage
  useEffect(() => {
    if (isSupabaseConfigured()) return;
    const demo = readDemoStore();
    setData({
      events: demo.club_events.filter((e) => isItemVisible(e, { isEvent: true })),
      weeklySlots: demo.weekly_slots.filter((s) => isItemVisible(s)),
      matchOfWeek:
        demo.match_of_week.find((m) => isItemVisible(m)) ?? initialData.matchOfWeek,
      boardMembers: demo.board_members
        .filter((b) => isItemVisible(b))
        .sort((a, b) => a.sort_order - b.sort_order),
      sponsors: demo.sponsors.filter((s) => isItemVisible(s)),
      albums: demo.gallery_albums.filter((a) => isItemVisible(a)),
      teams: demo.school_teams.filter((tm) => isItemVisible(tm)),
      stats: demo.club_stats.sort((a, b) => a.sort_order - b.sort_order),
    });
  }, [initialData]);

  // Hero entrance animation (one intentional GSAP moment, respects prefers-reduced-motion)
  useEffect(() => {
    const el = heroRef.current;
    if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const ctx = gsap.context(() => {
      gsap.from(".hero-reveal", {
        y: 28,
        opacity: 0,
        duration: 0.7,
        stagger: 0.08,
        ease: "power3.out",
      });
    }, heroRef);
    return () => ctx.revert();
  }, []);

  const countdown = useCountdown(data.matchOfWeek.kickoff_at);

  const activeEvents = useMemo(
    () => data.events.filter((ev) => isItemVisible(ev, { isEvent: true })).slice(0, 6),
    [data.events]
  );

  const boysTeams = data.teams.filter((tm) => tm.gender === "boys");
  const girlsTeams = data.teams.filter((tm) => tm.gender === "girls");

  const stickerRotations = [
    "-rotate-2 translate-y-0",
    "rotate-2 sm:translate-y-3",
    "-rotate-1 sm:-translate-y-1",
    "rotate-1 sm:translate-y-4",
    "-rotate-2 sm:translate-y-1",
    "rotate-2 sm:-translate-y-2",
    "-rotate-1 sm:translate-y-3",
    "rotate-1 translate-y-0",
  ];

  const collageShots = useMemo(() => {
    const albumPhotos = data.albums.flatMap((a) =>
      a.photos.map((p) => ({
        url: p.url || null,
        label: pick(p.caption_fr, p.caption_en),
      }))
    );
    return [
      albumPhotos[0] ?? {
        url: null,
        label: pick("Terrain extérieur — Session soir", "Outdoor court — Evening run"),
      },
      albumPhotos[1] ?? {
        url: null,
        label: pick("Supporters & ambiance ENSIAS", "ENSIAS sidelines & energy"),
      },
      albumPhotos[2] ?? {
        url: null,
        label: pick("Tournoi inter-écoles", "Inter-school tournament"),
      },
    ];
  }, [data.albums, pick]);

  const formatShortDate = (iso: string | null) => {
    if (!iso) return "";
    try {
      return new Intl.DateTimeFormat(locale === "fr" ? "fr-FR" : "en-US", {
        weekday: "short",
        day: "numeric",
        month: "short",
        hour: "2-digit",
        minute: "2-digit",
      }).format(new Date(iso));
    } catch {
      return "";
    }
  };

  return (
    <div className="relative overflow-hidden">
      {/* HERO + COURT LINES ZONE */}
      <div id="hero-court-zone" ref={heroRef} className="relative">
        <CourtLinesCanvas />

        {/* 1. HERO SECTION */}
        <section className="relative z-10 mx-auto max-w-7xl px-4 pt-8 pb-16 sm:px-6 sm:pt-14 sm:pb-24">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <RubberStamp text={t.hero.stamp} className="hero-reveal" />
            <div className="hero-reveal flex items-center gap-2 border border-[#262523] bg-[#151517]/90 px-3 py-1 text-xs font-medium text-[#A8A298]">
              <span className="h-2 w-2 rounded-full bg-[#AF0305]" />
              <span>{t.hero.courtNote}</span>
            </div>
          </div>

          {/* Giant Split Poster Headline with Eagle/Triangle Mark in the Middle */}
          <div className="hero-reveal mt-8 sm:mt-10">
            <h1 className="flex flex-wrap items-center justify-center gap-x-3 gap-y-2 text-center font-display text-[3.4rem] leading-[0.88] font-black italic tracking-tight uppercase text-[#F3EFE6] sm:gap-x-6 sm:text-[6.2rem] lg:text-[8.2rem]">
              <span>ENSIAS</span>
              <span className="relative inline-flex items-center justify-center px-1 sm:px-2">
                <span
                  aria-hidden="true"
                  className="absolute inset-0 scale-110 bg-[#AF0305]/20 blur-xl"
                />
                <img
                  src="/esc-logo.svg"
                  alt="ESC Eagle Emblem"
                  className="relative h-14 w-auto drop-shadow-[0_0_16px_rgba(175,3,5,0.45)] sm:h-24 lg:h-32"
                />
              </span>
              <span className="text-[#F3EFE6]">
                3A<span className="text-[#AF0305]">CHT</span>
              </span>
            </h1>
          </div>

          {/* Tagline + Asymmetric Photo & CTA Strip */}
          <div className="mt-10 grid items-center gap-10 lg:grid-cols-12 lg:gap-8">
            <div className="hero-reveal space-y-6 lg:col-span-5">
              <p className="border-l-4 border-[#AF0305] pl-4 text-base leading-relaxed text-[#F3EFE6]/90 sm:text-lg">
                {t.hero.tagline}
              </p>

              <div className="flex flex-wrap items-center gap-3.5">
                <Link
                  href="/join"
                  className="clip-triangle-corner inline-flex h-12 items-center gap-2 bg-[#AF0305] px-7 font-display text-lg font-black italic tracking-wider uppercase text-[#F3EFE6] shadow-[4px_4px_0_#F3EFE6] transition-transform hover:-translate-y-0.5 hover:bg-[#D61F22]"
                >
                  <span>{t.hero.ctaPrimary}</span>
                  <TriangleBullet className="h-2.5 w-2.5 rotate-90" />
                </Link>

                <Link
                  href="/this-week"
                  className="inline-flex h-12 items-center gap-2 border-2 border-[#F3EFE6]/70 bg-[#0B0B0C]/80 px-6 font-display text-lg font-extrabold tracking-wider uppercase text-[#F3EFE6] transition-colors hover:border-[#AF0305] hover:text-[#AF0305]"
                >
                  <span>{t.hero.ctaSecondary}</span>
                </Link>
              </div>
            </div>

            {/* Tilted torn-cutout poster photo cluster inspired by reference */}
            <div className="hero-reveal grid grid-cols-1 items-center gap-6 sm:grid-cols-12 sm:gap-4 lg:col-span-7">
              <div className="sm:col-span-6">
                <TornCutoutPhoto
                  imageUrl={collageShots[0]?.url ?? null}
                  alt="ENSIAS Sports Club outdoor court"
                  label={pick("Terrain extérieur ENSIAS", "ENSIAS Outdoor Court")}
                  backing="red"
                  rotateClass="-rotate-2 sm:-rotate-3"
                  clipVariant="a"
                />
              </div>
              <div className="mx-auto w-11/12 sm:col-span-6 sm:w-full sm:-ml-4 sm:translate-y-6">
                <TornCutoutPhoto
                  imageUrl={collageShots[1]?.url ?? null}
                  alt="ENSIAS Sports Club action"
                  label={pick("Matchs & Supporters", "Matches & Crowd")}
                  backing="paper"
                  rotateClass="rotate-2"
                  clipVariant="b"
                />
              </div>
            </div>
          </div>
        </section>

        {/* 2. CURRENT EVENTS STRIP */}
        <section
          aria-labelledby="heading-events"
          className="relative z-10 border-t border-[#262523] bg-[#151517]/80 py-12"
        >
          <div className="mx-auto max-w-7xl px-4 sm:px-6">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div>
                <span className="flex items-center gap-2 font-display text-xs font-extrabold tracking-[0.22em] uppercase text-[#AF0305]">
                  <TriangleBullet className="h-2.5 w-2.5" />
                  {t.events.eyebrow}
                </span>
                <h2
                  id="heading-events"
                  className="mt-1 font-display text-4xl font-black italic uppercase tracking-tight text-[#F3EFE6] sm:text-5xl"
                >
                  {t.events.title}
                </h2>
              </div>
              <Link
                href="/this-week"
                className="text-xs font-bold uppercase tracking-widest text-[#F3EFE6] underline decoration-[#AF0305] decoration-2 underline-offset-4 hover:text-[#AF0305]"
              >
                {t.events.seeWeek} →
              </Link>
            </div>

            {activeEvents.length === 0 ? (
              <p className="mt-6 border border-[#262523] bg-[#0B0B0C] p-6 text-sm text-[#A8A298]">
                {t.events.empty}
              </p>
            ) : (
              <div className="mt-7 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                {activeEvents.map((ev, idx) => {
                  const badge = computeEventBadge(ev);
                  const badgeLabel =
                    badge === "live"
                      ? t.events.live
                      : badge === "today"
                      ? t.events.today
                      : t.events.soon;

                  const badgeStyle =
                    badge === "live"
                      ? "bg-[#AF0305] text-[#F3EFE6]"
                      : badge === "today"
                      ? "bg-[#F3EFE6] text-[#0B0B0C]"
                      : "bg-[#262523] text-[#F3EFE6]";

                  return (
                    <article
                      key={ev.id}
                      className={`clip-triangle-corner flex flex-col justify-between border border-[#262523] bg-[#0B0B0C] p-4 transition-transform hover:-translate-y-1 ${
                        idx % 2 === 1 ? "sm:translate-y-2" : ""
                      }`}
                    >
                      <div>
                        <div className="flex items-center justify-between gap-2">
                          <span
                            className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 font-display text-xs font-black tracking-widest uppercase ${badgeStyle}`}
                          >
                            {badge === "live" && (
                              <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-[#F3EFE6]" />
                            )}
                            {badgeLabel}
                          </span>
                          <span className="flex items-center gap-1 text-[11px] font-semibold uppercase tracking-wider text-[#A8A298]">
                            <SportMark sport={ev.sport} className="h-4 w-4 text-[#AF0305]" />
                            {getSportLabel(ev.sport, locale)}
                          </span>
                        </div>

                        <h3 className="mt-3 font-display text-xl font-black uppercase leading-tight text-[#F3EFE6]">
                          {pick(ev.title_fr, ev.title_en)}
                        </h3>
                        <p className="mt-1.5 text-xs leading-relaxed text-[#A8A298]">
                          {pick(ev.description_fr, ev.description_en)}
                        </p>
                      </div>

                      <div className="mt-4 space-y-1 border-t border-[#262523] pt-3 text-[11px] font-medium text-[#A8A298]">
                        {ev.starts_at && (
                          <div className="text-[#F3EFE6]">{formatShortDate(ev.starts_at)}</div>
                        )}
                        <div className="flex items-center gap-1.5">
                          <TriangleBullet className="h-2 w-2 text-[#AF0305]" />
                          <span>{pick(ev.location_fr, ev.location_en)}</span>
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </div>
        </section>
      </div>

      <PosterSectionDivider />

      {/* 3. MATCH OF THE WEEK */}
      <section aria-labelledby="heading-motw" className="py-16 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <div className="grid items-center gap-10 lg:grid-cols-12">
            <div className="lg:col-span-7 space-y-6">
              <div className="flex flex-wrap items-center gap-3">
                <span className="bg-[#AF0305] px-3 py-1 font-display text-xs font-black tracking-[0.2em] uppercase text-[#F3EFE6]">
                  {t.motw.eyebrow}
                </span>
                <span className="border border-[#262523] px-2.5 py-1 font-display text-xs font-bold tracking-widest uppercase text-[#A8A298]">
                  {data.matchOfWeek.is_recap ? t.motw.recapBadge : t.motw.previewBadge}
                </span>
              </div>

              <h2
                id="heading-motw"
                className="font-display text-4xl font-black italic uppercase leading-[0.95] text-[#F3EFE6] sm:text-6xl"
              >
                {data.matchOfWeek.home_team}{" "}
                <span className="text-[#AF0305]">VS</span>{" "}
                {data.matchOfWeek.away_team}
              </h2>

              <p className="flex items-center gap-2 text-sm font-medium text-[#A8A298]">
                <SportMark sport={data.matchOfWeek.sport} className="h-5 w-5 text-[#AF0305]" />
                <span>{getSportLabel(data.matchOfWeek.sport, locale)}</span>
                <span>•</span>
                <span>{pick(data.matchOfWeek.venue_fr, data.matchOfWeek.venue_en)}</span>
              </p>

              {/* Countdown OR Scoreboard */}
              {!data.matchOfWeek.is_recap ? (
                <div className="border-2 border-[#262523] bg-[#151517] p-4 sm:p-5">
                  <div className="mb-3 font-display text-xs font-bold tracking-[0.2em] uppercase text-[#A8A298]">
                    {t.motw.countdownLabel}
                  </div>
                  {countdown.isZero ? (
                    <div className="font-display text-3xl font-black italic text-[#AF0305]">
                      {t.motw.liveNow}
                    </div>
                  ) : (
                    <div className="grid grid-cols-4 gap-2 sm:gap-4">
                      {[
                        { val: countdown.days, lbl: t.motw.days },
                        { val: countdown.hours, lbl: t.motw.hours },
                        { val: countdown.mins, lbl: t.motw.mins },
                        { val: countdown.secs, lbl: t.motw.secs },
                      ].map((unit) => (
                        <div
                          key={unit.lbl}
                          className="border border-[#262523] bg-[#0B0B0C] px-2 py-3 text-center"
                        >
                          <div className="font-display text-3xl font-black text-[#F3EFE6] sm:text-4xl">
                            {String(unit.val).padStart(2, "0")}
                          </div>
                          <div className="font-display text-xs font-bold tracking-widest text-[#AF0305]">
                            {unit.lbl}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              ) : (
                <div className="flex items-center gap-6 border-2 border-[#AF0305] bg-[#151517] p-5">
                  <div className="font-display text-4xl font-black text-[#F3EFE6]">
                    {data.matchOfWeek.home_score} — {data.matchOfWeek.away_score}
                  </div>
                </div>
              )}

              <p className="max-w-xl text-sm leading-relaxed text-[#F3EFE6]/85 sm:text-base">
                {data.matchOfWeek.is_recap
                  ? pick(data.matchOfWeek.recap_fr, data.matchOfWeek.recap_en)
                  : pick(data.matchOfWeek.preview_fr, data.matchOfWeek.preview_en)}
              </p>

              {/* Player of the Match Sticker */}
              <div className="relative inline-block -rotate-1 border-2 border-[#F3EFE6] bg-[#0B0B0C] p-4 shadow-[5px_5px_0_#AF0305]">
                <span className="inline-block bg-[#AF0305] px-2 py-0.5 font-display text-[11px] font-black tracking-widest uppercase text-[#F3EFE6]">
                  {t.motw.potm}
                </span>
                <div className="mt-1.5 font-display text-2xl font-black uppercase text-[#F3EFE6]">
                  {data.matchOfWeek.player_of_match_name}
                </div>
                <p className="text-xs text-[#A8A298]">
                  {pick(
                    data.matchOfWeek.player_of_match_note_fr,
                    data.matchOfWeek.player_of_match_note_en
                  )}
                </p>
              </div>
            </div>

            <div className="lg:col-span-5">
              <TornCutoutPhoto
                imageUrl={data.matchOfWeek.image_url}
                alt={pick(data.matchOfWeek.title_fr, data.matchOfWeek.title_en)}
                label={pick(data.matchOfWeek.title_fr, data.matchOfWeek.title_en)}
                backing="red"
                rotateClass="rotate-2"
                clipVariant="c"
              />
            </div>
          </div>
        </div>
      </section>

      <PosterSectionDivider />

      {/* 4. PICK YOUR SPORT — Playful staggered sticker set (NOT a card grid) */}
      <section aria-labelledby="heading-sports" className="bg-[#151517]/50 py-16 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div className="max-w-xl">
              <span className="flex items-center gap-2 font-display text-xs font-extrabold tracking-[0.22em] uppercase text-[#AF0305]">
                <TriangleBullet className="h-2.5 w-2.5" />
                {t.sports.eyebrow}
              </span>
              <h2
                id="heading-sports"
                className="mt-1 font-display text-4xl font-black italic uppercase text-[#F3EFE6] sm:text-5xl"
              >
                {t.sports.title}
              </h2>
              <p className="mt-2 text-sm text-[#A8A298]">{t.sports.subtitle}</p>
            </div>
            <Link
              href="/play"
              className="text-xs font-bold uppercase tracking-widest text-[#F3EFE6] underline decoration-[#AF0305] decoration-2 underline-offset-4 hover:text-[#AF0305]"
            >
              {t.sports.allLink} →
            </Link>
          </div>

          <div className="mt-10 flex flex-wrap items-center justify-center gap-4 sm:justify-start sm:gap-6">
            {SPORTS_META.map((sp, index) => (
              <Link
                key={sp.key}
                href={`/play#${sp.key}`}
                className={`group relative flex items-center gap-3.5 border-2 border-[#262523] bg-[#0B0B0C] px-5 py-4 transition-all duration-200 hover:-translate-y-1.5 hover:border-[#AF0305] hover:shadow-[5px_5px_0_#AF0305] ${
                  stickerRotations[index % stickerRotations.length]
                }`}
              >
                <div className="clip-triangle-corner flex h-12 w-12 items-center justify-center bg-[#151517] text-[#F3EFE6] transition-transform duration-200 group-hover:scale-110 group-hover:rotate-6 group-hover:bg-[#AF0305]">
                  <SportMark sport={sp.key} className="h-7 w-7" />
                </div>
                <div>
                  <div className="font-display text-2xl font-black italic uppercase tracking-wide text-[#F3EFE6]">
                    {pick(sp.name_fr, sp.name_en)}
                  </div>
                  <div className="text-[11px] font-medium text-[#A8A298]">
                    {pick(sp.spot_fr, sp.spot_en)}
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <PosterSectionDivider />

      {/* 5. NUMBERS — Real verified numbers + clearly marked editable PLACEHOLDERs */}
      <section aria-labelledby="heading-numbers" className="py-16 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
            <div>
              <span className="flex items-center gap-2 font-display text-xs font-extrabold tracking-[0.22em] uppercase text-[#AF0305]">
                <TriangleBullet className="h-2.5 w-2.5" />
                {t.numbers.eyebrow}
              </span>
              <h2
                id="heading-numbers"
                className="mt-1 font-display text-4xl font-black italic uppercase text-[#F3EFE6] sm:text-5xl"
              >
                {t.numbers.title}
              </h2>
            </div>
          </div>

          {/* Verified Real Numbers — asymmetric scoreboard layout */}
          <div className="grid gap-4 sm:grid-cols-12">
            {data.stats
              .filter((st) => st.is_real)
              .map((st, idx) => (
                <div
                  key={st.id}
                  className={`relative border-2 border-[#F3EFE6]/25 bg-[#151517] p-6 ${
                    idx === 0 || idx === 1 ? "sm:col-span-6 lg:col-span-4" : "sm:col-span-6 lg:col-span-2"
                  } ${idx % 2 === 1 ? "lg:translate-y-3" : ""}`}
                >
                  <div className="flex items-center justify-between">
                    <span className="bg-[#AF0305] px-2 py-0.5 font-display text-[10px] font-bold tracking-[0.2em] uppercase text-[#F3EFE6]">
                      {t.numbers.verified}
                    </span>
                    <TriangleBullet className="h-2.5 w-2.5 text-[#AF0305]" />
                  </div>
                  <div className="mt-4 font-display text-5xl font-black italic tracking-tight text-[#F3EFE6] sm:text-6xl">
                    {st.value_display}
                  </div>
                  <p className="mt-2 text-sm font-medium text-[#A8A298]">
                    {pick(st.label_fr, st.label_en)}
                  </p>
                </div>
              ))}
          </div>

          {/* Editable Placeholder Slots */}
          <div className="mt-6 grid gap-4 sm:grid-cols-2">
            {data.stats
              .filter((st) => !st.is_real)
              .map((st) => (
                <div
                  key={st.id}
                  className="flex flex-wrap items-center justify-between gap-4 border-2 border-dashed border-[#262523] bg-[#0B0B0C] px-5 py-4"
                >
                  <div>
                    <span className="border border-[#A8A298]/40 px-2 py-0.5 font-display text-[10px] font-bold tracking-[0.2em] uppercase text-[#A8A298]">
                      {t.numbers.placeholderTag}
                    </span>
                    <p className="mt-1.5 text-sm font-medium text-[#A8A298]">
                      {pick(st.label_fr, st.label_en)}
                    </p>
                  </div>
                  <div className="font-display text-3xl font-black italic text-[#F3EFE6]/70">
                    {st.value_display}
                  </div>
                </div>
              ))}
          </div>
        </div>
      </section>

      <PosterSectionDivider />

      {/* 6. PHOTO MOMENT — Big messy real photo collage */}
      <section aria-labelledby="heading-collage" className="bg-[#151517]/50 py-16 sm:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div className="max-w-xl">
              <span className="flex items-center gap-2 font-display text-xs font-extrabold tracking-[0.22em] uppercase text-[#AF0305]">
                <TriangleBullet className="h-2.5 w-2.5" />
                {t.collage.eyebrow}
              </span>
              <h2
                id="heading-collage"
                className="mt-1 font-display text-4xl font-black italic uppercase text-[#F3EFE6] sm:text-5xl"
              >
                {t.collage.title}
              </h2>
              <p className="mt-2 text-sm text-[#A8A298]">{t.collage.subtitle}</p>
            </div>
            <Link
              href="/gallery"
              className="clip-triangle-corner inline-flex items-center gap-2 bg-[#F3EFE6] px-5 py-2.5 font-display text-sm font-black uppercase tracking-wider text-[#0B0B0C] hover:bg-[#AF0305] hover:text-[#F3EFE6]"
            >
              <span>{t.collage.cta}</span>
            </Link>
          </div>

          <div className="mt-12 grid items-center gap-10 md:grid-cols-12">
            <div className="md:col-span-5">
              <TornCutoutPhoto
                imageUrl={collageShots[0]?.url ?? null}
                alt={collageShots[0]?.label ?? "Campus photo 1"}
                label={collageShots[0]?.label ?? "PHOTO PLACEHOLDER"}
                backing="red"
                rotateClass="-rotate-3"
                clipVariant="a"
              />
            </div>
            <div className="md:col-span-4 md:-ml-8 md:translate-y-8">
              <TornCutoutPhoto
                imageUrl={collageShots[1]?.url ?? null}
                alt={collageShots[1]?.label ?? "Campus photo 2"}
                label={collageShots[1]?.label ?? "PHOTO PLACEHOLDER"}
                backing="paper"
                rotateClass="rotate-2"
                clipVariant="b"
              />
            </div>
            <div className="md:col-span-3 md:-ml-6 md:-translate-y-4">
              <div className="space-y-4">
                <ScribbleArrow className="hidden h-10 w-20 md:block" />
                <TornCutoutPhoto
                  imageUrl={collageShots[2]?.url ?? null}
                  alt={collageShots[2]?.label ?? "Campus photo 3"}
                  label={collageShots[2]?.label ?? "PHOTO PLACEHOLDER"}
                  backing="red"
                  rotateClass="-rotate-2"
                  clipVariant="c"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      <PosterSectionDivider />

      {/* 7. SCHOOL TEAMS — Boys' and Girls' teams with equal billing */}
      <section aria-labelledby="heading-teams" className="py-16 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div className="max-w-xl">
              <span className="flex items-center gap-2 font-display text-xs font-extrabold tracking-[0.22em] uppercase text-[#AF0305]">
                <TriangleBullet className="h-2.5 w-2.5" />
                {t.teams.eyebrow}
              </span>
              <h2
                id="heading-teams"
                className="mt-1 font-display text-4xl font-black italic uppercase text-[#F3EFE6] sm:text-5xl"
              >
                {t.teams.title}
              </h2>
              <p className="mt-2 text-sm text-[#A8A298]">{t.teams.subtitle}</p>
            </div>
            <Link
              href="/teams"
              className="text-xs font-bold uppercase tracking-widest text-[#F3EFE6] underline decoration-[#AF0305] decoration-2 underline-offset-4 hover:text-[#AF0305]"
            >
              {t.teams.cta} →
            </Link>
          </div>

          <div className="mt-8 grid gap-6 md:grid-cols-2">
            {/* Boys Column */}
            <div className="clip-triangle-corner border-2 border-[#262523] bg-[#151517] p-6">
              <div className="flex items-center justify-between border-b border-[#262523] pb-3">
                <h3 className="font-display text-3xl font-black italic uppercase text-[#F3EFE6]">
                  {t.teams.boys}
                </h3>
                <span className="bg-[#AF0305] px-2.5 py-0.5 font-display text-xs font-bold tracking-widest uppercase text-[#F3EFE6]">
                  ENSIAS
                </span>
              </div>
              <div className="mt-4 space-y-3">
                {boysTeams.slice(0, 3).map((tm) => (
                  <div
                    key={tm.id}
                    className="flex items-start justify-between gap-3 border-b border-[#262523]/70 pb-3 last:border-b-0"
                  >
                    <div className="flex items-start gap-3">
                      <SportMark sport={tm.sport} className="mt-0.5 h-6 w-6 text-[#AF0305]" />
                      <div>
                        <div className="font-display text-xl font-bold uppercase text-[#F3EFE6]">
                          {getSportLabel(tm.sport, locale)}
                        </div>
                        <div className="text-xs text-[#A8A298]">
                          {t.teams.captain}: {tm.captain_name}
                        </div>
                      </div>
                    </div>
                    <span className="text-right text-xs font-medium text-[#A8A298]">
                      {pick(tm.training_slot_fr, tm.training_slot_en)}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* Girls Column — Equal visual weight */}
            <div className="clip-triangle-corner border-2 border-[#F3EFE6]/30 bg-[#151517] p-6">
              <div className="flex items-center justify-between border-b border-[#262523] pb-3">
                <h3 className="font-display text-3xl font-black italic uppercase text-[#F3EFE6]">
                  {t.teams.girls}
                </h3>
                <span className="bg-[#F3EFE6] px-2.5 py-0.5 font-display text-xs font-bold tracking-widest uppercase text-[#0B0B0C]">
                  ENSIAS
                </span>
              </div>
              <div className="mt-4 space-y-3">
                {girlsTeams.slice(0, 3).map((tm) => (
                  <div
                    key={tm.id}
                    className="flex items-start justify-between gap-3 border-b border-[#262523]/70 pb-3 last:border-b-0"
                  >
                    <div className="flex items-start gap-3">
                      <SportMark sport={tm.sport} className="mt-0.5 h-6 w-6 text-[#AF0305]" />
                      <div>
                        <div className="font-display text-xl font-bold uppercase text-[#F3EFE6]">
                          {getSportLabel(tm.sport, locale)}
                        </div>
                        <div className="text-xs text-[#A8A298]">
                          {t.teams.captain}: {tm.captain_name}
                        </div>
                      </div>
                    </div>
                    <span className="text-right text-xs font-medium text-[#A8A298]">
                      {pick(tm.training_slot_fr, tm.training_slot_en)}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      <PosterSectionDivider />

      {/* 8. MEET THE BOARD — Collectible Player Cards */}
      <section aria-labelledby="heading-board" className="bg-[#151517]/50 py-16 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div className="max-w-xl">
              <span className="flex items-center gap-2 font-display text-xs font-extrabold tracking-[0.22em] uppercase text-[#AF0305]">
                <TriangleBullet className="h-2.5 w-2.5" />
                {t.board.eyebrow}
              </span>
              <h2
                id="heading-board"
                className="mt-1 font-display text-4xl font-black italic uppercase text-[#F3EFE6] sm:text-5xl"
              >
                {t.board.title}
              </h2>
              <p className="mt-2 text-sm text-[#A8A298]">{t.board.subtitle}</p>
            </div>
            <Link
              href="/board"
              className="clip-triangle-corner inline-flex items-center gap-2 bg-[#AF0305] px-5 py-2.5 font-display text-sm font-black uppercase tracking-wider text-[#F3EFE6] hover:bg-[#D61F22]"
            >
              <span>{t.board.cta} ({data.boardMembers.length})</span>
            </Link>
          </div>

          <div className="mt-10 grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
            {data.boardMembers.slice(0, 6).map((member, idx) => (
              <div key={member.id} className={idx % 3 === 1 ? "lg:translate-y-4" : ""}>
                <CollectiblePlayerCard member={member} />
              </div>
            ))}
          </div>
        </div>
      </section>

      <PosterSectionDivider />

      {/* 9. JOIN IN 3 STEPS */}
      <section aria-labelledby="heading-join" className="py-16 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <div className="max-w-xl">
            <span className="flex items-center gap-2 font-display text-xs font-extrabold tracking-[0.22em] uppercase text-[#AF0305]">
              <TriangleBullet className="h-2.5 w-2.5" />
              {t.joinSteps.eyebrow}
            </span>
            <h2
              id="heading-join"
              className="mt-1 font-display text-4xl font-black italic uppercase text-[#F3EFE6] sm:text-5xl"
            >
              {t.joinSteps.title}
            </h2>
          </div>

          <div className="mt-10 grid items-stretch gap-6 md:grid-cols-3 md:pb-8">
            {t.joinSteps.steps.map((step, i) => (
              <div
                key={step.num}
                className={`relative flex flex-col justify-between border-2 border-[#262523] bg-[#151517] p-6 ${
                  i === 1 ? "md:translate-y-4 -rotate-1" : i === 2 ? "md:translate-y-8 rotate-1" : ""
                }`}
              >
                <div>
                  <div className="flex items-center justify-between">
                    <span className="font-display text-5xl font-black italic text-[#AF0305]">
                      {step.num}
                    </span>
                    {i < 2 && <ScribbleArrow className="hidden h-7 w-12 md:block" />}
                  </div>
                  <h3 className="mt-4 font-display text-2xl font-black uppercase text-[#F3EFE6]">
                    {step.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-[#A8A298]">{step.desc}</p>
                </div>
                <TapeStrip className="absolute -top-2.5 right-6 rotate-6" />
              </div>
            ))}
          </div>

          <div className="mt-8">
            <Link
              href="/join"
              className="clip-triangle-corner inline-flex h-12 items-center gap-2 bg-[#AF0305] px-8 font-display text-lg font-black italic tracking-wider uppercase text-[#F3EFE6] shadow-[5px_5px_0_#F3EFE6] transition-transform hover:-translate-y-0.5 hover:bg-[#D61F22]"
            >
              <span>{t.joinSteps.cta}</span>
              <TriangleBullet className="h-2.5 w-2.5 rotate-90" />
            </Link>
          </div>
        </div>
      </section>

      <PosterSectionDivider />

      {/* 10. SPONSORS STRIP */}
      <section aria-labelledby="heading-sponsors" className="bg-[#151517] py-14">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <span className="font-display text-xs font-extrabold tracking-[0.22em] uppercase text-[#AF0305]">
                {t.sponsors.eyebrow}
              </span>
              <h2
                id="heading-sponsors"
                className="mt-1 font-display text-3xl font-black italic uppercase text-[#F3EFE6] sm:text-4xl"
              >
                {t.sponsors.title}
              </h2>
            </div>

            <Link
              href="/sponsors"
              className="clip-triangle-corner inline-flex items-center gap-2 border-2 border-[#F3EFE6] bg-[#0B0B0C] px-5 py-2.5 font-display text-sm font-black uppercase tracking-wider text-[#F3EFE6] hover:border-[#AF0305] hover:bg-[#AF0305]"
            >
              <span>{t.sponsors.cta}</span>
            </Link>
          </div>

          <div className="mt-8 grid gap-4 sm:grid-cols-3">
            {data.sponsors.map((sp) => (
              <div
                key={sp.id}
                className="flex items-center justify-between border border-dashed border-[#262523] bg-[#0B0B0C] p-4"
              >
                <div>
                  <div className="font-display text-xl font-black uppercase text-[#F3EFE6]">
                    {sp.name}
                  </div>
                  <div className="text-xs text-[#A8A298]">
                    {pick(sp.tagline_fr, sp.tagline_en)}
                  </div>
                </div>
                {sp.logo_url ? (
                  <img src={sp.logo_url} alt={sp.name} className="h-10 w-auto object-contain" />
                ) : (
                  <span className="border border-[#262523] px-2 py-1 font-display text-[10px] font-bold tracking-widest uppercase text-[#A8A298]">
                    LOGO
                  </span>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
