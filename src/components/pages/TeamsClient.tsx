"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import type { SchoolTeam, SportKey, TeamPlayer } from "@/lib/types";
import { SPORTS_META } from "@/data/seed";
import { useLanguage } from "@/lib/i18n/context";
import { getSportLabel } from "@/lib/i18n/dictionary";
import { isItemVisible } from "@/lib/data/repository";
import { readDemoStore } from "@/lib/data/demo-store";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { PageHero } from "@/components/ui/PageHero";
import { SportMark, TornCutoutPhoto, TriangleBullet } from "@/components/ui/Marks";
import { TeamPlayerCard } from "@/components/teams/TeamPlayerCard";

export function TeamsClient({
  initialTeams,
  initialPlayers,
}: {
  initialTeams: SchoolTeam[];
  initialPlayers: TeamPlayer[];
}) {
  const { locale, pick } = useLanguage();
  const [teams, setTeams] = useState(initialTeams);
  const [players, setPlayers] = useState(initialPlayers);
  const [genderFilter, setGenderFilter] = useState<"all" | "boys" | "girls">("all");
  const [sportFilter, setSportFilter] = useState<SportKey | "all">("all");

  useEffect(() => {
    if (isSupabaseConfigured()) return;
    const demo = readDemoStore();
    setTeams(demo.school_teams.filter((tm) => isItemVisible(tm)));
    setPlayers(
      demo.team_players
        .filter((p) => isItemVisible(p))
        .sort((a, b) => a.sort_order - b.sort_order)
    );
  }, []);

  const filteredTeams = teams.filter(
    (tm) =>
      (genderFilter === "all" || tm.gender === genderFilter) &&
      (sportFilter === "all" || tm.sport === sportFilter)
  );

  const filteredPlayers = players.filter(
    (pl) =>
      (genderFilter === "all" || pl.gender === genderFilter) &&
      (sportFilter === "all" || pl.sport === sportFilter)
  );

  return (
    <div>
      <PageHero
        eyebrow={pick("COMPÉTITION INTER-ÉCOLES", "INTER-SCHOOL COMPETITION")}
        title={pick("Équipes de l'École", "School Teams")}
        subtitle={pick(
          "Nos sélections filles et garçons et leurs cartes de performance : retournez chaque carte pour voir son diagramme d'aptitudes personnalisé.",
          "Our boys' and girls' squads with performance cards: flip any card to reveal its custom ability radar."
        )}
        stamp="ENSIAS EAGLES"
      />

      <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6 sm:py-14 space-y-14">
        {/* Filters */}
        <div className="space-y-3">
          <div className="flex flex-wrap gap-2">
            {[
              { id: "all", fr: "Toutes les équipes", en: "All teams" },
              { id: "boys", fr: "Équipes Garçons", en: "Boys' teams" },
              { id: "girls", fr: "Équipes Filles", en: "Girls' teams" },
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setGenderFilter(tab.id as "all" | "boys" | "girls")}
                className={`px-4 py-2 font-display text-xs font-extrabold uppercase tracking-widest ${
                  genderFilter === tab.id
                    ? "bg-[#AF0305] text-[#F3EFE6]"
                    : "border border-[#262523] bg-[#151517] text-[#A8A298]"
                }`}
              >
                {pick(tab.fr, tab.en)}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setSportFilter("all")}
              className={`px-3 py-1.5 font-display text-xs font-bold uppercase tracking-wider ${
                sportFilter === "all"
                  ? "bg-[#F3EFE6] text-[#0B0B0C]"
                  : "border border-[#262523] bg-[#0B0B0C] text-[#A8A298]"
              }`}
            >
              {pick("Tous sports", "All sports")}
            </button>
            {SPORTS_META.filter((s) => s.has_school_teams).map((sp) => (
              <button
                key={sp.key}
                type="button"
                onClick={() => setSportFilter(sp.key)}
                className={`px-3 py-1.5 font-display text-xs font-bold uppercase tracking-wider ${
                  sportFilter === sp.key
                    ? "bg-[#F3EFE6] text-[#0B0B0C]"
                    : "border border-[#262523] bg-[#0B0B0C] text-[#A8A298]"
                }`}
              >
                {pick(sp.name_fr, sp.name_en)}
              </button>
            ))}
          </div>
        </div>

        {/* Haikyuu-Style Player Performance Cards */}
        {filteredPlayers.length > 0 && (
        <div>
          <div className="mb-6 flex flex-wrap items-end justify-between gap-4 border-b border-[#262523] pb-3">
            <div>
              <span className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.2em] text-[#AF0305]">
                <TriangleBullet className="h-2.5 w-2.5" />
                {pick("FICHES PERFORMANCE", "PERFORMANCE CARDS")}
              </span>
              <h2 className="mt-1 font-display text-4xl font-black italic uppercase text-[#F3EFE6]">
                {pick("Joueurs & Aptitudes", "Roster & Ability Sheets")}
              </h2>
            </div>
            <span className="text-xs text-[#A8A298]">
              {pick(
                "Cliquez sur une carte pour retourner la fiche stats ↻",
                "Tap any card to flip for radar stats ↻"
              )}
            </span>
          </div>

          <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
            {filteredPlayers.map((player) => (
              <TeamPlayerCard key={player.id} player={player} />
            ))}
          </div>
        </div>
        )}

        {/* School Squads Summary */}
        {filteredTeams.length > 0 ? (
        <div>
          <h2 className="mb-6 flex items-center gap-2 font-display text-3xl font-black italic uppercase text-[#F3EFE6]">
            <TriangleBullet className="h-3 w-3 text-[#AF0305]" />
            {pick("Sélections par discipline", "Squads by Sport")}
          </h2>

          <div className="grid gap-8 md:grid-cols-2">
            {filteredTeams.map((tm, idx) => (
              <article
                key={tm.id}
                className="grid items-center gap-6 border-2 border-[#262523] bg-[#151517] p-5 sm:grid-cols-12"
              >
                <div className="sm:col-span-5">
                  <TornCutoutPhoto
                    imageUrl={tm.photo_url}
                    alt={`${getSportLabel(tm.sport, locale)} ${tm.gender}`}
                    label={`${getSportLabel(tm.sport, locale)} • ${
                      tm.gender === "boys" ? pick("Garçons", "Boys") : pick("Filles", "Girls")
                    }`}
                    backing={idx % 2 === 0 ? "red" : "paper"}
                    rotateClass={idx % 2 === 0 ? "-rotate-2" : "rotate-2"}
                    clipVariant={idx % 2 === 0 ? "a" : "b"}
                  />
                </div>

                <div className="sm:col-span-7 space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className={`px-2.5 py-0.5 font-display text-xs font-black tracking-widest uppercase ${
                        tm.gender === "girls"
                          ? "bg-[#F3EFE6] text-[#0B0B0C]"
                          : "bg-[#AF0305] text-[#F3EFE6]"
                      }`}
                    >
                      {tm.gender === "girls" ? pick("Filles", "Girls") : pick("Garçons", "Boys")}
                    </span>
                    <SportMark sport={tm.sport} className="h-6 w-6 text-[#AF0305]" />
                  </div>

                  <h3 className="font-display text-3xl font-black italic uppercase text-[#F3EFE6]">
                    {getSportLabel(tm.sport, locale)}
                  </h3>

                  <p className="text-xs leading-relaxed text-[#A8A298]">
                    {pick(tm.bio_fr, tm.bio_en)}
                  </p>

                  <div className="space-y-1 border-t border-[#262523] pt-3 text-xs">
                    <div className="text-[#F3EFE6]">
                      <strong>{pick("Capitaine", "Captain")}:</strong> {tm.captain_name}
                    </div>
                    <div className="text-[#A8A298]">
                      <strong>{pick("Créneau", "Training")}:</strong>{" "}
                      {pick(tm.training_slot_fr, tm.training_slot_en)}
                    </div>
                  </div>

                  <div className="flex flex-wrap gap-2">
                    <Link
                      href={`/play/${tm.sport}`}
                      className="bg-[#AF0305] px-4 py-2 font-display text-xs font-black tracking-wider uppercase text-[#F3EFE6] hover:bg-[#D61F22]"
                    >
                      {pick("Page du sport", "Sport hub")}
                    </Link>
                    <Link
                      href={`/join?sport=${tm.sport}`}
                      className="border border-[#262523] px-4 py-2 font-display text-xs font-bold tracking-wider uppercase text-[#F3EFE6] hover:border-[#AF0305]"
                    >
                      {pick("Détection", "Try out")}
                    </Link>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>
        ) : filteredPlayers.length === 0 ? (
          <div className="border border-dashed border-[#262523] bg-[#141416] p-8 text-sm text-[#A8A298]">
            {pick(
              "Les sélections officielles de cette saison seront publiées prochainement.",
              "Official squads for this season will be published soon."
            )}
          </div>
        ) : null}
      </section>
    </div>
  );
}
