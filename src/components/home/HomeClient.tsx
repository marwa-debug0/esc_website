"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import type { ClubEvent, GalleryAlbum, SportKey, WeeklySlot } from "@/lib/types";
import { SPORTS_META } from "@/data/seed";
import { useLanguage } from "@/lib/i18n/context";
import { getSportLabel } from "@/lib/i18n/dictionary";
import { formatEventDate } from "@/lib/format-date";
import { computeEventBadge, isItemVisible } from "@/lib/data/repository";
import { readDemoStore } from "@/lib/data/demo-store";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { CourtLinesCanvas } from "./CourtLinesCanvas";
import { AddToCalendarButton } from "@/components/ui/AddToCalendarButton";
import { SportMark, TriangleBullet } from "@/components/ui/Marks";

const DAYS_FR = ["Lun", "Mar", "Mer", "Jeu", "Ven", "Sam", "Dim"];
const DAYS_EN = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

interface HomeClientProps {
  initialData: {
    events: ClubEvent[];
    weeklySlots: WeeklySlot[];
    albums: GalleryAlbum[];
  };
}

function useCountdown(targetIso: string | null) {
  const [diff, setDiff] = useState<number | null>(null);

  useEffect(() => {
    if (!targetIso) return;
    const tick = () => {
      setDiff(Math.max(0, new Date(targetIso).getTime() - Date.now()));
    };
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, [targetIso]);

  if (!targetIso || diff === null) {
    return { days: 0, hours: 0, mins: 0, secs: 0, isZero: false, ready: false };
  }

  const totalSec = Math.floor(diff / 1000);
  const days = Math.floor(totalSec / 86400);
  const hours = Math.floor((totalSec % 86400) / 3600);
  const mins = Math.floor((totalSec % 3600) / 60);
  const secs = totalSec % 60;
  return { days, hours, mins, secs, isZero: diff <= 0, ready: true };
}

export function HomeClient({ initialData }: HomeClientProps) {
  const { locale, t, pick } = useLanguage();
  const [data, setData] = useState(initialData);
  const [activeSport, setActiveSport] = useState<SportKey>("volleyball");
  const [mounted, setMounted] = useState(false);
  const [slideIdx, setSlideIdx] = useState(0);
  const [slidePaused, setSlidePaused] = useState(false);

  const gallerySlides = useMemo(
    () => [
      {
        src: "/images/ensias-football-court.jpg",
        alt: t.photoAlts.footballCourt,
        caption: pick("Matchs sur le terrain ENSIAS", "Pickup runs on the ENSIAS court"),
      },
      {
        src: "/images/ensias-outdoor-courts-aerial.jpg",
        alt: t.photoAlts.courtsAerial,
        caption: pick("Vue aérienne des terrains extérieurs", "Aerial view of the outdoor courts"),
      },
      {
        src: "/images/basketball-layup-sunset.jpg",
        alt: t.photoAlts.basketballLayup,
        caption: pick("Basket au coucher du soleil", "Sunset basketball session"),
      },
      {
        src: "/images/basketball-rebound-watch.jpg",
        alt: t.photoAlts.basketballRebound,
        caption: pick("L'énergie autour du terrain", "Energy around the court"),
      },
      {
        src: "/images/basketball-jump-shots.jpg",
        alt: t.photoAlts.basketballShots,
        caption: pick("Tirs et rebonds en fin de journée", "After-class buckets and rebounds"),
      },
    ],
    [t.photoAlts, pick]
  );

  useEffect(() => {
    if (slidePaused) return;
    const id = setInterval(() => {
      setSlideIdx((prev) => (prev + 1) % gallerySlides.length);
    }, 3800);
    return () => clearInterval(id);
  }, [slidePaused, gallerySlides.length]);

  useEffect(() => {
    setMounted(true);
    if (isSupabaseConfigured()) return;
    const demo = readDemoStore();
    setData({
      events: demo.club_events.filter((e) => isItemVisible(e, { isEvent: true })),
      weeklySlots: demo.weekly_slots.filter((s) => isItemVisible(s)),
      albums: demo.gallery_albums.filter((a) => isItemVisible(a)),
    });
  }, []);

  const activeEvents = useMemo(
    () => data.events.filter((ev) => isItemVisible(ev, { isEvent: true })).slice(0, 6),
    [data.events]
  );

  const nextCountdownEvent = useMemo(() => {
    const nowMs = Date.now();
    const upcoming = activeEvents.find(
      (ev) => ev.starts_at && new Date(ev.starts_at).getTime() > nowMs
    );
    return upcoming ?? activeEvents.find((ev) => Boolean(ev.starts_at)) ?? null;
  }, [activeEvents]);

  const countdown = useCountdown(nextCountdownEvent?.starts_at ?? null);

  const weeklySummary = useMemo(
    () =>
      data.weeklySlots
        .filter((s) => isItemVisible(s))
        .slice()
        .sort((a, b) => a.day_of_week - b.day_of_week || a.time_start.localeCompare(b.time_start)),
    [data.weeklySlots]
  );

  const activeSportMeta =
    SPORTS_META.find((s) => s.key === activeSport) ?? SPORTS_META[0];

  return (
    <div className="relative text-[#F4F0E8] space-y-3 sm:space-y-4">
      {/* ================================================================= */}
      {/* 1. POSTER HERO — Giant Anton Headline inside #0C1013 Panel        */}
      {/* ================================================================= */}
      <section className="w-full">
        <div className="relative flex min-h-[540px] w-full flex-col overflow-hidden rounded-[12px] border border-black/30 bg-[#0C1013] shadow-[0_24px_60px_rgba(0,0,0,0.45)] md:min-h-[calc(100vh-180px)] md:max-h-[820px]">
          {/* Grayscale outdoor courts background */}
          <Image
            src="/images/ensias-outdoor-courts-aerial.jpg"
            alt={t.photoAlts.hero}
            fill
            priority
            sizes="100vw"
            className="object-cover object-center grayscale opacity-[0.28]"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0"
            style={{
              background:
                "radial-gradient(circle at 50% 48%, rgba(12,16,19,0.18) 0%, rgba(12,16,19,0.72) 100%)",
            }}
          />

          {/* Subtle Side Poster Edge Tags (Desktop) */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute top-1/2 left-5 z-10 hidden -translate-y-1/2 -rotate-90 font-display text-[11px] font-extrabold tracking-[0.3em] uppercase text-[#F4F0E8]/35 lg:block"
          >
            ENSIAS T3ICH · RABAT
          </div>
          <div
            aria-hidden="true"
            className="pointer-events-none absolute top-1/2 right-5 z-10 hidden -translate-y-1/2 rotate-90 font-display text-[11px] font-extrabold tracking-[0.3em] uppercase text-[#F4F0E8]/35 lg:block"
          >
            {pick("8 DISCIPLINES · EST. 2020", "8 SPORTS · EST. 2020")}
          </div>

          {/* Centered Giant Poster Headline + Handwritten Accent */}
          <div className="relative z-10 flex flex-1 flex-col items-center justify-center px-4 py-10 text-center md:px-10 md:py-8">
            <div className="relative inline-flex flex-col items-center select-none">
              <h1 className="font-anton text-[clamp(68px,19vw,96px)] uppercase leading-[0.84] tracking-[-0.015em] text-[#E02722] md:text-[clamp(132px,15.5vw,210px)]">
                <span className="block">{pick("VIENS", "MEET US")}</span>
                <span className="block">{pick("DEHORS", "OUTSIDE")}</span>
                <span className="block">{pick("ET JOUE", "AND PLAY")}</span>
              </h1>

              {/* Handwritten line overlapping lower part of headline, rotated -6deg */}
              <div className="relative z-20 -mt-12 -rotate-6 flex flex-col items-center md:-mt-24 md:translate-x-12">
                <p
                  className="font-marker max-w-[300px] text-[34px] leading-[1.04] text-[#F4F0E8] md:max-w-none md:text-[clamp(44px,4.8vw,64px)]"
                  style={{ textShadow: "0 8px 24px rgba(0, 0, 0, 0.9)" }}
                >
                  <span className="block">{pick("Aucun prérequis.", "No prerequisites.")}</span>
                  <span className="block">{pick("Viens juste jouer !", "Just come play!")}</span>
                </p>

                {/* Hand-drawn red scribble underline */}
                <svg
                  viewBox="0 0 320 34"
                  fill="none"
                  aria-hidden="true"
                  className="mt-1.5 h-6 w-56 md:h-8 md:w-80"
                >
                  <path
                    d="M8 22 L126 10 L118 27 L166 13 L158 28 L312 12"
                    stroke="#E02722"
                    strokeWidth="5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </div>
            </div>

            {/* Action Buttons to anchor the lower center */}
            <div className="mt-8 flex flex-wrap items-center justify-center gap-3 md:mt-7">
              <Link
                href="/join"
                className="inline-flex items-center gap-2 rounded-full bg-[#E02722] px-7 py-3 font-display text-sm font-black uppercase tracking-[0.14em] text-[#F4F0E8] transition-colors hover:bg-[#F4F0E8] hover:text-[#0C1013]"
              >
                <span>{pick("Rejoindre le club", "Join the club")}</span>
                <span aria-hidden="true">→</span>
              </Link>
              <Link
                href="/this-week"
                className="inline-flex items-center rounded-full border-2 border-[#F4F0E8]/70 bg-[#0C1013]/60 px-7 py-3 font-display text-sm font-black uppercase tracking-[0.14em] text-[#F4F0E8] transition-colors hover:border-[#E02722] hover:bg-[#E02722]"
              >
                {pick("Voir la semaine", "See this week")}
              </Link>
            </div>
          </div>

          {/* Bottom 8-Sports Strip — Gives the poster real structure & energy */}
          <div className="relative z-20 flex flex-wrap items-center justify-center gap-x-6 gap-y-2 border-t border-[#F4F0E8]/15 bg-[#0C1013]/85 px-5 py-3.5 text-[11px] font-bold uppercase tracking-[0.18em] text-[#F4F0E8]/75 md:justify-between md:px-9 md:text-xs">
            <div className="flex flex-wrap items-center justify-center gap-x-5 gap-y-1.5 md:justify-start">
              {SPORTS_META.map((sp) => (
                <Link
                  key={sp.key}
                  href={`/play/${sp.key}`}
                  className="transition-colors hover:text-[#E02722]"
                >
                  {pick(sp.name_fr, sp.name_en)}
                </Link>
              ))}
            </div>
            <Link
              href="/quiz"
              className="hidden whitespace-nowrap font-display text-xs font-black tracking-[0.16em] text-[#E02722] hover:text-[#F4F0E8] md:inline-block"
            >
              {pick("Quel sport te va ? →", "Find your sport →")}
            </Link>
          </div>
        </div>
      </section>

      {/* ================================================================= */}
      {/* 2. WHEN TO PLAY? — Paper Poster Strip (hidden if empty)           */}
      {/* ================================================================= */}
      {weeklySummary.length > 0 && (
        <section
          aria-labelledby="heading-when-to-play"
          className="overflow-hidden rounded-[12px] border border-black/30 bg-[#F4F0E8] px-5 py-8 text-[#0C1013] shadow-[0_20px_50px_rgba(0,0,0,0.3)] md:px-10 md:py-10"
        >
          <div className="w-full">
            <div className="mb-5 flex flex-wrap items-end justify-between gap-4">
              <div>
                <span className="font-display text-xs font-extrabold tracking-[0.22em] uppercase text-[#E02722]">
                  {t.whenToPlay.eyebrow}
                </span>
                <h2
                  id="heading-when-to-play"
                  className="font-anton text-4xl uppercase leading-[0.9] text-[#0C1013] sm:text-5xl"
                >
                  {t.whenToPlay.title}
                </h2>
              </div>
              <Link
                href="/this-week"
                className="rounded-full border-2 border-[#0C1013] px-5 py-2 font-display text-xs font-black uppercase tracking-[0.14em] text-[#0C1013] transition-colors hover:bg-[#E02722] hover:border-[#E02722] hover:text-[#F4F0E8]"
              >
                {t.whenToPlay.seeFull} →
              </Link>
            </div>

            <div className="divide-y divide-[#0C1013]/15 border-y-2 border-[#0C1013]">
              {weeklySummary.map((slot) => (
                <div
                  key={slot.id}
                  className="flex flex-wrap items-center justify-between gap-3 py-3.5 text-sm"
                >
                  <div className="flex flex-wrap items-center gap-3">
                    <span className="inline-flex items-center gap-1.5 font-anton text-lg uppercase tracking-wide text-[#0C1013]">
                      <SportMark sport={slot.sport} className="h-4 w-4 text-[#E02722]" />
                      {getSportLabel(slot.sport, locale)}
                    </span>
                    <span className="rounded bg-[#0C1013] px-2 py-0.5 font-display text-xs font-bold uppercase tracking-wider text-[#F4F0E8]">
                      {pick(DAYS_FR[slot.day_of_week], DAYS_EN[slot.day_of_week])} ·{" "}
                      {slot.time_start}–{slot.time_end}
                    </span>
                    <span className="font-medium text-[#0C1013]/80">
                      {pick(slot.location_fr, slot.location_en)}
                    </span>
                  </div>
                  <AddToCalendarButton
                    compact
                    event={{
                      uid: `slot-${slot.id}`,
                      title: `${getSportLabel(slot.sport, locale)} — ${pick(slot.title_fr, slot.title_en)}`,
                      location: pick(slot.location_fr, slot.location_en),
                      description: pick(slot.title_fr, slot.title_en),
                      url: "/this-week",
                      dayOfWeek: slot.day_of_week,
                      timeStart: slot.time_start,
                      timeEnd: slot.time_end,
                    }}
                  />
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* ================================================================= */}
      {/* 3. CURRENT EVENTS — Dark Poster Schedule Panel                    */}
      {/* ================================================================= */}
      {activeEvents.length > 0 && (
        <div
          id="hero-court-zone"
          className="relative overflow-hidden rounded-[12px] border border-black/30 bg-[#0C1013] shadow-[0_24px_60px_rgba(0,0,0,0.4)]"
        >
          <CourtLinesCanvas />

          <section aria-labelledby="heading-events" className="relative z-10 px-5 py-14 md:px-10 md:py-20">
            <div className="w-full">
              <div className="flex flex-wrap items-end justify-between gap-6 border-b border-[#F4F0E8]/15 pb-6">
                <div className="relative">
                  <span className="inline-flex items-center gap-2 font-display text-xs font-extrabold tracking-[0.22em] uppercase text-[#E02722]">
                    <span className="h-2 w-2 rounded-full bg-[#E02722]" />
                    {t.events.eyebrow}
                  </span>
                  <h2
                    id="heading-events"
                    className="mt-1 font-anton text-5xl uppercase leading-[0.88] tracking-tight text-[#E02722] sm:text-7xl"
                  >
                    {t.events.title}
                  </h2>
                  <p
                    aria-hidden="true"
                    className="font-marker -mt-2 -rotate-3 text-lg text-[#F4F0E8] sm:text-2xl"
                    style={{ textShadow: "0 4px 12px rgba(0,0,0,0.85)" }}
                  >
                    {pick("Ne rate rien !", "Don't miss a run!")}
                  </p>
                </div>

                <div className="flex flex-wrap gap-2.5">
                  <Link
                    href="/articles"
                    className="rounded-full bg-[#E02722] px-5 py-2.5 font-display text-xs font-black uppercase tracking-[0.14em] text-[#F4F0E8] transition-colors hover:bg-[#F4F0E8] hover:text-[#0C1013]"
                  >
                    {pick("Tous les articles", "All articles")} →
                  </Link>
                  <Link
                    href="/this-week"
                    className="rounded-full border-2 border-[#F4F0E8]/40 px-5 py-2.5 font-display text-xs font-black uppercase tracking-[0.14em] text-[#F4F0E8] transition-colors hover:border-[#E02722] hover:bg-[#E02722]"
                  >
                    {t.events.seeWeek} →
                  </Link>
                </div>
              </div>

              {/* Visible Next Event Live Countdown */}
              {nextCountdownEvent && (
                <div className="my-8 grid overflow-hidden rounded-[12px] border border-[#E02722]/60 bg-[#14181D] shadow-[0_18px_40px_rgba(0,0,0,0.4)] lg:h-[300px] lg:grid-cols-12">
                  <div className="flex flex-col justify-center gap-5 p-6 sm:p-8 lg:col-span-6">
                    <div className="space-y-2.5">
                      <span className="inline-flex items-center gap-2 rounded-full bg-[#E02722] px-3 py-1 font-display text-xs font-black uppercase tracking-[0.18em] text-[#F4F0E8]">
                        {countdown.isZero
                          ? pick("EN COURS MAINTENANT", "HAPPENING NOW")
                          : pick("PROCHAIN ÉVÉNEMENT", "NEXT EVENT COUNTDOWN")}
                      </span>
                      <Link
                        href={`/articles/${nextCountdownEvent.id}`}
                        className="block font-anton text-3xl uppercase leading-[0.95] text-[#F4F0E8] transition-colors hover:text-[#E02722] sm:text-4xl lg:text-5xl"
                      >
                        {pick(nextCountdownEvent.title_fr, nextCountdownEvent.title_en)}
                      </Link>
                      <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs font-semibold text-[#F4F0E8]/75 sm:text-sm">
                        {nextCountdownEvent.starts_at && mounted && (
                          <span>{formatEventDate(nextCountdownEvent.starts_at, locale)}</span>
                        )}
                        <span>
                          {pick(nextCountdownEvent.location_fr, nextCountdownEvent.location_en)}
                        </span>
                      </div>
                    </div>

                    <div className="flex flex-col gap-3">
                      {!countdown.isZero ? (
                        <div className="grid w-full max-w-md grid-cols-4 gap-2.5">
                          {[
                            { val: countdown.days, lbl: t.motw.days },
                            { val: countdown.hours, lbl: t.motw.hours },
                            { val: countdown.mins, lbl: t.motw.mins },
                            { val: countdown.secs, lbl: t.motw.secs },
                          ].map((unit) => (
                            <div
                              key={unit.lbl}
                              className="rounded-lg border border-[#F4F0E8]/20 bg-[#0C1013] px-2 py-2.5 text-center"
                            >
                              <div className="font-anton text-3xl leading-none text-[#E02722] sm:text-4xl">
                                {countdown.ready ? String(unit.val).padStart(2, "0") : "--"}
                              </div>
                              <div className="mt-1 font-display text-[11px] font-bold uppercase tracking-widest text-[#F4F0E8]/75">
                                {unit.lbl}
                              </div>
                            </div>
                          ))}
                        </div>
                      ) : (
                        <div className="inline-block w-fit rounded-lg bg-[#E02722] px-6 py-3 font-anton text-3xl uppercase text-[#F4F0E8]">
                          {t.motw.liveNow}
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Full-bleed color side photo locked to card height */}
                  <Link
                    href={`/articles/${nextCountdownEvent.id}`}
                    className="group relative block h-[220px] w-full overflow-hidden lg:col-span-6 lg:h-full"
                  >
                    <img
                      src={
                        nextCountdownEvent.image_url || "/images/ensias-football-court.jpg"
                      }
                      alt={pick(nextCountdownEvent.title_fr, nextCountdownEvent.title_en)}
                      className="absolute inset-0 h-full w-full object-cover object-center transition-transform duration-500 group-hover:scale-[1.03]"
                    />
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#14181D] via-[#14181D]/15 to-transparent max-lg:bg-gradient-to-b"
                    />
                  </Link>
                </div>
              )}

              <div className="divide-y divide-[#F4F0E8]/15">
                {activeEvents.map((ev) => {
                  const badge = computeEventBadge(ev);
                  const badgeLabel =
                    badge === "live"
                      ? t.events.live
                      : badge === "today"
                        ? t.events.today
                        : t.events.soon;

                  return (
                    <div
                      key={ev.id}
                      className="group grid items-center gap-4 py-6 transition-colors hover:bg-[#F4F0E8]/[0.04] sm:grid-cols-12 sm:px-3"
                    >
                      <div className="flex items-center gap-3 sm:col-span-3">
                        <span
                          className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1 font-display text-xs font-black tracking-widest uppercase ${
                            badge === "live"
                              ? "bg-[#E02722] text-[#F4F0E8]"
                              : badge === "today"
                                ? "bg-[#F4F0E8] text-[#0C1013]"
                                : "border border-[#F4F0E8]/25 text-[#F4F0E8]/75"
                          }`}
                        >
                          {badgeLabel}
                        </span>
                        <span className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#F4F0E8]/65">
                          <SportMark sport={ev.sport} className="h-4 w-4 text-[#E02722]" />
                          {getSportLabel(ev.sport, locale)}
                        </span>
                      </div>

                      <Link href={`/articles/${ev.id}`} className="sm:col-span-5">
                        <h3 className="font-anton text-2xl uppercase leading-tight tracking-wide text-[#F4F0E8] transition-colors group-hover:text-[#E02722] sm:text-3xl">
                          {pick(ev.title_fr, ev.title_en)}
                        </h3>
                        <p className="mt-1 text-sm text-[#F4F0E8]/65">
                          {pick(ev.description_fr, ev.description_en)}
                        </p>
                      </Link>

                      <div className="flex flex-col gap-2 text-xs text-[#F4F0E8]/65 sm:col-span-4 sm:items-end sm:pr-8">
                        {ev.starts_at && mounted && (
                          <span className="font-display text-sm font-bold uppercase tracking-wider text-[#F4F0E8]">
                            {formatEventDate(ev.starts_at, locale)}
                          </span>
                        )}
                        <span className="flex items-center gap-1.5">
                          <TriangleBullet className="h-2 w-2 text-[#E02722]" />
                          {pick(ev.location_fr, ev.location_en)}
                        </span>
                        <div className="flex flex-wrap items-center gap-2 sm:justify-end">
                          <AddToCalendarButton
                            compact
                            event={{
                              uid: `event-${ev.id}`,
                              title: pick(ev.title_fr, ev.title_en),
                              description: pick(ev.description_fr, ev.description_en),
                              location: pick(ev.location_fr, ev.location_en),
                              startIso: ev.starts_at,
                              endIso: ev.ends_at,
                              url: `/articles/${ev.id}`,
                            }}
                          />
                          <Link
                            href={`/articles/${ev.id}`}
                            className="font-display text-xs font-black uppercase tracking-wider text-[#E02722] hover:underline"
                          >
                            {pick("Article →", "Article →")}
                          </Link>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </section>
        </div>
      )}

      {/* ================================================================= */}
      {/* 4. PICK YOUR SPORT — Paper Poster Interactive Lineup              */}
      {/* ================================================================= */}
      <section
        aria-labelledby="heading-sports"
        className="overflow-hidden rounded-[12px] border border-black/30 bg-[#F4F0E8] px-5 py-14 text-[#0C1013] shadow-[0_24px_60px_rgba(0,0,0,0.3)] md:px-10 md:py-20"
      >
        <div className="grid w-full gap-10 lg:grid-cols-12 lg:items-start">
          <div className="space-y-6 lg:sticky lg:top-24 lg:col-span-5">
            <div>
              <span className="font-display text-xs font-extrabold tracking-[0.22em] uppercase text-[#E02722]">
                {t.sports.eyebrow}
              </span>
              <h2
                id="heading-sports"
                className="mt-1 font-anton text-5xl uppercase leading-[0.88] text-[#0C1013] sm:text-7xl"
              >
                {t.sports.title}
              </h2>
              <p className="mt-3 text-sm font-medium text-[#0C1013]/75">{t.sports.subtitle}</p>
            </div>

            <div className="rounded-[12px] border-2 border-[#0C1013] bg-[#0C1013] p-6 text-[#F4F0E8] shadow-[6px_6px_0_#E02722]">
              <div className="flex items-center justify-between">
                <span
                  className="rounded-full px-3 py-1 font-display text-xs font-black uppercase tracking-wider text-white"
                  style={{ backgroundColor: activeSportMeta.tag_color }}
                >
                  {pick(activeSportMeta.spot_fr, activeSportMeta.spot_en)}
                </span>
                <SportMark sport={activeSportMeta.key} className="h-7 w-7 text-[#E02722]" />
              </div>
              <h3 className="mt-4 font-anton text-4xl uppercase leading-none text-[#F4F0E8] sm:text-5xl">
                {pick(activeSportMeta.name_fr, activeSportMeta.name_en)}
              </h3>
              <p className="mt-2.5 text-sm text-[#F4F0E8]/80">
                {pick(activeSportMeta.vibe_fr, activeSportMeta.vibe_en)}
              </p>
              <div className="mt-5 flex flex-wrap gap-3">
                <Link
                  href={`/join?sport=${activeSportMeta.key}`}
                  className="rounded-full bg-[#E02722] px-5 py-2.5 font-display text-xs font-black uppercase tracking-[0.14em] text-[#F4F0E8] transition-colors hover:bg-[#F4F0E8] hover:text-[#0C1013]"
                >
                  {pick("Rejoindre", "Join")} →
                </Link>
                <Link
                  href={`/play/${activeSportMeta.key}`}
                  className="rounded-full border border-[#F4F0E8]/40 px-5 py-2.5 font-display text-xs font-black uppercase tracking-[0.14em] text-[#F4F0E8] transition-colors hover:border-[#E02722]"
                >
                  {pick("Règles & détails", "Rules & details")}
                </Link>
              </div>
            </div>
          </div>

          <div className="divide-y-2 divide-[#0C1013]/15 border-y-2 border-[#0C1013] lg:col-span-7">
            {SPORTS_META.map((sp, index) => {
              const isActive = sp.key === activeSport;
              return (
                <Link
                  key={sp.key}
                  href={`/play/${sp.key}`}
                  onMouseEnter={() => setActiveSport(sp.key)}
                  onFocus={() => setActiveSport(sp.key)}
                  className={`flex items-center justify-between gap-4 px-3 py-4 transition-colors sm:px-5 sm:py-5 ${
                    isActive
                      ? "bg-[#E02722] text-[#F4F0E8]"
                      : "text-[#0C1013] hover:bg-[#0C1013]/5"
                  }`}
                >
                  <div className="flex items-baseline gap-4">
                    <span
                      className={`font-display text-base font-black ${
                        isActive ? "text-[#F4F0E8]" : "text-[#E02722]"
                      }`}
                    >
                      0{index + 1}
                    </span>
                    <span className="font-anton text-3xl uppercase leading-none sm:text-5xl">
                      {pick(sp.name_fr, sp.name_en)}
                    </span>
                  </div>
                  <SportMark
                    sport={sp.key}
                    className={`h-6 w-6 ${isActive ? "text-[#F4F0E8]" : "text-[#0C1013]/60"}`}
                  />
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      {/* ================================================================= */}
      {/* 5. CAMPUS ENERGY — Dark Poster 5-Photo Collage                    */}
      {/* ================================================================= */}
      <section
        aria-labelledby="heading-collage"
        className="overflow-hidden rounded-[12px] border border-black/30 bg-[#0C1013] px-5 py-14 shadow-[0_24px_60px_rgba(0,0,0,0.4)] md:px-10 md:py-20"
      >
        <div className="w-full">
          <div className="flex flex-wrap items-end justify-between gap-6">
            <div className="relative">
              <span className="font-display text-xs font-extrabold tracking-[0.22em] uppercase text-[#E02722]">
                {t.collage.eyebrow}
              </span>
              <h2
                id="heading-collage"
                className="mt-1 font-anton text-5xl uppercase leading-[0.88] text-[#E02722] sm:text-7xl"
              >
                {t.collage.title}
              </h2>
              <p
                className="font-marker -mt-1 -rotate-2 text-lg text-[#F4F0E8] sm:text-2xl"
                style={{ textShadow: "0 4px 12px rgba(0,0,0,0.85)" }}
              >
                {pick("Sur le terrain, chaque jour.", "Real campus moments.")}
              </p>
              <svg
                viewBox="0 0 220 22"
                fill="none"
                aria-hidden="true"
                className="mt-1 h-4 w-44"
              >
                <path
                  d="M4 14 L88 6 L82 18 L118 8 L112 18 L216 8"
                  stroke="#E02722"
                  strokeWidth="4"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </div>
            <Link
              href="/gallery"
              className="rounded-full border-2 border-[#F4F0E8] px-6 py-2.5 font-display text-xs font-black uppercase tracking-[0.14em] text-[#F4F0E8] transition-colors hover:border-[#E02722] hover:bg-[#E02722]"
            >
              {t.collage.cta} →
            </Link>
          </div>

          {/* Moving Slideshow */}
          <div
            className="mt-10 space-y-5"
            onMouseEnter={() => setSlidePaused(true)}
            onMouseLeave={() => setSlidePaused(false)}
          >
            <div className="relative h-[320px] w-full overflow-hidden rounded-[12px] border-2 border-[#E02722]/60 bg-[#15181C] sm:h-[460px] lg:h-[540px]">
              {gallerySlides.map((slide, i) => (
                <div
                  key={slide.src}
                  aria-hidden={i !== slideIdx}
                  className={`absolute inset-0 transition-opacity duration-700 ease-in-out ${
                    i === slideIdx ? "opacity-100 z-10" : "opacity-0 z-0 pointer-events-none"
                  }`}
                >
                  <Image
                    src={slide.src}
                    alt={slide.alt}
                    fill
                    sizes="100vw"
                    className="object-cover object-center"
                  />
                  <div
                    aria-hidden="true"
                    className="absolute inset-0 bg-gradient-to-t from-[#0C1013]/85 via-transparent to-transparent"
                  />
                  <div className="absolute bottom-5 left-5 right-5 flex flex-wrap items-end justify-between gap-3 sm:bottom-7 sm:left-7 sm:right-7">
                    <div>
                      <span className="font-display text-xs font-black tracking-[0.2em] uppercase text-[#E02722]">
                        0{i + 1} / 0{gallerySlides.length}
                      </span>
                      <p className="mt-0.5 font-anton text-2xl uppercase leading-none text-[#F4F0E8] sm:text-4xl">
                        {slide.caption}
                      </p>
                    </div>
                  </div>
                </div>
              ))}

              {/* Prev / Next Controls */}
              <button
                type="button"
                aria-label={pick("Photo précédente", "Previous photo")}
                onClick={() =>
                  setSlideIdx((prev) => (prev - 1 + gallerySlides.length) % gallerySlides.length)
                }
                className="absolute top-1/2 left-3 z-20 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full border border-[#F4F0E8]/30 bg-[#0C1013]/75 text-lg font-bold text-[#F4F0E8] transition-colors hover:border-[#E02722] hover:bg-[#E02722] sm:left-5 sm:h-12 sm:w-12"
              >
                ←
              </button>
              <button
                type="button"
                aria-label={pick("Photo suivante", "Next photo")}
                onClick={() => setSlideIdx((prev) => (prev + 1) % gallerySlides.length)}
                className="absolute top-1/2 right-3 z-20 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full border border-[#F4F0E8]/30 bg-[#0C1013]/75 text-lg font-bold text-[#F4F0E8] transition-colors hover:border-[#E02722] hover:bg-[#E02722] sm:right-5 sm:h-12 sm:w-12"
              >
                →
              </button>
            </div>

            {/* Thumbnail / Dot Strip */}
            <div className="flex flex-wrap items-center justify-center gap-3">
              {gallerySlides.map((slide, i) => (
                <button
                  key={slide.src}
                  type="button"
                  onClick={() => setSlideIdx(i)}
                  aria-label={`${pick("Voir photo", "View photo")} ${i + 1}`}
                  className={`relative h-14 w-24 overflow-hidden rounded-[6px] border-2 transition-all sm:h-16 sm:w-28 ${
                    i === slideIdx
                      ? "border-[#E02722] scale-105 opacity-100"
                      : "border-[#F4F0E8]/20 opacity-50 hover:opacity-85"
                  }`}
                >
                  <Image
                    src={slide.src}
                    alt=""
                    fill
                    sizes="120px"
                    className="object-cover"
                  />
                </button>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ================================================================= */}
      {/* 6. JOIN IN 3 STEPS — Paper Poster Closing Call-to-Action          */}
      {/* ================================================================= */}
      <section
        aria-labelledby="heading-join"
        className="overflow-hidden rounded-[12px] border border-black/30 bg-[#F4F0E8] px-5 py-14 text-[#0C1013] shadow-[0_24px_60px_rgba(0,0,0,0.3)] md:px-10 md:py-20"
      >
        <div className="w-full">
          <div className="flex flex-wrap items-end justify-between gap-6">
            <div>
              <span className="font-display text-xs font-extrabold tracking-[0.22em] uppercase text-[#E02722]">
                {t.joinSteps.eyebrow}
              </span>
              <h2
                id="heading-join"
                className="mt-1 font-anton text-5xl uppercase leading-[0.88] text-[#0C1013] sm:text-7xl"
              >
                {t.joinSteps.title}
              </h2>
            </div>
            <div className="flex flex-wrap gap-3">
              <Link
                href="/quiz"
                className="rounded-full border-2 border-[#0C1013] px-6 py-3 font-display text-sm font-black uppercase tracking-[0.12em] text-[#0C1013] transition-colors hover:bg-[#0C1013] hover:text-[#F4F0E8]"
              >
                {t.joinSteps.quizCta}
              </Link>
              <Link
                href="/join"
                className="rounded-full bg-[#E02722] px-7 py-3 font-display text-sm font-black uppercase tracking-[0.12em] text-[#F4F0E8] transition-colors hover:bg-[#0C1013]"
              >
                {t.joinSteps.cta} →
              </Link>
            </div>
          </div>

          <div className="mt-10 grid gap-6 md:grid-cols-3">
            {t.joinSteps.steps.map((step) => (
              <div
                key={step.num}
                className="rounded-[12px] border-2 border-[#0C1013] bg-[#F4F0E8] p-6 shadow-[5px_5px_0_#E02722]"
              >
                <div className="font-anton text-5xl leading-none text-[#E02722]">
                  {step.num}
                </div>
                <h3 className="mt-3 font-anton text-2xl uppercase text-[#0C1013] sm:text-3xl">
                  {step.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-[#0C1013]/80">{step.desc}</p>
              </div>
            ))}
          </div>

          <div className="mt-10 flex flex-wrap items-center justify-between gap-4 border-t-2 border-[#0C1013]/15 pt-6 text-sm font-semibold">
            <span className="font-display text-xs font-extrabold tracking-[0.2em] uppercase text-[#0C1013]/70">
              {t.joinSteps.exploreLinks.label}
            </span>
            <div className="flex flex-wrap gap-3">
              <Link
                href="/teams"
                className="inline-flex items-center gap-1.5 rounded-full border-2 border-[#0C1013] px-4 py-2 font-display text-xs font-black uppercase tracking-wider text-[#0C1013] transition-colors hover:border-[#E02722] hover:bg-[#E02722] hover:text-[#F4F0E8]"
              >
                <span>{t.joinSteps.exploreLinks.teams}</span>
                <span aria-hidden="true">→</span>
              </Link>
              <Link
                href="/board"
                className="inline-flex items-center gap-1.5 rounded-full border-2 border-[#0C1013] px-4 py-2 font-display text-xs font-black uppercase tracking-wider text-[#0C1013] transition-colors hover:border-[#E02722] hover:bg-[#E02722] hover:text-[#F4F0E8]"
              >
                <span>{t.joinSteps.exploreLinks.board}</span>
                <span aria-hidden="true">→</span>
              </Link>
              <Link
                href="/sponsors"
                className="inline-flex items-center gap-1.5 rounded-full border-2 border-[#0C1013] px-4 py-2 font-display text-xs font-black uppercase tracking-wider text-[#0C1013] transition-colors hover:border-[#E02722] hover:bg-[#E02722] hover:text-[#F4F0E8]"
              >
                <span>{t.joinSteps.exploreLinks.sponsors}</span>
                <span aria-hidden="true">→</span>
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
