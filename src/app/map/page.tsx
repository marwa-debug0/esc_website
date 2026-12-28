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
          "Illustration schématique des spots sportifs de l'ENSIAS. Sélectionne une zone pour afficher son aperçu.",
          "Stylized top-down illustration of ENSIAS sports spots. Select a zone to preview it."
        )}
      />

      <section className="px-5 py-10 sm:px-10 sm:py-16">
        <div className="grid items-start gap-8 lg:grid-cols-12">
          {/* Stylized Top-Down Campus Map */}
          <div className="relative overflow-hidden rounded-[12px] border border-[#F4F0E8]/15 bg-[#14181D] lg:col-span-8">
            <div className="relative aspect-[16/11] w-full">
              <svg
                viewBox="0 0 800 550"
                fill="none"
                aria-label={pick("Plan schématique des terrains ENSIAS", "Stylized ENSIAS campus pitch map")}
                className="h-full w-full"
              >
                {/* Blueprint grid */}
                <rect width="800" height="550" fill="#0C1013" />
                <path
                  d="M0 110H800 M0 220H800 M0 330H800 M0 440H800 M160 0V550 M320 0V550 M480 0V550 M640 0V550"
                  stroke="#1C1B1A"
                  strokeWidth="1"
                />

                {/* 01: Terrain Volleyball */}
                <rect x="75" y="135" width="195" height="150" stroke="#E02722" strokeWidth="2.5" fill="#14181D" />
                <line x1="172" y1="135" x2="172" y2="285" stroke="#F4F0E8" strokeOpacity="0.3" strokeDasharray="5 4" strokeWidth="2" />
                <text x="172" y="162" textAnchor="middle" fill="#A8A298" fontSize="11" fontFamily="sans-serif" letterSpacing="2">
                  VOLLEYBALL
                </text>

                {/* 02: Terrain Basketball */}
                <rect x="295" y="85" width="195" height="155" stroke="#E02722" strokeWidth="2.5" fill="#14181D" />
                <line x1="392" y1="85" x2="392" y2="240" stroke="#F4F0E8" strokeOpacity="0.25" strokeWidth="1.5" />
                <circle cx="392" cy="162" r="28" stroke="#F4F0E8" strokeOpacity="0.25" strokeWidth="1.5" />
                <text x="392" y="112" textAnchor="middle" fill="#A8A298" fontSize="11" fontFamily="sans-serif" letterSpacing="2">
                  BASKETBALL
                </text>

                {/* 03: Terrain Football */}
                <rect x="515" y="85" width="220" height="175" stroke="#E02722" strokeWidth="2.5" fill="#14181D" />
                <line x1="625" y1="85" x2="625" y2="260" stroke="#F4F0E8" strokeOpacity="0.2" strokeWidth="1.5" />
                <circle cx="625" cy="172" r="32" stroke="#F4F0E8" strokeOpacity="0.2" strokeWidth="1.5" />
                <text x="625" y="112" textAnchor="middle" fill="#A8A298" fontSize="11" fontFamily="sans-serif" letterSpacing="2">
                  FOOTBALL
                </text>

                {/* 04: Foyer ENSIAS */}
                <rect x="195" y="345" width="410" height="135" stroke="#E02722" strokeWidth="2.5" fill="#14181D" />
                <text x="400" y="378" textAnchor="middle" fill="#F4F0E8" fontSize="14" fontWeight="700" fontFamily="sans-serif" letterSpacing="3">
                  FOYER
                </text>
                <text x="400" y="458" textAnchor="middle" fill="#A8A298" fontSize="11" fontFamily="sans-serif" letterSpacing="1.2">
                  Ping-Pong • Chess • E-games • Pool
                </text>
              </svg>

              {/* Clickable Hotspots */}
              {CAMPUS_HOTSPOTS.map((spot, index) => {
                const isSelected = selected.id === spot.id;
                const badgeLabel =
                  spot.id === "hs-foyer" ? "FOYER" : getSportLabel(spot.sport, locale);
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
                      className={`flex items-center gap-1.5 rounded-full border-2 px-3 py-1.5 font-display text-xs font-black tracking-wider uppercase shadow-lg ${
                        isSelected
                          ? "border-[#F4F0E8] bg-[#E02722] text-[#F4F0E8]"
                          : "border-[#E02722] bg-[#0C1013] text-[#F4F0E8]"
                      }`}
                    >
                      <span>0{index + 1}</span>
                      <span className="hidden sm:inline">{badgeLabel}</span>
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Selected Hotspot — Reserved Space for Court Photo */}
          <div className="lg:col-span-4 space-y-4">
            <div className="rounded-[12px] border-2 border-[#E02722] bg-[#14181D] p-5 space-y-4">
              <div className="flex items-center justify-between">
                <span className="rounded-full bg-[#E02722] px-3 py-0.5 font-display text-xs font-black tracking-widest uppercase text-[#F4F0E8]">
                  {selected.id === "hs-foyer" ? "FOYER" : getSportLabel(selected.sport, locale)}
                </span>
                <SportMark sport={selected.sport} className="h-6 w-6 text-[#F4F0E8]" />
              </div>

              <h2 className="font-anton text-3xl uppercase leading-none text-[#F4F0E8]">
                {pick(selected.title_fr, selected.title_en)}
              </h2>

              {/* Reserved photo slot for court picture */}
              <div className="flex aspect-[4/3] w-full flex-col items-center justify-center rounded-[10px] border-2 border-dashed border-[#F4F0E8]/25 bg-[#0C1013] p-6 text-center">
                <SportMark sport={selected.sport} className="h-12 w-12 text-[#E02722]/70" />
                <p className="mt-3 font-display text-xs font-extrabold uppercase tracking-[0.2em] text-[#F4F0E8]/60">
                  {pick("Photo du terrain à venir", "Court photo coming soon")}
                </p>
              </div>
            </div>

            {/* Mobile quick hotspot selector list */}
            <div className="space-y-2">
              {CAMPUS_HOTSPOTS.map((spot, idx) => (
                <button
                  key={spot.id}
                  type="button"
                  onClick={() => setSelected(spot)}
                  className={`flex w-full items-center justify-between rounded-[8px] border px-3.5 py-2.5 text-left text-xs font-semibold transition-colors ${
                    selected.id === spot.id
                      ? "border-[#E02722] bg-[#E02722]/15 text-[#F4F0E8]"
                      : "border-[#F4F0E8]/15 bg-[#0C1013] text-[#F4F0E8]/70 hover:text-[#F4F0E8]"
                  }`}
                >
                  <span className="flex items-center gap-2">
                    <TriangleBullet className="h-2 w-2 text-[#E02722]" />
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
