"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import type {
  BoardMember,
  ClubEvent,
  ClubStat,
  GalleryAlbum,
  MatchOfWeek,
  SchoolTeam,
  SponsorItem,
  SportKey,
  WeeklySlot,
} from "@/lib/types";
import { SPORTS_META } from "@/data/seed";
import { useLanguage } from "@/lib/i18n/context";
import { getSportLabel } from "@/lib/i18n/dictionary";
import { computeEventBadge, isItemVisible, isPlaceholderItem } from "@/lib/data/repository";
import { readDemoStore } from "@/lib/data/demo-store";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { CourtLinesCanvas } from "./CourtLinesCanvas";
import { CollectiblePlayerCard } from "@/components/board/CollectiblePlayerCard";
import { SportMark, TriangleBullet } from "@/components/ui/Marks";

interface HomeClientProps {
  initialData: {
    events: ClubEvent[];
    weeklySlots: WeeklySlot[];
    matchOfWeek: MatchOfWeek | null;
    boardMembers: BoardMember[];
    sponsors: SponsorItem[];
    albums: GalleryAlbum[];
    teams: SchoolTeam[];
    stats: ClubStat[];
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

  useEffect(() => {
    setMounted(true);
    if (isSupabaseConfigured()) return;
    const demo = readDemoStore();
    setData({
      events: demo.club_events.filter((e) => isItemVisible(e, { isEvent: true })),
      weeklySlots: demo.weekly_slots.filter((s) => isItemVisible(s)),
      matchOfWeek: demo.match_of_week.find((m) => isItemVisible(m)) ?? null,
      boardMembers: demo.board_members
        .filter((b) => isItemVisible(b))
        .sort((a, b) => a.sort_order - b.sort_order),
      sponsors: demo.sponsors.filter((s) => isItemVisible(s)),
      albums: demo.gallery_albums.filter((a) => isItemVisible(a)),
      teams: demo.school_teams.filter((tm) => isItemVisible(tm)),
      stats: demo.club_stats
        .filter((st) => !isPlaceholderItem(st))
        .sort((a, b) => a.sort_order - b.sort_order),
    });
  }, [initialData]);

  const motw = data.matchOfWeek && isItemVisible(data.matchOfWeek) ? data.matchOfWeek : null;
  const countdown = useCountdown(motw?.kickoff_at ?? null);

  const activeEvents = useMemo(
    () => data.events.filter((ev) => isItemVisible(ev, { isEvent: true })).slice(0, 6),
    [data.events]
  );

  const visibleBoards = useMemo(
    () => data.boardMembers.filter((b) => isItemVisible(b)),
    [data.boardMembers]
  );
  const visibleSponsors = useMemo(
    () => data.sponsors.filter((s) => isItemVisible(s)),
    [data.sponsors]
  );
  const realStats = useMemo(
    () => data.stats.filter((st) => st.is_real && !isPlaceholderItem(st)),
    [data.stats]
  );
  const pendingStats = useMemo(
    () => data.stats.filter((st) => !st.is_real && !isPlaceholderItem(st)),
    [data.stats]
  );

  const boysTeams = data.teams.filter((tm) => isItemVisible(tm) && tm.gender === "boys");
  const girlsTeams = data.teams.filter((tm) => isItemVisible(tm) && tm.gender === "girls");
  const activeSportMeta =
    SPORTS_META.find((s) => s.key === activeSport) ?? SPORTS_META[0];

  const formatShortDate = (iso: string | null) => {
    if (!iso) return "";
    if (!mounted) return iso.slice(0, 10);
    try {
      return new Intl.DateTimeFormat(locale === "fr" ? "fr-FR" : "en-US", {
        weekday: "short",
        day: "numeric",
        month: "short",
        hour: "2-digit",
        minute: "2-digit",
      }).format(new Date(iso));
    } catch {
      return iso.slice(0, 10);
    }
  };

  return (
    <div className="relative overflow-hidden bg-[#0B0B0C] text-[#F3EFE6]">
      {/* ================================================================= */}
      {/* 1. FULL-BLEED HERO — Exact match to Main.dc.html + Real Photo     */}
      {/* ================================================================= */}
      <section className="relative flex min-h-[700px] w-full flex-col justify-end overflow-hidden bg-[#0B0B0C] pt-28 sm:min-h-[820px]">
        <img
          src="/images/ensias-courts.jpg"
          alt={pick(
            "Terrains extérieurs de l'ENSIAS à Rabat",
            "ENSIAS outdoor sports courts in Rabat"
          )}
          className="absolute inset-0 h-full w-full object-cover object-[50%_40%]"
        />

        {/* Dual cinematic gradient overlay matching Main.dc.html */}
        <div
          aria-hidden="true"
          className="absolute inset-0"
          style={{
            background:
              "linear-gradient(180deg, rgba(11,11,12,0.62) 0%, rgba(11,11,12,0.12) 30%, rgba(11,11,12,0.38) 55%, rgba(11,11,12,0.95) 100%), linear-gradient(90deg, rgba(11,11,12,0.58) 0%, rgba(11,11,12,0) 60%)",
          }}
        />

        <div className="relative z-10 mx-auto w-full max-w-[1440px] px-5 pb-10 sm:px-10 lg:px-14">
          <div className="mb-4 flex items-center gap-3">
            <img
              src="/esc-logo.svg"
              alt="ESC Eagle Emblem"
              className="h-7 w-auto object-contain"
            />
            <p className="text-xs font-semibold tracking-[0.18em] uppercase text-[#F3EFE6] sm:text-sm">
              {pick(
                "ENSIAS Sports Club · Rabat · Depuis 2020",
                "ENSIAS Sports Club · Rabat · Since 2020"
              )}
            </p>
          </div>

          <h1 className="max-w-[900px] font-display text-[4.4rem] font-extrabold uppercase leading-[0.9] tracking-[-0.01em] text-[#F3EFE6] sm:text-[6.8rem] lg:text-[9.375rem]">
            {pick("On se retrouve dehors.", "Meet us outside.")}
          </h1>

          <p className="mt-5 mb-7 max-w-[540px] text-base leading-relaxed text-[#E6E1D6] sm:text-xl">
            {pick(
              "Aucun prérequis, juste l'envie de jouer.",
              "No prerequisites, just the desire to play."
            )}
          </p>

          <div className="flex flex-wrap items-center gap-3.5">
            <Link
              href="/join"
              className="inline-flex items-center rounded-full bg-[#AF0305] px-7 py-3.5 text-base font-semibold text-white transition-colors hover:bg-[#D61F22] sm:px-8 sm:py-4 sm:text-[17px]"
            >
              {pick("Rejoindre le club", "Join the club")}
            </Link>
            <Link
              href="/this-week"
              className="inline-flex items-center rounded-full border-2 border-[#F3EFE6] px-7 py-3.5 text-base font-semibold text-[#F3EFE6] transition-colors hover:bg-[#F3EFE6] hover:text-[#0B0B0C] sm:px-8 sm:py-4 sm:text-[17px]"
            >
              {pick("Voir la semaine", "See this week")}
            </Link>
          </div>

          {/* 8-Activity Bottom Bar matching Main.dc.html */}
          <div className="mt-9 flex flex-wrap gap-x-7 gap-y-2 border-t border-[#F3EFE6]/35 pt-4 text-xs font-medium tracking-[0.08em] uppercase text-[#E6E1D6] sm:text-sm">
            {SPORTS_META.map((sp) => (
              <Link
                key={sp.key}
                href={`/play/${sp.key}`}
                className="transition-colors hover:text-[#AF0305]"
              >
                {pick(sp.name_fr, sp.name_en)}
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* ================================================================= */}
      {/* 2. CURRENT EVENTS — Clean Editorial Schedule Feed                 */}
      {/* ================================================================= */}
      {activeEvents.length > 0 && (
      <div id="hero-court-zone" className="relative overflow-hidden">
        <CourtLinesCanvas />

        <section
          aria-labelledby="heading-events"
          className="relative z-10 border-t border-[#262523] bg-[#0B0B0C]/90 py-16 sm:py-20"
        >
          <div className="mx-auto max-w-[1440px] px-5 sm:px-10 lg:px-14">
            <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[#262523] pb-5">
              <div>
                <span className="inline-flex items-center gap-2 text-xs font-bold tracking-[0.2em] uppercase text-[#AF0305]">
                  <span className="h-2 w-2 animate-pulse rounded-full bg-[#AF0305]" />
                  {t.events.eyebrow}
                </span>
                <h2
                  id="heading-events"
                  className="mt-1 font-display text-4xl font-extrabold uppercase tracking-tight text-[#F3EFE6] sm:text-5xl"
                >
                  {t.events.title}
                </h2>
              </div>

              <div className="flex flex-wrap gap-2.5">
                <Link
                  href="/articles"
                  className="rounded-full bg-[#AF0305] px-5 py-2 text-xs font-semibold uppercase tracking-wider text-white transition-colors hover:bg-[#D61F22]"
                >
                  {pick("Tous les articles", "All articles")} →
                </Link>
                <Link
                  href="/this-week"
                  className="rounded-full border border-[#F3EFE6]/35 px-5 py-2 text-xs font-semibold uppercase tracking-wider text-[#F3EFE6] transition-colors hover:border-[#AF0305] hover:bg-[#AF0305]"
                >
                  {t.events.seeWeek} →
                </Link>
              </div>
            </div>

            {activeEvents.length === 0 ? (
              <p className="py-8 text-sm text-[#A8A298]">{t.events.empty}</p>
            ) : (
              <div className="divide-y divide-[#262523]">
                {activeEvents.map((ev) => {
                  const badge = computeEventBadge(ev);
                  const badgeLabel =
                    badge === "live"
                      ? t.events.live
                      : badge === "today"
                        ? t.events.today
                        : t.events.soon;

                  return (
                    <Link
                      key={ev.id}
                      href={`/articles/${ev.id}`}
                      className="group grid items-center gap-4 py-5 transition-colors hover:bg-[#151517]/80 sm:grid-cols-12 sm:px-3"
                    >
                      <div className="flex items-center gap-3 sm:col-span-3">
                        <span
                          className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 font-display text-xs font-extrabold tracking-widest uppercase ${badge === "live"
                            ? "bg-[#AF0305] text-white"
                            : badge === "today"
                              ? "bg-[#F3EFE6] text-[#0B0B0C]"
                              : "border border-[#262523] text-[#A8A298]"
                            }`}
                        >
                          {badge === "live" && (
                            <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-white" />
                          )}
                          {badgeLabel}
                        </span>
                        <span className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#A8A298]">
                          <SportMark sport={ev.sport} className="h-4 w-4 text-[#AF0305]" />
                          {getSportLabel(ev.sport, locale)}
                        </span>
                      </div>

                      <div className="sm:col-span-5">
                        <h3 className="font-display text-2xl font-bold uppercase text-[#F3EFE6] transition-colors group-hover:text-[#AF0305]">
                          {pick(ev.title_fr, ev.title_en)}
                        </h3>
                        <p className="mt-1 text-xs text-[#A8A298]">
                          {pick(ev.description_fr, ev.description_en)}
                        </p>
                      </div>

                      <div className="flex flex-col text-xs text-[#A8A298] sm:col-span-4 sm:items-end">
                        {ev.starts_at && (
                          <span className="font-semibold text-[#F3EFE6]">
                            {formatShortDate(ev.starts_at)}
                          </span>
                        )}
                        <span className="mt-1 flex items-center gap-1.5">
                          <TriangleBullet className="h-2 w-2 text-[#AF0305]" />
                          {pick(ev.location_fr, ev.location_en)}
                        </span>
                        <span className="mt-1.5 font-semibold uppercase tracking-wider text-[#AF0305]">
                          {pick("Article & photos →", "Article & photos →")}
                        </span>
                      </div>
                    </Link>
                  );
                })}
              </div>
            )}
          </div>
        </section>
      </div>
      )}

      {/* ================================================================= */}
      {/* 3. MATCH OF THE WEEK                                              */}
      {/* ================================================================= */}
      {motw && (
      <section aria-labelledby="heading-motw" className="relative z-10 border-t border-[#262523] bg-[#141416] py-16 sm:py-24">
        <div className="mx-auto grid max-w-[1440px] items-center gap-10 px-5 sm:px-10 lg:grid-cols-12 lg:px-14">
          <div className="space-y-6 lg:col-span-7">
            <div className="flex flex-wrap items-center gap-3">
              <span className="rounded-full bg-[#AF0305] px-3.5 py-1 text-xs font-bold tracking-[0.18em] uppercase text-white">
                {t.motw.eyebrow}
              </span>
              <span className="rounded-full border border-[#262523] px-3 py-1 text-xs font-semibold uppercase tracking-wider text-[#A8A298]">
                {motw.is_recap ? t.motw.recapBadge : t.motw.previewBadge}
              </span>
            </div>

            <h2
              id="heading-motw"
              className="font-display text-4xl font-extrabold uppercase leading-[0.94] text-[#F3EFE6] sm:text-6xl"
            >
              {motw.home_team}{" "}
              <span className="text-[#AF0305]">VS</span>{" "}
              {motw.away_team}
            </h2>

            <p className="flex items-center gap-2 text-sm text-[#A8A298]">
              <SportMark sport={motw.sport} className="h-5 w-5 text-[#AF0305]" />
              <span>{getSportLabel(motw.sport, locale)}</span>
              <span>•</span>
              <span>{pick(motw.venue_fr, motw.venue_en)}</span>
            </p>

            {!motw.is_recap ? (
              <div className="space-y-2">
                <div className="text-xs font-bold tracking-[0.2em] uppercase text-[#AF0305]">
                  {t.motw.countdownLabel}
                </div>
                {countdown.isZero ? (
                  <div className="inline-block rounded-lg bg-[#AF0305] px-5 py-2 font-display text-3xl font-extrabold text-white">
                    {t.motw.liveNow}
                  </div>
                ) : (
                  <div className="grid max-w-md grid-cols-4 gap-3">
                    {[
                      { val: countdown.days, lbl: t.motw.days },
                      { val: countdown.hours, lbl: t.motw.hours },
                      { val: countdown.mins, lbl: t.motw.mins },
                      { val: countdown.secs, lbl: t.motw.secs },
                    ].map((unit) => (
                      <div
                        key={unit.lbl}
                        className="rounded-lg border border-[#262523] bg-[#0B0B0C] px-2 py-3 text-center"
                      >
                        <div className="font-display text-4xl font-extrabold text-[#F3EFE6]">
                          {countdown.ready ? String(unit.val).padStart(2, "0") : "--"}
                        </div>
                        <div className="text-xs font-bold tracking-widest text-[#AF0305]">
                          {unit.lbl}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            ) : (
              <div className="inline-block rounded-lg border border-[#AF0305] bg-[#0B0B0C] px-6 py-3 font-display text-4xl font-extrabold text-[#F3EFE6]">
                {motw.home_score} — {motw.away_score}
              </div>
            )}

            <p className="max-w-xl text-sm leading-relaxed text-[#E6E1D6]/85 sm:text-base">
              {motw.is_recap
                ? pick(motw.recap_fr, motw.recap_en)
                : pick(motw.preview_fr, motw.preview_en)}
            </p>
          </div>

          <div className="lg:col-span-5 space-y-4">
            <div className="relative overflow-hidden rounded-2xl border border-[#262523] bg-[#0B0B0C]">
              <img
                src={motw.image_url || "/images/ensias-courts.jpg"}
                alt={pick(motw.title_fr, motw.title_en)}
                loading="lazy"
                className="aspect-[4/3] w-full object-cover opacity-85"
              />
              <div
                aria-hidden="true"
                className="absolute inset-0 bg-gradient-to-t from-[#0B0B0C] via-transparent to-transparent"
              />
              {motw.player_of_match_name &&
                !motw.player_of_match_name.toUpperCase().includes("PLACEHOLDER") && (
                <div className="absolute bottom-4 left-4 right-4">
                  <span className="inline-block rounded-full bg-[#AF0305] px-3 py-0.5 text-[11px] font-bold tracking-widest uppercase text-white">
                    {t.motw.potm}
                  </span>
                  <div className="mt-1.5 font-display text-2xl font-extrabold uppercase text-[#F3EFE6]">
                    {motw.player_of_match_name}
                  </div>
                  <p className="text-xs text-[#E6E1D6]/80">
                    {pick(
                      motw.player_of_match_note_fr,
                      motw.player_of_match_note_en
                    )}
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>
      </section>
      )}

      {/* ================================================================= */}
      {/* 4. PICK YOUR SPORT — Interactive Lineup                           */}
      {/* ================================================================= */}
      <section aria-labelledby="heading-sports" className="border-t border-[#262523] bg-[#0B0B0C] py-16 sm:py-24">
        <div className="mx-auto grid max-w-[1440px] gap-10 px-5 sm:px-10 lg:grid-cols-12 lg:items-start lg:px-14">
          <div className="space-y-6 lg:sticky lg:top-24 lg:col-span-5">
            <div>
              <span className="text-xs font-bold tracking-[0.2em] uppercase text-[#AF0305]">
                {t.sports.eyebrow}
              </span>
              <h2
                id="heading-sports"
                className="mt-1 font-display text-4xl font-extrabold uppercase text-[#F3EFE6] sm:text-5xl"
              >
                {t.sports.title}
              </h2>
              <p className="mt-2 text-sm text-[#A8A298]">{t.sports.subtitle}</p>
            </div>

            <div className="rounded-2xl border border-[#262523] bg-[#141416] p-6">
              <div className="flex items-center justify-between">
                <span
                  className="rounded-full px-3 py-1 text-xs font-bold uppercase text-white"
                  style={{ backgroundColor: activeSportMeta.tag_color }}
                >
                  {pick(activeSportMeta.spot_fr, activeSportMeta.spot_en)}
                </span>
                <SportMark sport={activeSportMeta.key} className="h-7 w-7 text-[#AF0305]" />
              </div>
              <h3 className="mt-4 font-display text-4xl font-extrabold uppercase text-[#F3EFE6]">
                {pick(activeSportMeta.name_fr, activeSportMeta.name_en)}
              </h3>
              <p className="mt-2 text-sm text-[#E6E1D6]/80">
                {pick(activeSportMeta.vibe_fr, activeSportMeta.vibe_en)}
              </p>
              <div className="mt-5 flex flex-wrap gap-3">
                <Link
                  href={`/join?sport=${activeSportMeta.key}`}
                  className="rounded-full bg-[#AF0305] px-5 py-2.5 text-xs font-semibold uppercase tracking-wider text-white hover:bg-[#D61F22]"
                >
                  {pick("Rejoindre", "Join")}
                </Link>
                <Link
                  href={`/play/${activeSportMeta.key}`}
                  className="rounded-full border border-[#F3EFE6]/40 px-5 py-2.5 text-xs font-semibold uppercase tracking-wider text-[#F3EFE6] hover:border-[#F3EFE6]"
                >
                  {pick("Règles & détails", "Rules & details")}
                </Link>
              </div>
            </div>
          </div>

          <div className="divide-y divide-[#262523] border-y border-[#262523] lg:col-span-7">
            {SPORTS_META.map((sp, index) => {
              const isActive = sp.key === activeSport;
              return (
                <Link
                  key={sp.key}
                  href={`/play/${sp.key}`}
                  onMouseEnter={() => setActiveSport(sp.key)}
                  onFocus={() => setActiveSport(sp.key)}
                  className={`flex items-center justify-between gap-4 px-3 py-4 transition-colors sm:px-5 sm:py-5 ${isActive ? "bg-[#AF0305] text-white" : "text-[#F3EFE6] hover:bg-[#141416]"
                    }`}
                >
                  <div className="flex items-baseline gap-4">
                    <span
                      className={`font-display text-base font-bold ${isActive ? "text-white" : "text-[#AF0305]"
                        }`}
                    >
                      0{index + 1}
                    </span>
                    <span className="font-display text-3xl font-extrabold uppercase sm:text-4xl">
                      {pick(sp.name_fr, sp.name_en)}
                    </span>
                  </div>
                  <SportMark
                    sport={sp.key}
                    className={`h-6 w-6 ${isActive ? "text-white" : "text-[#A8A298]"}`}
                  />
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      {/* ================================================================= */}
      {/* 5. NUMBERS — Real Numbers                                         */}
      {/* ================================================================= */}
      {(realStats.length > 0 || pendingStats.length > 0) && (
      <section aria-labelledby="heading-numbers" className="bg-[#F3EFE6] py-16 text-[#0B0B0C] sm:py-20">
        <div className="mx-auto max-w-[1440px] px-5 sm:px-10 lg:px-14">
          <div className="pb-8">
            <span className="text-xs font-bold tracking-[0.2em] uppercase text-[#AF0305]">
              {t.numbers.eyebrow}
            </span>
            <h2
              id="heading-numbers"
              className="mt-1 font-display text-4xl font-extrabold uppercase sm:text-5xl"
            >
              {t.numbers.title}
            </h2>
          </div>

          {realStats.length > 0 && (
          <div className="grid divide-y divide-[#0B0B0C]/20 border-y border-[#0B0B0C] sm:grid-cols-2 sm:divide-y-0 sm:divide-x lg:grid-cols-4">
            {realStats.map((st) => (
                <div key={st.id} className="p-6">
                  <div className="font-display text-6xl font-extrabold leading-none text-[#0B0B0C]">
                    {st.value_display}
                  </div>
                  <p className="mt-2 text-sm font-semibold uppercase tracking-wider text-[#AF0305]">
                    {pick(st.label_fr, st.label_en)}
                  </p>
                </div>
              ))}
          </div>
          )}

          {pendingStats.length > 0 && (
            <div className="mt-5 flex flex-wrap gap-3 text-xs font-medium">
              {pendingStats.map((st) => (
                  <span
                    key={st.id}
                    className="rounded-full border border-dashed border-[#0B0B0C]/35 px-4 py-1.5 text-[#0B0B0C]/75"
                  >
                    <strong className="text-[#AF0305]">{st.value_display}</strong> —{" "}
                    {pick(st.label_fr, st.label_en)}
                  </span>
                ))}
            </div>
          )}
        </div>
      </section>
      )}

      {/* ================================================================= */}
      {/* 6. PHOTO MOMENT                                                   */}
      {/* ================================================================= */}
      <section aria-labelledby="heading-collage" className="bg-[#0B0B0C] py-16 sm:py-24">
        <div className="mx-auto max-w-[1440px] px-5 sm:px-10 lg:px-14">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <span className="text-xs font-bold tracking-[0.2em] uppercase text-[#AF0305]">
                {t.collage.eyebrow}
              </span>
              <h2
                id="heading-collage"
                className="mt-1 font-display text-4xl font-extrabold uppercase text-[#F3EFE6] sm:text-5xl"
              >
                {t.collage.title}
              </h2>
              <p className="mt-2 max-w-xl text-sm text-[#A8A298]">{t.collage.subtitle}</p>
            </div>
            <Link
              href="/gallery"
              className="rounded-full border border-[#F3EFE6] px-6 py-2.5 text-xs font-semibold uppercase tracking-wider text-[#F3EFE6] hover:bg-[#F3EFE6] hover:text-[#0B0B0C]"
            >
              {t.collage.cta} →
            </Link>
          </div>

          {/* Asymmetric 5-photo sports-poster collage with paper/red cutouts */}
          <div className="mt-12 grid gap-6 md:grid-cols-12 md:items-center">
            {/* Lead Hero Photo + Red Cutout */}
            <div className="relative md:col-span-6 lg:col-span-5">
              <div
                aria-hidden="true"
                className="absolute -inset-2 -rotate-2 bg-[#AF0305]"
              />
              <div className="relative overflow-hidden border-2 border-[#0B0B0C] bg-[#141416] -rotate-1">
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute -top-2 left-8 z-20 h-5 w-20 -rotate-3 bg-[#F3EFE6]/85 opacity-80"
                />
                <img
                  src={`/images/Pictures/${encodeURIComponent("926d3674-459d-40a8-9885-ca6af9c4cd0a (1).jpg")}`}
                  alt={pick("Match sur le terrain extérieur ENSIAS", "Match on the ENSIAS outdoor court")}
                  loading="lazy"
                  className="h-[320px] w-full object-cover sm:h-[400px]"
                />
                <div className="flex items-center justify-between border-t border-[#262523] bg-[#0B0B0C] px-4 py-2.5">
                  <span className="font-display text-xs font-black tracking-[0.2em] uppercase text-[#AF0305]">
                    ENSIAS COURTS • RABAT
                  </span>
                  <span className="text-[11px] font-semibold uppercase tracking-wider text-[#A8A298]">
                    {pick("Terrain toujours actif", "Always live")}
                  </span>
                </div>
              </div>
            </div>

            {/* Right 4-Photo Staggered 2x2 Grid */}
            <div className="grid grid-cols-2 gap-5 sm:gap-6 md:col-span-6 lg:col-span-7">
              <div className="relative mt-2 rotate-1">
                <div aria-hidden="true" className="absolute -inset-1.5 rotate-2 bg-[#F3EFE6]" />
                <div className="relative overflow-hidden border-2 border-[#0B0B0C] bg-[#141416]">
                  <img
                    src={`/images/Pictures/${encodeURIComponent("bb017708-cb0b-402e-8011-5a8391cac917.JPG")}`}
                    alt={pick("Esprit d'équipe ESC", "ESC squad spirit")}
                    loading="lazy"
                    className="h-44 w-full object-cover sm:h-52"
                  />
                </div>
              </div>

              <div className="relative -mt-1 -rotate-2">
                <div aria-hidden="true" className="absolute -inset-1.5 -rotate-2 bg-[#AF0305]" />
                <div className="relative overflow-hidden border-2 border-[#0B0B0C] bg-[#141416]">
                  <img
                    src={`/images/Pictures/${encodeURIComponent("37ea8a2d-6aab-4d85-8dab-7296c4091246.jpg")}`}
                    alt={pick("Rencontre campus ESC", "ESC campus fixture")}
                    loading="lazy"
                    className="h-44 w-full object-cover sm:h-52"
                  />
                </div>
              </div>

              <div className="relative -rotate-1">
                <div aria-hidden="true" className="absolute -inset-1.5 rotate-1 bg-[#262523]" />
                <div className="relative overflow-hidden border-2 border-[#F3EFE6]/30 bg-[#141416]">
                  <img
                    src={`/images/Pictures/${encodeURIComponent("4116c36a-3004-4df0-92e6-74d5ab15a427.jpg")}`}
                    alt={pick("Moments ESC", "ESC moments")}
                    loading="lazy"
                    className="h-44 w-full object-cover sm:h-52"
                  />
                </div>
              </div>

              <div className="relative mt-2 rotate-2">
                <div aria-hidden="true" className="absolute -inset-1.5 -rotate-2 bg-[#F3EFE6]/90" />
                <div className="relative overflow-hidden border-2 border-[#0B0B0C] bg-[#141416]">
                  <img
                    src={`/images/Pictures/${encodeURIComponent("6be06d6a-8069-46d9-8906-088fe14e87ef.jpg")}`}
                    alt={pick("Vie du club ENSIAS", "ENSIAS club life")}
                    loading="lazy"
                    className="h-44 w-full object-cover sm:h-52"
                  />
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ================================================================= */}
      {/* 7. SCHOOL TEAMS — Equal Billing Boys & Girls                      */}
      {/* ================================================================= */}
      {(boysTeams.length > 0 || girlsTeams.length > 0) && (
      <section aria-labelledby="heading-teams" className="border-t border-[#262523]">
        <div className="grid md:grid-cols-2">
          <div className="bg-[#141416] px-6 py-14 sm:px-12 sm:py-20">
            <div className="mx-auto max-w-lg space-y-6">
              <span className="inline-block rounded-full bg-[#AF0305] px-3 py-1 text-xs font-bold uppercase tracking-wider text-white">
                {t.teams.eyebrow}
              </span>
              <h2 id="heading-teams" className="font-display text-4xl font-extrabold uppercase">
                {t.teams.boys}
              </h2>
              <div className="divide-y divide-[#262523] border-y border-[#262523]">
                {boysTeams.slice(0, 3).map((tm) => (
                  <div key={tm.id} className="flex items-center justify-between py-4">
                    <div>
                      <div className="font-display text-2xl font-bold uppercase">
                        {getSportLabel(tm.sport, locale)}
                      </div>
                      <div className="text-xs text-[#A8A298]">
                        {t.teams.captain}: {tm.captain_name}
                      </div>
                    </div>
                    <span className="text-xs text-[#A8A298]">
                      {pick(tm.training_slot_fr, tm.training_slot_en)}
                    </span>
                  </div>
                ))}
              </div>
              <Link
                href="/teams"
                className="inline-flex rounded-full border border-[#F3EFE6]/50 px-5 py-2 text-xs font-semibold uppercase tracking-wider hover:border-[#AF0305] hover:bg-[#AF0305]"
              >
                {t.teams.cta} →
              </Link>
            </div>
          </div>

          <div className="bg-[#F3EFE6] px-6 py-14 text-[#0B0B0C] sm:px-12 sm:py-20">
            <div className="mx-auto max-w-lg space-y-6">
              <span className="inline-block rounded-full bg-[#0B0B0C] px-3 py-1 text-xs font-bold uppercase tracking-wider text-[#F3EFE6]">
                {t.teams.eyebrow}
              </span>
              <h2 className="font-display text-4xl font-extrabold uppercase">{t.teams.girls}</h2>
              <div className="divide-y divide-[#0B0B0C]/15 border-y border-[#0B0B0C]">
                {girlsTeams.slice(0, 3).map((tm) => (
                  <div key={tm.id} className="flex items-center justify-between py-4">
                    <div>
                      <div className="font-display text-2xl font-bold uppercase">
                        {getSportLabel(tm.sport, locale)}
                      </div>
                      <div className="text-xs text-[#0B0B0C]/70">
                        {t.teams.captain}: {tm.captain_name}
                      </div>
                    </div>
                    <span className="text-xs font-semibold text-[#0B0B0C]/70">
                      {pick(tm.training_slot_fr, tm.training_slot_en)}
                    </span>
                  </div>
                ))}
              </div>
              <Link
                href="/teams"
                className="inline-flex rounded-full bg-[#AF0305] px-5 py-2 text-xs font-semibold uppercase tracking-wider text-white hover:bg-[#0B0B0C]"
              >
                {t.teams.cta} →
              </Link>
            </div>
          </div>
        </div>
      </section>
      )}

      {/* ================================================================= */}
      {/* 8. MEET THE BOARD — Collectible Flip Cards                        */}
      {/* ================================================================= */}
      {visibleBoards.length > 0 && (
      <section aria-labelledby="heading-board" className="border-t border-[#262523] bg-[#0B0B0C] py-16 sm:py-24">
        <div className="mx-auto max-w-[1440px] px-5 sm:px-10 lg:px-14">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <span className="text-xs font-bold tracking-[0.2em] uppercase text-[#AF0305]">
                {t.board.eyebrow}
              </span>
              <h2
                id="heading-board"
                className="mt-1 font-display text-4xl font-extrabold uppercase sm:text-5xl"
              >
                {t.board.title}
              </h2>
              <p className="mt-2 text-sm text-[#A8A298]">{t.board.subtitle}</p>
            </div>
            <Link
              href="/board"
              className="rounded-full bg-[#AF0305] px-6 py-2.5 text-xs font-semibold uppercase tracking-wider text-white hover:bg-[#D61F22]"
            >
              {t.board.cta} ({visibleBoards.length})
            </Link>
          </div>

          <div className="mt-10 grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
            {visibleBoards.slice(0, 6).map((member) => (
              <CollectiblePlayerCard key={member.id} member={member} />
            ))}
          </div>
        </div>
      </section>
      )}

      {/* ================================================================= */}
      {/* 9. JOIN IN 3 STEPS                                                */}
      {/* ================================================================= */}
      <section aria-labelledby="heading-join" className="bg-[#F3EFE6] py-16 text-[#0B0B0C] sm:py-20">
        <div className="mx-auto max-w-[1440px] px-5 sm:px-10 lg:px-14">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <span className="text-xs font-bold tracking-[0.2em] uppercase text-[#AF0305]">
                {t.joinSteps.eyebrow}
              </span>
              <h2
                id="heading-join"
                className="mt-1 font-display text-4xl font-extrabold uppercase sm:text-5xl"
              >
                {t.joinSteps.title}
              </h2>
            </div>
            <Link
              href="/join"
              className="rounded-full bg-[#AF0305] px-7 py-3 text-sm font-semibold uppercase tracking-wider text-white hover:bg-[#0B0B0C]"
            >
              {t.joinSteps.cta} →
            </Link>
          </div>

          <div className="mt-10 grid gap-6 md:grid-cols-3">
            {t.joinSteps.steps.map((step) => (
              <div
                key={step.num}
                className="rounded-2xl border border-[#0B0B0C]/15 bg-[#EAE4D7] p-6"
              >
                <div className="font-display text-4xl font-extrabold text-[#AF0305]">
                  {step.num}
                </div>
                <h3 className="mt-3 font-display text-2xl font-bold uppercase">{step.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-[#0B0B0C]/75">{step.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ================================================================= */}
      {/* 10. SPONSORS STRIP                                                */}
      {/* ================================================================= */}
      {visibleSponsors.length > 0 && (
      <section aria-labelledby="heading-sponsors" className="border-t border-[#262523] bg-[#141416] py-14">
        <div className="mx-auto max-w-[1440px] px-5 sm:px-10 lg:px-14">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <span className="text-xs font-bold tracking-[0.2em] uppercase text-[#AF0305]">
                {t.sponsors.eyebrow}
              </span>
              <h2
                id="heading-sponsors"
                className="mt-1 font-display text-3xl font-extrabold uppercase text-[#F3EFE6]"
              >
                {t.sponsors.title}
              </h2>
            </div>
            <Link
              href="/sponsors"
              className="rounded-full border border-[#F3EFE6]/50 px-6 py-2.5 text-xs font-semibold uppercase tracking-wider text-[#F3EFE6] hover:border-[#AF0305] hover:bg-[#AF0305]"
            >
              {t.sponsors.cta} →
            </Link>
          </div>

          <div className="mt-8 grid gap-4 sm:grid-cols-3">
            {visibleSponsors.map((sp) => (
              <div
                key={sp.id}
                className="flex items-center justify-between rounded-xl border border-dashed border-[#262523] bg-[#0B0B0C] p-4"
              >
                <div>
                  <div className="font-display text-xl font-bold uppercase text-[#F3EFE6]">
                    {sp.name}
                  </div>
                  <div className="text-xs text-[#A8A298]">
                    {pick(sp.tagline_fr, sp.tagline_en)}
                  </div>
                </div>
                {sp.logo_url ? (
                  <img src={sp.logo_url} alt={sp.name} className="h-10 w-auto object-contain" />
                ) : (
                  <span className="rounded-full border border-[#262523] px-3 py-1 text-[10px] font-bold uppercase tracking-widest text-[#A8A298]">
                    LOGO
                  </span>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>
      )}
    </div>
  );
}
