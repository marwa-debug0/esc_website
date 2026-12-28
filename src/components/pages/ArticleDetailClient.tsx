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
import { AddToCalendarButton } from "@/components/ui/AddToCalendarButton";
import { SportMark, TornCutoutPhoto, TriangleBullet } from "@/components/ui/Marks";

export function ArticleDetailClient({
  eventId,
  initialEvent,
}: {
  eventId: string;
  initialEvent: ClubEvent | null;
}) {
  const { locale, pick } = useLanguage();
  const [event, setEvent] = useState<ClubEvent | null>(initialEvent);

  useEffect(() => {
    if (isSupabaseConfigured()) return;
    const demo = readDemoStore();
    const found = demo.club_events.find((e) => e.id === eventId);
    if (found && isItemVisible(found, { isEvent: true })) {
      setEvent(found);
    } else {
      setEvent(null);
    }
  }, [eventId]);

  if (!event) {
    return (
      <section className="mx-auto max-w-3xl px-4 py-20 text-center">
        <h1 className="font-display text-4xl font-black uppercase text-[#F3EFE6]">
          {pick("Article introuvable", "Article not found")}
        </h1>
        <Link
          href="/articles"
          className="mt-6 inline-block rounded-full bg-[#AF0305] px-6 py-2.5 text-xs font-semibold uppercase tracking-wider text-white"
        >
          {pick("← Retour aux articles", "← Back to articles")}
        </Link>
      </section>
    );
  }

  const badge = computeEventBadge(event);
  const articleBody = pick(
    event.article_fr || event.description_fr,
    event.article_en || event.description_en
  );

  // Combine cover + extra editor-uploaded photos without duplicates
  const allPhotos = Array.from(
    new Set(
      [event.image_url, ...(event.article_photos || [])].filter(
        (u): u is string => Boolean(u && u.trim())
      )
    )
  );

  const formattedDate = event.starts_at ? formatEventDate(event.starts_at, locale) : "";

  return (
    <article className="overflow-hidden rounded-[12px] border border-black/30 bg-[#0C1013] pb-20 shadow-[0_24px_60px_rgba(0,0,0,0.4)]">
      {/* Top Editorial Header */}
      <header className="border-b border-[#262523] bg-[#141416] pt-12 pb-10">
        <div className="mx-auto max-w-4xl px-5 sm:px-8">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <Link
              href="/articles"
              className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#A8A298] hover:text-[#F3EFE6]"
            >
              ← {pick("Tous les articles", "All articles")}
            </Link>
            <AddToCalendarButton
              event={{
                uid: `event-${event.id}`,
                title: pick(event.title_fr, event.title_en),
                description: pick(event.description_fr, event.description_en),
                location: pick(event.location_fr, event.location_en),
                startIso: event.starts_at,
                endIso: event.ends_at,
                url: `/articles/${event.id}`,
              }}
            />
          </div>

          <div className="mt-6 flex flex-wrap items-center gap-3">
            <span className="rounded-full bg-[#AF0305] px-3 py-0.5 font-display text-xs font-black uppercase tracking-widest text-white">
              {badge.toUpperCase()}
            </span>
            <span className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#F3EFE6]">
              <SportMark sport={event.sport} className="h-4 w-4 text-[#AF0305]" />
              {getSportLabel(event.sport, locale)}
            </span>
            <span className="text-xs text-[#A8A298]">•</span>
            <span className="text-xs text-[#A8A298]">
              {pick(event.location_fr, event.location_en)}
            </span>
          </div>

          <h1 className="mt-4 font-display text-4xl font-extrabold uppercase leading-[0.94] text-[#F3EFE6] sm:text-6xl">
            {pick(event.title_fr, event.title_en)}
          </h1>

          <div className="mt-5 flex flex-wrap items-center gap-4 text-xs text-[#A8A298]">
            {formattedDate && <span>{formattedDate}</span>}
            {event.author_name && (
              <span className="flex items-center gap-1.5 font-semibold text-[#F3EFE6]">
                <TriangleBullet className="h-2 w-2 text-[#AF0305]" />
                {pick("Par", "By")} {event.author_name}
              </span>
            )}
          </div>
        </div>
      </header>

      {/* Main Article Body + Photos */}
      <div className="mx-auto max-w-4xl px-5 pt-10 sm:px-8 space-y-12">
        {allPhotos[0] && (
          <div className="overflow-hidden rounded-2xl border border-[#262523]">
            <img
              src={allPhotos[0]}
              alt={pick(event.title_fr, event.title_en)}
              className="max-h-[480px] w-full object-cover"
            />
          </div>
        )}

        <div className="space-y-4">
          <p className="border-l-4 border-[#AF0305] pl-4 text-lg font-medium leading-relaxed text-[#F3EFE6]">
            {pick(event.description_fr, event.description_en)}
          </p>

          <div className="whitespace-pre-line text-base leading-relaxed text-[#E6E1D6]/90">
            {articleBody}
          </div>
        </div>

        {/* Photo Gallery for this Event */}
        <section aria-labelledby="heading-event-photos" className="border-t border-[#262523] pt-10">
          <h2
            id="heading-event-photos"
            className="flex items-center gap-2 font-display text-3xl font-extrabold uppercase text-[#F3EFE6]"
          >
            <TriangleBullet className="h-3 w-3 text-[#AF0305]" />
            {pick("Photos de l'événement", "Event Photos")} ({allPhotos.length})
          </h2>

          {allPhotos.length === 0 ? (
            <div className="mt-6 max-w-md">
              <TornCutoutPhoto
                imageUrl={null}
                alt={pick(event.title_fr, event.title_en)}
                label={pick("Ajoutez des photos depuis /admin", "Add photos from /admin")}
              />
            </div>
          ) : (
            <div className="mt-6 grid gap-6 sm:grid-cols-2">
              {allPhotos.map((url, idx) => (
                <div key={`${url.slice(0, 24)}-${idx}`} className="overflow-hidden rounded-xl border border-[#262523] bg-[#141416]">
                  <img
                    src={url}
                    alt={`${pick(event.title_fr, event.title_en)} — ${idx + 1}`}
                    loading="lazy"
                    className="aspect-[4/3] w-full object-cover"
                  />
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </article>
  );
}
