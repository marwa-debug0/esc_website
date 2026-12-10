"use client";

import { useState } from "react";
import { CAMPUS_HOTSPOTS, type CampusHotspot } from "@/data/seed";
import { useLanguage } from "@/lib/i18n/context";
import { getSportLabel } from "@/lib/i18n/dictionary";
import { PageHero } from "@/components/ui/PageHero";
import { SportMark, TriangleBullet } from "@/components/ui/Marks";

export default function CampusMapPage() {
  const { locale, pick } = useLanguage();
  const [selected, setSelected] = useState<CampusHotspot>(CAMPUS_HOTSPOTS[0]);

  return (
    <div>
      <PageHero
        eyebrow={pick("REPÈRES CAMPUS", "CAMPUS ORIENTATION")}
        title={pick("Plan des Terrains", "Campus Pitch Map")}
        subtitle={pick(
          "Illustration schématique des spots sportifs de l'ENSIAS. Clique sur un marqueur pour voir les horaires et règles.",
          "Stylized top-down illustration of ENSIAS sports spots. Click any hotspot for times and rules."
        )}
        stamp="ENSIAS RABAT"
      />

      <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6 sm:py-16">
        <div className="grid items-start gap-8 lg:grid-cols-12">
          {/* Stylized Top-Down Campus Map */}
          <div className="relative overflow-hidden border-2 border-[#262523] bg-[#151517] lg:col-span-8">
            <div className="relative aspect-[16/11] w-full">
              <svg
                viewBox="0 0 800 550"
                fill="none"
                aria-label={pick("Plan schématique des terrains ENSIAS", "Stylized ENSIAS campus pitch map")}
                className="h-full w-full"
              >
                {/* Blueprint grid */}
                <rect width="800" height="550" fill="#0B0B0C" />
                <path
                  d="M0 110H800 M0 220H800 M0 330H800 M0 440H800 M160 0V550 M320 0V550 M480 0V550 M640 0V550"
                  stroke="#1C1B1A"
                  strokeWidth="1"
                />

                {/* Main ENSIAS Buildings silhouette */}
                <rect x="65" y="60" width="210" height="90" stroke="#262523" strokeWidth="2" fill="#151517" />
                <text x="90" y="110" fill="#A8A298" fontSize="14" fontFamily="sans-serif" letterSpacing="3">
                  BLOC ENSIAS
                </text>

                {/* Outdoor Court (Basketball / Volleyball) */}
                <rect x="130" y="190" width="210" height="130" stroke="#AF0305" strokeWidth="2.5" fill="#151517" />
                <line x1="235" y1="190" x2="235" y2="320" stroke="#F3EFE6" strokeOpacity="0.25" strokeWidth="1.5" />
                <circle cx="235" cy="255" r="28" stroke="#F3EFE6" strokeOpacity="0.25" strokeWidth="1.5" />

                {/* Campus Football Pitch */}
                <rect x="420" y="90" width="300" height="185" stroke="#262523" strokeWidth="2.5" fill="#151517" />
                <line x1="570" y1="90" x2="570" y2="275" stroke="#F3EFE6" strokeOpacity="0.2" strokeWidth="1.5" />
                <circle cx="570" cy="182" r="34" stroke="#F3EFE6" strokeOpacity="0.2" strokeWidth="1.5" />

                {/* Student Hall / Foyer */}
                <rect x="270" y="360" width="210" height="115" stroke="#262523" strokeWidth="2" fill="#151517" />

                {/* Badminton Zone */}
                <rect x="530" y="335" width="175" height="125" stroke="#262523" strokeWidth="2" fill="#151517" />
                <line x1="617" y1="335" x2="617" y2="460" stroke="#F3EFE6" strokeOpacity="0.2" strokeDasharray="4 4" />

                {/* Esports Room */}
                <rect x="70" y="370" width="150" height="100" stroke="#262523" strokeWidth="2" fill="#151517" />
              </svg>

              {/* Clickable Hotspots */}
              {CAMPUS_HOTSPOTS.map((spot, index) => {
                const isSelected = selected.id === spot.id;
                return (
                  <button
                    key={spot.id}
                    type="button"
                    onClick={() => setSelected(spot)}
                    style={{
                      left: `${spot.xPercent}%`,
                      top: `${spot.yPercent}%`,
                    }}
                    aria-pressed={isSelected}
                    className={`absolute -translate-x-1/2 -translate-y-1/2 transition-transform ${
                      isSelected ? "z-20 scale-110" : "z-10 hover:scale-105"
                    }`}
                  >
                    <span
                      className={`clip-triangle-corner flex items-center gap-1.5 border-2 px-2.5 py-1.5 font-display text-xs font-black tracking-wider uppercase shadow-lg ${
                        isSelected
                          ? "border-[#F3EFE6] bg-[#AF0305] text-[#F3EFE6]"
                          : "border-[#AF0305] bg-[#0B0B0C] text-[#F3EFE6]"
                      }`}
                    >
                      <span>0{index + 1}</span>
                      <span className="hidden sm:inline">{getSportLabel(spot.sport, locale)}</span>
                    </span>
                  </button>
                );
              })}
            </div>
            <div className="border-t border-[#262523] bg-[#0B0B0C] px-4 py-2 text-[11px] text-[#A8A298]">
              {pick(
                "Note : Illustration schématique indicative — repères exacts ajustables avec le plan du campus.",
                "Note: Stylized indicative layout — exact hotspot coordinates can be tuned to match campus paths."
              )}
            </div>
          </div>

          {/* Selected Hotspot Details */}
          <div className="lg:col-span-4 space-y-4">
            <div className="clip-triangle-corner border-2 border-[#AF0305] bg-[#151517] p-6">
              <div className="flex items-center justify-between">
                <span className="bg-[#AF0305] px-2.5 py-0.5 font-display text-xs font-black tracking-widest uppercase text-[#F3EFE6]">
                  {getSportLabel(selected.sport, locale)}
                </span>
                <SportMark sport={selected.sport} className="h-6 w-6 text-[#F3EFE6]" />
              </div>

              <h2 className="mt-3 font-display text-3xl font-black italic uppercase text-[#F3EFE6]">
                {pick(selected.title_fr, selected.title_en)}
              </h2>

              <div className="mt-4 space-y-3 border-t border-[#262523] pt-4 text-sm">
                <div>
                  <div className="font-display text-xs font-bold tracking-widest uppercase text-[#AF0305]">
                    {pick("Horaires", "Times")}
                  </div>
                  <p className="mt-1 text-[#F3EFE6]">
                    {pick(selected.times_fr, selected.times_en)}
                  </p>
                </div>

                <div>
                  <div className="font-display text-xs font-bold tracking-widest uppercase text-[#AF0305]">
                    {pick("Règles du spot", "Spot Rules")}
                  </div>
                  <p className="mt-1 text-[#A8A298]">
                    {pick(selected.rules_fr, selected.rules_en)}
                  </p>
                </div>
              </div>
            </div>

            {/* Mobile quick hotspot selector list */}
            <div className="space-y-2">
              {CAMPUS_HOTSPOTS.map((spot, idx) => (
                <button
                  key={spot.id}
                  type="button"
                  onClick={() => setSelected(spot)}
                  className={`flex w-full items-center justify-between border px-3.5 py-2.5 text-left text-xs font-semibold transition-colors ${
                    selected.id === spot.id
                      ? "border-[#AF0305] bg-[#AF0305]/15 text-[#F3EFE6]"
                      : "border-[#262523] bg-[#0B0B0C] text-[#A8A298] hover:text-[#F3EFE6]"
                  }`}
                >
                  <span className="flex items-center gap-2">
                    <TriangleBullet className="h-2 w-2 text-[#AF0305]" />
                    <span>0{idx + 1}. {pick(spot.title_fr, spot.title_en)}</span>
                  </span>
                </button>
              ))}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
