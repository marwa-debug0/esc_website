"use client";

import { useState } from "react";
import type { WrappedSlide } from "@/lib/data/wrapped-server";
import { useLanguage } from "@/lib/i18n/context";
import { PageHero } from "@/components/ui/PageHero";
import { EagleMark } from "@/components/ui/Marks";

export function WrappedClient({
  year,
  isPublished,
  slides,
}: {
  year: number;
  isPublished: boolean;
  slides: WrappedSlide[];
}) {
  const { locale, pick } = useLanguage();
  const [index, setIndex] = useState(0);

  if (!isPublished || slides.length === 0) {
    return (
      <div>
        <PageHero
          eyebrow={`ESC WRAPPED ${year}`}
          title={pick(`Rétrospective ${year}`, `${year} Wrapped`)}
          subtitle={pick(
            "Un résumé visuel généré uniquement à partir des vraies données enregistrées cette année.",
            "A story-style recap built strictly from real club data recorded this year."
          )}
          stamp={`WRAPPED ${year}`}
        />
        <section className="mx-auto max-w-3xl px-4 py-16 text-center">
          <div className="border-2 border-dashed border-[#262523] bg-[#141416] p-10 space-y-3">
            <EagleMark className="mx-auto h-10 w-12 opacity-70" />
            <h2 className="font-display text-3xl font-black uppercase text-[#F3EFE6]">
              {pick(`ESC Wrapped ${year} arrive bientôt`, `ESC Wrapped ${year} is coming soon`)}
            </h2>
            <p className="text-sm text-[#A8A298]">
              {pick(
                "Cette édition n'est pas encore publiée ou ne contient pas encore assez de données vérifiées.",
                "This edition hasn't been published yet or doesn't have recorded data yet."
              )}
            </p>
          </div>
        </section>
      </div>
    );
  }

  const slide = slides[index] ?? slides[0];
  const label = locale === "fr" ? slide.label_fr : slide.label_en;
  const sub = locale === "fr" ? slide.sub_fr : slide.sub_en;
  const imgHref = `/api/wrapped/image?year=${year}&label=${encodeURIComponent(label)}&value=${encodeURIComponent(slide.value)}&sub=${encodeURIComponent(sub)}`;

  return (
    <div>
      <PageHero
        eyebrow={`ESC WRAPPED ${year}`}
        title={pick(`Rétrospective ${year}`, `${year} Wrapped`)}
        subtitle={pick("Glisse ou clique pour parcourir l'année du club.", "Swipe or tap through the club's year.")}
        stamp={`WRAPPED ${year}`}
      />

      <section className="mx-auto max-w-lg px-4 py-12 space-y-6">
        {/* Progress pills */}
        <div className="flex gap-1.5">
          {slides.map((s, i) => (
            <button
              key={s.id}
              type="button"
              onClick={() => setIndex(i)}
              aria-label={`Slide ${i + 1}`}
              className={`h-1.5 flex-1 transition-colors ${i <= index ? "bg-[#AF0305]" : "bg-[#262523]"}`}
            />
          ))}
        </div>

        {/* Story card */}
        <div className="flex min-h-[480px] flex-col justify-between border-2 border-[#AF0305] bg-[#0B0B0C] p-8">
          <div className="flex items-center justify-between text-xs font-bold uppercase tracking-widest text-[#AF0305]">
            <span>ESC WRAPPED {year}</span>
            <span>
              {index + 1} / {slides.length}
            </span>
          </div>

          <div className="space-y-4 py-10">
            <div className="text-xs font-bold uppercase tracking-[0.2em] text-[#A8A298]">{label}</div>
            <div className="font-display text-6xl font-black uppercase leading-none text-[#F3EFE6] sm:text-7xl">
              {slide.value}
            </div>
            <div className="h-1 w-20 bg-[#AF0305]" />
            <p className="text-base text-[#E6E1D6]/85">{sub}</p>
          </div>

          <div className="flex items-center justify-between gap-2">
            <button
              type="button"
              onClick={() => setIndex((i) => Math.max(0, i - 1))}
              disabled={index === 0}
              className="border border-[#262523] px-4 py-2 text-xs font-bold uppercase text-[#F3EFE6] disabled:opacity-40"
            >
              ← {pick("Précédent", "Prev")}
            </button>
            <button
              type="button"
              onClick={() => setIndex((i) => Math.min(slides.length - 1, i + 1))}
              disabled={index === slides.length - 1}
              className="bg-[#AF0305] px-4 py-2 text-xs font-bold uppercase text-white disabled:opacity-40"
            >
              {pick("Suivant", "Next")} →
            </button>
          </div>
        </div>

        <a
          href={imgHref}
          download={`esc-wrapped-${year}-${slide.id}.png`}
          className="block w-full rounded-full border-2 border-[#F3EFE6] py-3 text-center font-display text-sm font-black uppercase tracking-wider text-[#F3EFE6] hover:bg-[#F3EFE6] hover:text-[#0B0B0C]"
        >
          {pick("Télécharger / Partager (1080×1920)", "Download / Share Story (1080×1920)")}
        </a>
      </section>
    </div>
  );
}
