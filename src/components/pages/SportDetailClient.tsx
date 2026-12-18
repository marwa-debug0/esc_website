"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import type {
  ClubEvent,
  GalleryAlbum,
  MatchResult,
  SchoolTeam,
  SportKey,
  TeamPlayer,
  WeeklySlot,
} from "@/lib/types";
import { SPORTS_META } from "@/data/seed";
import { useLanguage } from "@/lib/i18n/context";
import { computeEventBadge, isItemVisible } from "@/lib/data/repository";
import { readDemoStore } from "@/lib/data/demo-store";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { PageHero } from "@/components/ui/PageHero";
import { SportMark, TornCutoutPhoto, TriangleBullet } from "@/components/ui/Marks";
import { TeamPlayerCard } from "@/components/teams/TeamPlayerCard";

const DAYS_FR = ["Lundi", "Mardi", "Mercredi", "Jeudi", "Vendredi", "Samedi", "Dimanche"];
const DAYS_EN = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];

export function SportDetailClient({
  sport,
  initialData,
}: {
  sport: SportKey;
  initialData: {
    events: ClubEvent[];
    slots: WeeklySlot[];
    teams: SchoolTeam[];
    players: TeamPlayer[];
    results: MatchResult[];
    albums: GalleryAlbum[];
  };
}) {
  const { pick } = useLanguage();
  const [data, setData] = useState(initialData);

  const meta = SPORTS_META.find((s) => s.key === sport) ?? SPORTS_META[0];

  useEffect(() => {
    if (isSupabaseConfigured()) return;
    const demo = readDemoStore();
    setData({
      events: demo.club_events
        .filter((e) => isItemVisible(e, { isEvent: true }))
        .filter((e) => e.sport === sport || e.sport === "all"),
      slots: demo.weekly_slots
        .filter((s) => isItemVisible(s))
        .filter((s) => s.sport === sport),
      teams: demo.school_teams
        .filter((t) => isItemVisible(t))
        .filter((t) => t.sport === sport),
      players: demo.team_players
        .filter((p) => isItemVisible(p))
        .filter((p) => p.sport === sport)
        .sort((a, b) => a.sort_order - b.sort_order),
      results: demo.match_results
        .filter((r) => isItemVisible(r))
        .filter((r) => r.sport === sport),
      albums: demo.gallery_albums
        .filter((a) => isItemVisible(a))
        .filter((a) => a.sport === sport || a.sport === "all"),
    });
  }, [sport]);

  return (
    <div>
      <PageHero
        eyebrow={pick(meta.spot_fr, meta.spot_en)}
        title={pick(meta.name_fr, meta.name_en)}
        subtitle={pick(meta.vibe_fr, meta.vibe_en)}
        stamp="ENSIAS T3ICH"
      />

      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 sm:py-16 space-y-16">
        {/* Top Sport Banner Picture + Quick Actions */}
        <div className="relative overflow-hidden border-2 border-[#262523] bg-[#141416]">
          {meta.banner_url ? (
            <div className="relative h-[300px] w-full sm:h-[380px] lg:h-[440px]">
              <img
                src={meta.banner_url}
                alt={`${pick(meta.name_fr, meta.name_en)} — ${pick(meta.spot_fr, meta.spot_en)}`}
                className={`h-full w-full object-cover ${meta.banner_position || "object-center"}`}
              />
              <div
                aria-hidden="true"
                className="absolute inset-0"
                style={{
                  background:
                    "linear-gradient(180deg, rgba(11,11,12,0.06) 0%, rgba(11,11,12,0.18) 60%, rgba(11,11,12,0.86) 100%)",
                }}
              />
              <div className="absolute inset-x-0 bottom-0 flex flex-wrap items-end justify-between gap-4 p-5 sm:p-8">
                <div className="space-y-1">
                  <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.2em] text-[#AF0305]">
                    <SportMark sport={sport} className="h-4 w-4" />
                    <span>{pick(meta.spot_fr, meta.spot_en)}</span>
                  </div>
                  <p className="font-display text-2xl font-black italic uppercase text-[#F3EFE6] sm:text-3xl">
                    {pick(meta.name_fr, meta.name_en)} — ENSIAS
                  </p>
                </div>

                <div className="flex flex-wrap gap-3">
                  <Link
                    href={`/join?sport=${sport}`}
                    className="rounded-full bg-[#AF0305] px-6 py-3 font-display text-sm font-black uppercase tracking-wider text-white hover:bg-[#D61F22]"
                  >
                    {pick("Rejoindre la section", "Join this sport")}
                  </Link>
                  <Link
                    href="/map"
                    className="rounded-full border border-[#F3EFE6]/45 bg-[#0B0B0C]/70 px-5 py-3 font-display text-xs font-bold uppercase tracking-wider text-[#F3EFE6] hover:border-[#AF0305]"
                  >
                    {pick("Voir sur le plan", "Campus map")}
                  </Link>
                </div>
              </div>
            </div>
          ) : (
            <div className="relative flex min-h-[220px] flex-col justify-between bg-[#0B0B0C]/60 p-6 sm:min-h-[280px] sm:p-8">
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.2em] text-[#AF0305]">
                  <SportMark sport={sport} className="h-5 w-5" />
                  <span>{pick(meta.spot_fr, meta.spot_en)}</span>
                </div>
                <span className="border border-dashed border-[#262523] px-2.5 py-1 font-display text-[10px] font-bold tracking-widest uppercase text-[#A8A298]">
                  BANNER PLACEHOLDER
                </span>
              </div>

              <div className="flex flex-wrap items-end justify-between gap-4 pt-10">
                <p className="text-xs text-[#A8A298]">
                  {pick(
                    `Espace bannière photo — ${meta.name_fr}`,
                    `Banner picture space — ${meta.name_en}`
                  )}
                </p>
                <div className="flex flex-wrap gap-3">
                  <Link
                    href={`/join?sport=${sport}`}
                    className="rounded-full bg-[#AF0305] px-6 py-3 font-display text-sm font-black uppercase tracking-wider text-white hover:bg-[#D61F22]"
                  >
                    {pick("Rejoindre la section", "Join this sport")}
                  </Link>
                  <Link
                    href="/map"
                    className="rounded-full border border-[#F3EFE6]/30 px-5 py-3 font-display text-xs font-bold uppercase tracking-wider text-[#F3EFE6] hover:border-[#AF0305]"
                  >
                    {pick("Voir sur le plan", "Campus map")}
                  </Link>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* School Teams + Haikyuu Player Cards */}
        <section className="space-y-8">
          <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[#262523] pb-4">
            <div>
              <span className="text-xs font-bold uppercase tracking-[0.2em] text-[#AF0305]">
                {pick("SÉLECTIONS & ROSTER", "SQUADS & ROSTER")}
              </span>
              <h2 className="mt-1 font-display text-4xl font-extrabold uppercase text-[#F3EFE6]">
                {pick("Équipes & Cartes Joueurs", "Teams & Player Cards")}
              </h2>
            </div>
            <Link
              href="/teams"
              className="text-xs font-bold uppercase tracking-wider text-[#F3EFE6] underline decoration-[#AF0305] underline-offset-4"
            >
              {pick("Toutes les équipes →", "All school teams →")}
            </Link>
          </div>

          {data.teams.length > 0 && (
            <div className="grid gap-6 md:grid-cols-2">
              {data.teams.map((tm) => (
                <div
                  key={tm.id}
                  className="border-2 border-[#262523] bg-[#151517] p-5 space-y-2"
                >
                  <span
                    className={`inline-block px-2.5 py-0.5 font-display text-xs font-black uppercase tracking-wider ${
                      tm.gender === "girls"
                        ? "bg-[#F3EFE6] text-[#0B0B0C]"
                        : "bg-[#AF0305] text-white"
                    }`}
                  >
                    {tm.gender === "girls" ? pick("Équipe Filles", "Girls' Team") : pick("Équipe Garçons", "Boys' Team")}
                  </span>
                  <p className="text-sm text-[#F3EFE6]/90">{pick(tm.bio_fr, tm.bio_en)}</p>
                  <div className="flex flex-wrap gap-4 pt-2 text-xs text-[#A8A298]">
                    <span>
                      <strong className="text-[#F3EFE6]">{pick("Capitaine :", "Captain:")}</strong>{" "}
                      {tm.captain_name}
                    </span>
                    <span>
                      <strong className="text-[#F3EFE6]">{pick("Créneau :", "Training:")}</strong>{" "}
                      {pick(tm.training_slot_fr, tm.training_slot_en)}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}

          {data.players.length > 0 ? (
            <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
              {data.players.map((pl) => (
                <TeamPlayerCard key={pl.id} player={pl} />
              ))}
            </div>
          ) : (
            <div className="border border-dashed border-[#262523] bg-[#141416] p-6 text-sm text-[#A8A298]">
              {pick(
                "Aucune carte joueur enregistrée pour cette discipline pour l'instant — ajoutez vos joueurs depuis /admin → Joueurs Équipes.",
                "No player cards added for this sport yet — add players from /admin → Team Players."
              )}
            </div>
          )}
        </section>

        {/* Weekly Schedule + Events / Articles */}
        <div className="grid gap-10 lg:grid-cols-12">
          <section className="lg:col-span-5 space-y-4">
            <h2 className="flex items-center gap-2 font-display text-3xl font-extrabold uppercase text-[#F3EFE6]">
              <TriangleBullet className="h-3 w-3 text-[#AF0305]" />
              {pick("Créneaux de la semaine", "Weekly Sessions")}
            </h2>
            {data.slots.length === 0 ? (
              <p className="border border-[#262523] bg-[#141416] p-4 text-xs text-[#A8A298]">
                {pick("Sessions libres sur le campus.", "Open campus pickup sessions.")}
              </p>
            ) : (
              <div className="space-y-3">
                {data.slots.map((sl) => (
                  <div key={sl.id} className="border-l-4 border-[#AF0305] bg-[#141416] p-4">
                    <div className="flex items-center justify-between text-xs font-bold uppercase text-[#AF0305]">
                      <span>{pick(DAYS_FR[sl.day_of_week], DAYS_EN[sl.day_of_week])}</span>
                      <span className="text-[#F3EFE6]">
                        {sl.time_start}–{sl.time_end}
                      </span>
                    </div>
                    <div className="mt-1 font-display text-xl font-bold uppercase text-[#F3EFE6]">
                      {pick(sl.title_fr, sl.title_en)}
                    </div>
                    <div className="text-xs text-[#A8A298]">
                      {pick(sl.location_fr, sl.location_en)}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>

          <section className="lg:col-span-7 space-y-4">
            <h2 className="flex items-center gap-2 font-display text-3xl font-extrabold uppercase text-[#F3EFE6]">
              <TriangleBullet className="h-3 w-3 text-[#AF0305]" />
              {pick("Événements & Articles", "Events & Articles")}
            </h2>
            {data.events.length === 0 ? (
              <p className="border border-[#262523] bg-[#141416] p-4 text-xs text-[#A8A298]">
                {pick("Aucun événement à venir pour ce sport.", "No upcoming events for this sport.")}
              </p>
            ) : (
              <div className="space-y-3">
                {data.events.map((ev) => (
                  <Link
                    key={ev.id}
                    href={`/articles/${ev.id}`}
                    className="block border border-[#262523] bg-[#141416] p-4 transition-colors hover:border-[#AF0305]"
                  >
                    <div className="flex items-center justify-between text-xs">
                      <span className="rounded-full bg-[#AF0305] px-2.5 py-0.5 font-display font-black uppercase text-white">
                        {computeEventBadge(ev).toUpperCase()}
                      </span>
                      <span className="text-[#A8A298]">
                        {pick(ev.location_fr, ev.location_en)}
                      </span>
                    </div>
                    <h3 className="mt-2 font-display text-2xl font-bold uppercase text-[#F3EFE6]">
                      {pick(ev.title_fr, ev.title_en)}
                    </h3>
                    <p className="mt-1 text-xs text-[#A8A298]">
                      {pick(ev.description_fr, ev.description_en)}
                    </p>
                    <span className="mt-2 inline-block text-xs font-semibold uppercase tracking-wider text-[#AF0305]">
                      {pick("Lire l'article & photos →", "Read article & photos →")}
                    </span>
                  </Link>
                ))}
              </div>
            )}
          </section>
        </div>

        {/* Results + Albums */}
        {(data.results.length > 0 || data.albums.length > 0) && (
          <div className="grid gap-10 border-t border-[#262523] pt-12 lg:grid-cols-2">
            {data.results.length > 0 && (
              <section className="space-y-4">
                <h2 className="font-display text-3xl font-extrabold uppercase text-[#F3EFE6]">
                  {pick("Derniers résultats", "Recent Results")}
                </h2>
                <div className="space-y-3">
                  {data.results.map((res) => (
                    <div key={res.id} className="border border-[#262523] bg-[#141416] p-4">
                      <div className="flex items-center justify-between text-xs text-[#A8A298]">
                        <span className="font-bold uppercase text-[#AF0305]">
                          {pick(res.competition_fr, res.competition_en)}
                        </span>
                        <span>{res.played_at}</span>
                      </div>
                      <div className="mt-2 font-display text-2xl font-bold uppercase text-[#F3EFE6]">
                        ENSIAS {res.esc_score} — {res.opponent_score} {res.opponent}
                      </div>
                    </div>
                  ))}
                </div>
              </section>
            )}

            {data.albums.length > 0 && (
              <section className="space-y-4">
                <h2 className="font-display text-3xl font-extrabold uppercase text-[#F3EFE6]">
                  {pick("Albums Photo", "Photo Albums")}
                </h2>
                <div className="grid gap-4 sm:grid-cols-2">
                  {data.albums.slice(0, 2).map((alb) => (
                    <Link key={alb.id} href="/gallery" className="block space-y-2">
                      <TornCutoutPhoto
                        imageUrl={alb.cover_url || alb.photos[0]?.url || null}
                        alt={pick(alb.title_fr, alb.title_en)}
                        label={pick(alb.title_fr, alb.title_en)}
                      />
                    </Link>
                  ))}
                </div>
              </section>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
