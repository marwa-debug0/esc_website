"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import type { SchoolTeam } from "@/lib/types";
import { useLanguage } from "@/lib/i18n/context";
import { getSportLabel } from "@/lib/i18n/dictionary";
import { isItemVisible } from "@/lib/data/repository";
import { readDemoStore } from "@/lib/data/demo-store";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { PageHero } from "@/components/ui/PageHero";
import { SportMark, TornCutoutPhoto } from "@/components/ui/Marks";

export function TeamsClient({ initialTeams }: { initialTeams: SchoolTeam[] }) {
  const { locale, pick } = useLanguage();
  const [teams, setTeams] = useState(initialTeams);
  const [genderFilter, setGenderFilter] = useState<"all" | "boys" | "girls">("all");

  useEffect(() => {
    if (isSupabaseConfigured()) return;
    const demo = readDemoStore();
    setTeams(demo.school_teams.filter((tm) => isItemVisible(tm)));
  }, []);

  const filtered = teams.filter(
    (tm) => genderFilter === "all" || tm.gender === genderFilter
  );

  return (
    <div>
      <PageHero
        eyebrow={pick("COMPÉTITION INTER-ÉCOLES", "INTER-SCHOOL COMPETITION")}
        title={pick("Équipes de l'École", "School Teams")}
        subtitle={pick(
          "Nos sélections filles et garçons représentent l'ENSIAS avec sérieux, rigueur et solidarité.",
          "Our boys' and girls' squads represent ENSIAS against rival schools with discipline and pride."
        )}
        stamp="ENSIAS EAGLES"
      />

      <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6 sm:py-14">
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

        <div className="mt-8 grid gap-8 md:grid-cols-2">
          {filtered.map((tm, idx) => (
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

                <h2 className="font-display text-3xl font-black italic uppercase text-[#F3EFE6]">
                  {getSportLabel(tm.sport, locale)}
                </h2>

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

                <Link
                  href={`/join?sport=${tm.sport}`}
                  className="inline-block bg-[#AF0305] px-4 py-2 font-display text-xs font-black tracking-wider uppercase text-[#F3EFE6] hover:bg-[#D61F22]"
                >
                  {pick("Passer une détection", "Try out")}
                </Link>
              </div>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
}
