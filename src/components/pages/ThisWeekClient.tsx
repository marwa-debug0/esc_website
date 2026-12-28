"use client";

import { useEffect, useState } from "react";
import type { SportKey, WeeklySlot } from "@/lib/types";
import { SPORTS_META } from "@/data/seed";
import { useLanguage } from "@/lib/i18n/context";
import { getSportLabel } from "@/lib/i18n/dictionary";
import { isItemVisible } from "@/lib/data/repository";
import { readDemoStore } from "@/lib/data/demo-store";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { PageHero } from "@/components/ui/PageHero";
import { AddToCalendarButton } from "@/components/ui/AddToCalendarButton";
import { SportMark, TriangleBullet } from "@/components/ui/Marks";

const DAYS_FR = ["Lundi", "Mardi", "Mercredi", "Jeudi", "Vendredi", "Samedi", "Dimanche"];
const DAYS_EN = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];

export function ThisWeekClient({ initialSlots }: { initialSlots: WeeklySlot[] }) {
  const { locale, pick } = useLanguage();
  const [slots, setSlots] = useState(initialSlots);
  const [sportFilter, setSportFilter] = useState<SportKey | "all">("all");

  useEffect(() => {
    if (isSupabaseConfigured()) return;
    const demo = readDemoStore();
    setSlots(demo.weekly_slots.filter((s) => isItemVisible(s)));
  }, []);

  const colorForSport = (sport: SportKey) =>
    SPORTS_META.find((s) => s.key === sport)?.tag_color ?? "#AF0305";

  const visibleSlots = slots.filter(
    (s) => sportFilter === "all" || s.sport === sportFilter
  );

  return (
    <div>
      <PageHero
        eyebrow={pick("PROGRAMME HEBDO", "WEEKLY BOARD")}
        title={pick("Cette semaine", "This Week")}
        subtitle={pick(
          "Tableau coloré par discipline et mis à jour en moins de 5 minutes depuis le panneau admin.",
          "Color-coded by sport and kept up to date from the admin board."
        )}
        stamp={pick("TERRAINS OUVERTS", "OPEN COURTS")}
      />

      <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6 sm:py-14">
        {/* Filter pills */}
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setSportFilter("all")}
            className={`px-3.5 py-1.5 font-display text-xs font-extrabold tracking-widest uppercase transition-colors ${
              sportFilter === "all"
                ? "bg-[#AF0305] text-[#F3EFE6]"
                : "border border-[#262523] bg-[#151517] text-[#A8A298] hover:text-[#F3EFE6]"
            }`}
          >
            {pick("Tous", "All")}
          </button>
          {SPORTS_META.map((sp) => (
            <button
              key={sp.key}
              type="button"
              onClick={() => setSportFilter(sp.key)}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 font-display text-xs font-extrabold tracking-widest uppercase transition-colors ${
                sportFilter === sp.key
                  ? "text-[#F3EFE6]"
                  : "border border-[#262523] bg-[#151517] text-[#A8A298] hover:text-[#F3EFE6]"
              }`}
              style={
                sportFilter === sp.key ? { backgroundColor: sp.tag_color } : undefined
              }
            >
              <span
                className="h-2 w-2 rounded-full"
                style={{ backgroundColor: sp.tag_color }}
              />
              {pick(sp.name_fr, sp.name_en)}
            </button>
          ))}
        </div>

        {/* Weekly Grid by Day */}
        <div className="mt-8 grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          {DAYS_FR.map((dayFr, dayIdx) => {
            const daySlots = visibleSlots
              .filter((s) => s.day_of_week === dayIdx)
              .sort((a, b) => a.time_start.localeCompare(b.time_start));

            return (
              <div
                key={dayFr}
                className="flex flex-col border-2 border-[#262523] bg-[#151517] p-4"
              >
                <div className="flex items-center justify-between border-b border-[#262523] pb-2.5">
                  <h2 className="font-display text-2xl font-black italic uppercase text-[#F3EFE6]">
                    {pick(dayFr, DAYS_EN[dayIdx])}
                  </h2>
                  <TriangleBullet className="h-2.5 w-2.5 text-[#AF0305]" />
                </div>

                <div className="mt-3 flex-1 space-y-3">
                  {daySlots.length === 0 ? (
                    <p className="py-4 text-xs text-[#A8A298]">
                      {pick("Jeu libre sur le terrain extérieur.", "Open pickup on the outdoor court.")}
                    </p>
                  ) : (
                    daySlots.map((slot) => {
                      const col = colorForSport(slot.sport);
                      return (
                        <article
                          key={slot.id}
                          className="border-l-4 bg-[#0B0B0C] p-3"
                          style={{ borderColor: col }}
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span
                              className="px-2 py-0.5 font-display text-[11px] font-black tracking-wider uppercase text-[#F3EFE6]"
                              style={{ backgroundColor: col }}
                            >
                              {getSportLabel(slot.sport, locale)}
                            </span>
                            <span className="font-display text-sm font-bold text-[#F3EFE6]">
                              {slot.time_start}–{slot.time_end}
                            </span>
                          </div>
                          <h3 className="mt-2 font-display text-lg font-bold uppercase text-[#F3EFE6]">
                            {pick(slot.title_fr, slot.title_en)}
                          </h3>
                          <div className="mt-2 flex flex-wrap items-center justify-between gap-2">
                            <div className="flex items-center gap-1.5 text-xs text-[#A8A298]">
                              <SportMark sport={slot.sport} className="h-3.5 w-3.5" />
                              <span>{pick(slot.location_fr, slot.location_en)}</span>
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
                        </article>
                      );
                    })
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
