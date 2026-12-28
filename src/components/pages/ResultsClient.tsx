"use client";

import { useEffect, useState } from "react";
import type { MatchResult, SportKey } from "@/lib/types";
import { SPORTS_META } from "@/data/seed";
import { useLanguage } from "@/lib/i18n/context";
import { getSportLabel } from "@/lib/i18n/dictionary";
import { isItemVisible } from "@/lib/data/repository";
import { readDemoStore } from "@/lib/data/demo-store";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { PageHero } from "@/components/ui/PageHero";
import { SportMark, TriangleBullet } from "@/components/ui/Marks";

export function ResultsClient({
  initialResults,
  standingsEnabled,
}: {
  initialResults: MatchResult[];
  standingsEnabled: boolean;
}) {
  const { locale, pick } = useLanguage();
  const [results, setResults] = useState(initialResults);
  const [sportFilter, setSportFilter] = useState<SportKey | "all">("all");

  useEffect(() => {
    if (isSupabaseConfigured()) return;
    const demo = readDemoStore();
    setResults(demo.match_results.filter((r) => isItemVisible(r)));
  }, []);

  const filtered = results.filter(
    (r) => sportFilter === "all" || r.sport === sportFilter
  );

  return (
    <div>
      <PageHero
        eyebrow={pick("FEUILLE DE MATCH", "SCOREBOARD")}
        title={pick("Résultats", "Results")}
        subtitle={pick(
          "Historique des rencontres inter-écoles et matchs officiels d'ENSIAS Sports Club.",
          "Feed of verified inter-school fixtures and official ENSIAS Sports Club matches."
        )}
      />

      <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6 sm:py-14">
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setSportFilter("all")}
            className={`px-3.5 py-1.5 font-display text-xs font-extrabold uppercase tracking-widest ${
              sportFilter === "all"
                ? "bg-[#AF0305] text-[#F3EFE6]"
                : "border border-[#262523] bg-[#151517] text-[#A8A298]"
            }`}
          >
            {pick("Tous", "All")}
          </button>
          {SPORTS_META.map((sp) => (
            <button
              key={sp.key}
              type="button"
              onClick={() => setSportFilter(sp.key)}
              className={`px-3.5 py-1.5 font-display text-xs font-extrabold uppercase tracking-widest ${
                sportFilter === sp.key
                  ? "bg-[#AF0305] text-[#F3EFE6]"
                  : "border border-[#262523] bg-[#151517] text-[#A8A298]"
              }`}
            >
              {pick(sp.name_fr, sp.name_en)}
            </button>
          ))}
        </div>

        <div className="mt-8 space-y-4">
          {filtered.length === 0 ? (
            <div className="border border-dashed border-[#262523] bg-[#141416] p-8 text-sm text-[#A8A298]">
              {pick(
                "Aucun résultat officiel publié pour le moment.",
                "No verified match results published yet."
              )}
            </div>
          ) : (
            filtered.map((res) => (
            <article
              key={res.id}
              className="clip-triangle-corner grid items-center gap-4 border-2 border-[#262523] bg-[#151517] p-5 md:grid-cols-12"
            >
              <div className="md:col-span-4">
                <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#AF0305]">
                  <SportMark sport={res.sport} className="h-4 w-4" />
                  <span>{getSportLabel(res.sport, locale)}</span>
                  <span>•</span>
                  <span>
                    {res.category === "boys"
                      ? pick("Garçons", "Boys")
                      : res.category === "girls"
                      ? pick("Filles", "Girls")
                      : pick("Mixte", "Mixed")}
                  </span>
                </div>
                <h2 className="mt-1 font-display text-2xl font-black uppercase text-[#F3EFE6]">
                  {pick(res.competition_fr, res.competition_en)}
                </h2>
                <p className="text-xs text-[#A8A298]">{res.played_at}</p>
              </div>

              <div className="md:col-span-4 flex items-center justify-start md:justify-center gap-3">
                <span className="font-display text-2xl font-black italic text-[#F3EFE6]">
                  ENSIAS
                </span>
                <span className="border border-[#262523] bg-[#0B0B0C] px-3 py-1 font-display text-xl font-black text-[#AF0305]">
                  {res.esc_score} — {res.opponent_score}
                </span>
                <span className="font-display text-xl font-bold uppercase text-[#A8A298]">
                  {res.opponent}
                </span>
              </div>

              <div className="md:col-span-4 text-xs leading-relaxed text-[#A8A298]">
                {pick(res.summary_fr, res.summary_en)}
              </div>
            </article>
          )))}
        </div>

        {/* Standings module hidden behind feature flag until a league exists */}
        {standingsEnabled && (
          <div className="mt-12 border-2 border-[#AF0305] bg-[#151517] p-6">
            <div className="flex items-center gap-2 font-display text-xs font-extrabold tracking-[0.2em] uppercase text-[#AF0305]">
              <TriangleBullet className="h-2.5 w-2.5" />
              <span>{pick("CLASSEMENT LIGUE", "LEAGUE STANDINGS")}</span>
            </div>
            <p className="mt-2 text-sm text-[#A8A298]">
              {pick(
                "Module activé via NEXT_PUBLIC_ENABLE_STANDINGS=true. Prêt pour la première ligue campus.",
                "Enabled via NEXT_PUBLIC_ENABLE_STANDINGS=true. Ready for the first campus league."
              )}
            </p>
          </div>
        )}
      </section>
    </div>
  );
}
