"use client";

import { useEffect, useMemo, useState } from "react";
import type { ClubKit } from "@/lib/types";
import { useLanguage } from "@/lib/i18n/context";
import { getSportLabel } from "@/lib/i18n/dictionary";
import { isItemVisible } from "@/lib/data/repository";
import { readDemoStore } from "@/lib/data/demo-store";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { PageHero } from "@/components/ui/PageHero";
import { EagleMark, SportMark, TriangleBullet } from "@/components/ui/Marks";

function JerseyPlaceholderVisual({
  kit,
  label,
}: {
  kit: ClubKit;
  label: string;
}) {
  return (
    <div className="relative flex aspect-[4/4] w-full flex-col justify-between overflow-hidden rounded-xl border border-[#262523] bg-[#0B0B0C] p-4">
      {/* Subtle diagonal sports stripe backdrop */}
      <div
        aria-hidden="true"
        className="absolute inset-0 opacity-20"
        style={{
          background: `linear-gradient(135deg, ${kit.primary_color} 0%, ${kit.secondary_color} 100%)`,
        }}
      />

      <div className="relative z-10 flex items-center justify-between text-[10px] font-bold uppercase tracking-widest text-[#A8A298]">
        <span className="rounded bg-[#151517] px-2 py-0.5 text-[#F3EFE6]">
          {kit.season_year}
        </span>
      </div>

      {/* Stylized Jersey Silhouette colored with the kit's real palette */}
      <div className="relative z-10 my-auto flex flex-col items-center justify-center">
        <svg viewBox="0 0 180 180" className="h-36 w-36 drop-shadow-[0_10px_22px_rgba(0,0,0,0.65)]" aria-hidden="true">
          <path
            d="M52 24 L72 24 C77 36, 103 36, 108 24 L128 24 L160 52 L144 82 L126 68 L126 154 L54 154 L54 68 L36 82 L20 52 Z"
            fill={kit.primary_color || "#0B0B0C"}
            stroke="#F3EFE6"
            strokeWidth="3"
            strokeLinejoin="round"
          />
          {/* Accent chest stripe */}
          <polygon
            points="55,74 125,52 125,70 55,92"
            fill={kit.secondary_color || "#AF0305"}
          />
          {/* Collar trim */}
          <path
            d="M72 24 C77 36, 103 36, 108 24"
            fill="none"
            stroke={kit.secondary_color || "#AF0305"}
            strokeWidth="4"
          />
          {/* Year mark on chest */}
          <text
            x="90"
            y="122"
            textAnchor="middle"
            fill={kit.primary_color?.toUpperCase() === "#F3EFE6" ? "#0B0B0C" : "#F3EFE6"}
            fontSize="20"
            fontWeight="900"
            className="font-display"
          >
            {kit.season_year}
          </text>
        </svg>
      </div>

      <div className="relative z-10 flex items-center justify-between">
        <span className="truncate text-xs font-semibold text-[#A8A298]">{label}</span>
        <EagleMark className="h-6 w-7 opacity-80" />
      </div>
    </div>
  );
}

export function KitsClient({ initialKits }: { initialKits: ClubKit[] }) {
  const { locale, pick } = useLanguage();
  const [kits, setKits] = useState(initialKits);
  const [selectedYear, setSelectedYear] = useState<string>("all");
  const [showBackById, setShowBackById] = useState<Record<string, boolean>>({});

  useEffect(() => {
    if (isSupabaseConfigured()) return;
    const demo = readDemoStore();
    setKits(
      demo.club_kits
        .filter((k) => isItemVisible(k))
        .sort((a, b) => b.season_year.localeCompare(a.season_year))
    );
  }, []);

  const years = useMemo(() => {
    const unique = Array.from(new Set(kits.map((k) => k.season_year)));
    return unique.sort((a, b) => b.localeCompare(a));
  }, [kits]);

  const visibleYears = selectedYear === "all" ? years : years.filter((y) => y === selectedYear);

  const typeLabel = (t: ClubKit["kit_type"]) => {
    switch (t) {
      case "home":
        return pick("Domicile", "Home");
      case "away":
        return pick("Extérieur", "Away");
      case "training":
        return pick("Entraînement", "Training");
      case "special":
        return pick("Édition Spéciale", "Special Edition");
    }
  };

  return (
    <div>
      <PageHero
        eyebrow={pick("ARCHIVES MAILLOTS • 2020–2026", "KIT ARCHIVE • 2020–2026")}
        title={pick("Les Tenues du Club", "Club Kits")}
        subtitle={pick(
          "Chaque saison, ses couleurs et son maillot. Parcourez l'historique des tenues d'ENSIAS Sports Club année par année.",
          "Every season, its colors and jersey. Explore ENSIAS Sports Club's kit history year by year."
        )}
        stamp="ENSIAS T3ICH"
      />

      <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6 sm:py-16 space-y-12">
        {/* Year Filter Strip */}
        <div className="flex flex-wrap items-center gap-2 border-b border-[#262523] pb-6">
          <button
            type="button"
            onClick={() => setSelectedYear("all")}
            className={`rounded-full px-4 py-2 font-display text-xs font-black uppercase tracking-widest transition-colors ${
              selectedYear === "all"
                ? "bg-[#AF0305] text-white"
                : "border border-[#262523] bg-[#151517] text-[#A8A298] hover:text-[#F3EFE6]"
            }`}
          >
            {pick("Toutes les années", "All years")}
          </button>
          {years.map((yr) => (
            <button
              key={yr}
              type="button"
              onClick={() => setSelectedYear(yr)}
              className={`rounded-full px-4 py-2 font-display text-xs font-black uppercase tracking-widest transition-colors ${
                selectedYear === yr
                  ? "bg-[#F3EFE6] text-[#0B0B0C]"
                  : "border border-[#262523] bg-[#151517] text-[#A8A298] hover:text-[#F3EFE6]"
              }`}
            >
              {yr}
            </button>
          ))}
        </div>

        {/* Kits Grouped by Year */}
        {visibleYears.length === 0 ? (
          <div className="border border-dashed border-[#262523] bg-[#141416] p-8 text-sm text-[#A8A298]">
            {pick(
              "Les tenues officielles de chaque saison seront ajoutées prochainement.",
              "Official club kits for each season will be published soon."
            )}
          </div>
        ) : (
        <div className="space-y-16">
          {visibleYears.map((yr) => {
            const yearKits = kits.filter((k) => k.season_year === yr);
            return (
              <div key={yr} className="space-y-6">
                <div className="flex items-baseline justify-between border-b border-[#262523] pb-3">
                  <div className="flex items-baseline gap-4">
                    <span className="font-display text-5xl font-black italic text-[#AF0305] sm:text-6xl">
                      {yr}
                    </span>
                    <span className="text-xs font-bold uppercase tracking-[0.2em] text-[#A8A298]">
                      {pick("Saison", "Season")} {yr} • {yearKits.length}{" "}
                      {yearKits.length > 1 ? pick("tenues", "kits") : pick("tenue", "kit")}
                    </span>
                  </div>
                  <TriangleBullet className="h-3 w-3 text-[#AF0305]" />
                </div>

                <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-3">
                  {yearKits.map((kit) => {
                    const showBack = Boolean(showBackById[kit.id]);
                    const activePhoto =
                      showBack && kit.back_image_url ? kit.back_image_url : kit.image_url;

                    return (
                      <article
                        key={kit.id}
                        className="flex flex-col justify-between rounded-2xl border-2 border-[#262523] bg-[#141416] p-4 transition-colors hover:border-[#AF0305]"
                      >
                        <div>
                          {activePhoto ? (
                            <div className="relative aspect-[4/4] w-full overflow-hidden rounded-xl border border-[#262523] bg-[#0B0B0C]">
                              <img
                                src={activePhoto}
                                alt={pick(kit.title_fr, kit.title_en)}
                                loading="lazy"
                                className="h-full w-full object-cover"
                              />
                              {kit.back_image_url && (
                                <button
                                  type="button"
                                  onClick={() =>
                                    setShowBackById((prev) => ({
                                      ...prev,
                                      [kit.id]: !prev[kit.id],
                                    }))
                                  }
                                  className="absolute right-3 bottom-3 rounded-full bg-[#0B0B0C]/90 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-[#F3EFE6] hover:bg-[#AF0305]"
                                >
                                  {showBack
                                    ? pick("Voir face avant", "Front view")
                                    : pick("Voir dos", "Back view")}
                                </button>
                              )}
                            </div>
                          ) : (
                            <JerseyPlaceholderVisual
                              kit={kit}
                              label={typeLabel(kit.kit_type)}
                            />
                          )}

                          <div className="mt-4 flex items-center justify-between gap-2">
                            <span className="rounded-full bg-[#AF0305] px-2.5 py-0.5 font-display text-xs font-black uppercase tracking-wider text-white">
                              {typeLabel(kit.kit_type)}
                            </span>
                            <span className="flex items-center gap-1.5 text-xs font-semibold uppercase text-[#A8A298]">
                              <SportMark sport={kit.sport} className="h-4 w-4 text-[#AF0305]" />
                              {getSportLabel(kit.sport, locale)}
                            </span>
                          </div>

                          <h2 className="mt-3 font-display text-2xl font-black uppercase text-[#F3EFE6]">
                            {pick(kit.title_fr, kit.title_en)}
                          </h2>

                          <p className="mt-2 text-xs leading-relaxed text-[#A8A298]">
                            {pick(kit.description_fr, kit.description_en)}
                          </p>
                        </div>

                        {/* Kit Color Swatches */}
                        <div className="mt-4 flex items-center justify-between border-t border-[#262523] pt-3 text-[11px] text-[#A8A298]">
                          <span>{pick("Couleurs officielles", "Colorway")}</span>
                          <div className="flex items-center gap-2">
                            <span
                              className="h-4 w-4 rounded-full border border-[#F3EFE6]/40"
                              style={{ backgroundColor: kit.primary_color }}
                              title={kit.primary_color}
                            />
                            <span
                              className="h-4 w-4 rounded-full border border-[#F3EFE6]/40"
                              style={{ backgroundColor: kit.secondary_color }}
                              title={kit.secondary_color}
                            />
                          </div>
                        </div>
                      </article>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
        )}
      </section>
    </div>
  );
}
