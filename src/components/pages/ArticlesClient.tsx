"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import type { ClubEvent } from "@/lib/types";
import { useLanguage } from "@/lib/i18n/context";
import { getSportLabel } from "@/lib/i18n/dictionary";
import { computeEventBadge, isItemVisible } from "@/lib/data/repository";
import { formatEventDate } from "@/lib/format-date";
import { readDemoStore } from "@/lib/data/demo-store";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { PageHero } from "@/components/ui/PageHero";
import { AddToCalendarButton } from "@/components/ui/AddToCalendarButton";
import { SportMark, TornCutoutPhoto, TriangleBullet } from "@/components/ui/Marks";

export function ArticlesClient({ initialEvents }: { initialEvents: ClubEvent[] }) {
  const { locale, pick } = useLanguage();
  const [events, setEvents] = useState(initialEvents);

  useEffect(() => {
    if (isSupabaseConfigured()) return;
    const demo = readDemoStore();
    setEvents(demo.club_events.filter((e) => isItemVisible(e, { isEvent: true })));
  }, []);

  return (
    <div>
      <PageHero
        eyebrow={pick("RÉCITS & PHOTOS", "STORIES & PHOTOS")}
        title={pick("Articles & Événements", "Articles & Events")}
        subtitle={pick(
          "Cliquez sur n'importe quel événement pour lire l'article rédigé par nos éditeurs et parcourir les photos du terrain.",
          "Click any event to read the story written by our editors and browse court photos."
        )}
        stamp="ESC PRESS"
      />

      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 sm:py-16">
        {events.length === 0 ? (
          <div className="border border-dashed border-[#262523] bg-[#141416] p-8 text-sm text-[#A8A298]">
            {pick(
              "Aucun événement ou article publié pour le moment.",
              "No events or articles published yet."
            )}
          </div>
        ) : (
        <div className="grid gap-10 md:grid-cols-2">
          {events.map((ev, idx) => {
            const badge = computeEventBadge(ev);
            const photoCount =
              (ev.article_photos?.length || 0) + (ev.image_url ? 1 : 0);

            return (
              <Link
                key={ev.id}
                href={`/articles/${ev.id}`}
                className="group grid gap-5 border-2 border-[#262523] bg-[#151517] p-5 transition-colors hover:border-[#AF0305] sm:grid-cols-12"
              >
                <div className="sm:col-span-5">
                  <TornCutoutPhoto
                    imageUrl={ev.image_url || ev.article_photos?.[0] || null}
                    alt={pick(ev.title_fr, ev.title_en)}
                    label={getSportLabel(ev.sport, locale)}
                    backing={idx % 2 === 0 ? "red" : "paper"}
                    rotateClass={idx % 2 === 0 ? "-rotate-2" : "rotate-2"}
                    clipVariant={idx % 2 === 0 ? "a" : "b"}
                  />
                </div>

                <div className="flex flex-col justify-between space-y-3 sm:col-span-7">
                  <div>
                    <div className="flex items-center justify-between gap-2 text-xs">
                      <span className="inline-flex items-center gap-1.5 rounded-full bg-[#AF0305] px-2.5 py-0.5 font-display text-[11px] font-black uppercase tracking-wider text-white">
                        {badge.toUpperCase()}
                      </span>
                      <span className="flex items-center gap-1 uppercase text-[#A8A298]">
                        <SportMark sport={ev.sport} className="h-4 w-4 text-[#AF0305]" />
                        {getSportLabel(ev.sport, locale)}
                      </span>
                    </div>

                    <h2 className="mt-3 font-display text-2xl font-black uppercase leading-tight text-[#F3EFE6] group-hover:text-[#AF0305]">
                      {pick(ev.title_fr, ev.title_en)}
                    </h2>

                    <p className="mt-2 line-clamp-3 text-xs leading-relaxed text-[#A8A298]">
                      {pick(
                        ev.article_fr || ev.description_fr,
                        ev.article_en || ev.description_en
                      )}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#262523] pt-3 text-xs font-semibold">
                    <span className="text-[#A8A298]">
                      {ev.starts_at ? formatEventDate(ev.starts_at, locale) : `${photoCount} ${pick("photo(s)", "photo(s)")}`}
                    </span>
                    <div className="flex items-center gap-2">
                      <AddToCalendarButton
                        compact
                        event={{
                          uid: `event-${ev.id}`,
                          title: pick(ev.title_fr, ev.title_en),
                          description: pick(ev.description_fr, ev.description_en),
                          location: pick(ev.location_fr, ev.location_en),
                          startIso: ev.starts_at,
                          endIso: ev.ends_at,
                          url: `/articles/${ev.id}`,
                        }}
                      />
                      <span className="inline-flex items-center gap-1 uppercase tracking-wider text-[#F3EFE6] group-hover:text-[#AF0305]">
                        <TriangleBullet className="h-2 w-2 text-[#AF0305]" />
                        {pick("Lire →", "Read →")}
                      </span>
                    </div>
                  </div>
                </div>
              </Link>
            );
          })}
        </div>
        )}
      </section>
    </div>
  );
}
