"use client";

import { useEffect, useState } from "react";
import type { HallOfFameEntry } from "@/lib/types";
import { useLanguage } from "@/lib/i18n/context";
import { getSportLabel } from "@/lib/i18n/dictionary";
import { isItemVisible } from "@/lib/data/repository";
import { readDemoStore } from "@/lib/data/demo-store";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { PageHero } from "@/components/ui/PageHero";
import { SportMark, TriangleBullet } from "@/components/ui/Marks";

export function HallOfFameClient({
  initialEntries,
}: {
  initialEntries: HallOfFameEntry[];
}) {
  const { locale, pick } = useLanguage();
  const [entries, setEntries] = useState(initialEntries);

  useEffect(() => {
    if (isSupabaseConfigured()) return;
    const demo = readDemoStore();
    setEntries(
      demo.hall_of_fame
        .filter((e) => isItemVisible(e))
        .sort((a, b) => a.year.localeCompare(b.year))
    );
  }, []);

  const trophies = entries.filter((e) => e.category === "trophy");

  return (
    <div>
      <PageHero
        eyebrow="2020 — 2026"
        title={pick("Palmarès & Histoire", "Hall of Fame")}
        subtitle={pick(
          "Depuis 2020, chaque génération ajoute sa pierre à l'édifice d'ENSIAS Sports Club.",
          "Since 2020, every ENSIAS class leaves its mark on the club's story."
        )}
        stamp="SINCE 2020"
      />

      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 sm:py-16 space-y-16">
        {entries.length === 0 ? (
          <div className="border border-dashed border-[#262523] bg-[#141416] p-8 text-sm text-[#A8A298]">
            {pick(
              "Le palmarès officiel est en cours de mise à jour.",
              "Official club trophies and milestones are being updated."
            )}
          </div>
        ) : (
          <>
            {/* Trophy Room */}
            {trophies.length > 0 && (
              <div>
                <h2 className="flex items-center gap-2 font-display text-3xl font-black italic uppercase text-[#F3EFE6]">
                  <TriangleBullet className="h-3 w-3 text-[#AF0305]" />
                  {pick("Salle des Trophées", "Trophy Room")}
                </h2>

                <div className="mt-6 grid gap-6 md:grid-cols-2">
                  {trophies.map((item) => (
                    <article
                      key={item.id}
                      className="clip-triangle-corner border-2 border-[#262523] bg-[#151517] p-6"
                    >
                      <div className="flex items-center justify-between">
                        <span className="bg-[#AF0305] px-2.5 py-0.5 font-display text-sm font-black italic text-[#F3EFE6]">
                          {item.year}
                        </span>
                        <span className="flex items-center gap-1.5 text-xs uppercase tracking-wider text-[#A8A298]">
                          <SportMark sport={item.sport} className="h-4 w-4 text-[#AF0305]" />
                          {getSportLabel(item.sport, locale)}
                        </span>
                      </div>
                      <h3 className="mt-3 font-display text-2xl font-black uppercase text-[#F3EFE6]">
                        {pick(item.title_fr, item.title_en)}
                      </h3>
                      <p className="mt-2 text-sm text-[#A8A298]">
                        {pick(item.detail_fr, item.detail_en)}
                      </p>
                    </article>
                  ))}
                </div>
              </div>
            )}

            {/* Timeline 2020 to Now */}
            <div>
              <h2 className="flex items-center gap-2 font-display text-3xl font-black italic uppercase text-[#F3EFE6]">
                <TriangleBullet className="h-3 w-3 text-[#AF0305]" />
                {pick("Chronologie 2020 → Aujourd'hui", "Timeline 2020 → Now")}
              </h2>

              <div className="mt-8 border-l-2 border-[#AF0305] pl-6 space-y-8">
                {entries.map((entry) => (
                  <div key={entry.id} className="relative">
                    <span
                      aria-hidden="true"
                      className="absolute -left-[33px] top-1.5 flex h-4 w-4 items-center justify-center bg-[#0B0B0C]"
                    >
                      <TriangleBullet className="h-3 w-3 text-[#AF0305]" />
                    </span>
                    <div className="font-display text-2xl font-black italic text-[#AF0305]">
                      {entry.year}
                    </div>
                    <h3 className="font-display text-2xl font-bold uppercase text-[#F3EFE6]">
                      {pick(entry.title_fr, entry.title_en)}
                    </h3>
                    <p className="mt-1 max-w-2xl text-sm text-[#A8A298]">
                      {pick(entry.detail_fr, entry.detail_en)}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </>
        )}
      </section>
    </div>
  );
}
