"use client";

import Link from "next/link";
import { SPORTS_META } from "@/data/seed";
import { useLanguage } from "@/lib/i18n/context";
import { PageHero } from "@/components/ui/PageHero";
import { SportMark, TriangleBullet } from "@/components/ui/Marks";

export default function PlayPage() {
  const { pick } = useLanguage();

  return (
    <div>
      <PageHero
        eyebrow={pick("8 DISCIPLINES", "8 ACTIVITIES")}
        title={pick("Jouer à l'ENSIAS", "Play at ENSIAS")}
        subtitle={pick(
          "Cliquez sur une discipline pour ouvrir sa page dédiée : équipes, cartes joueurs, événements, créneaux et résultats.",
          "Click any sport to open its dedicated hub: teams, player cards, events, schedule, and results."
        )}
        stamp="ENSIAS T3ICH"
      />

      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 sm:py-16 space-y-10">
        {/* Quiz CTA Banner */}
        <div className="flex flex-wrap items-center justify-between gap-4 border-2 border-[#AF0305] bg-[#151517] p-6">
          <div>
            <span className="font-display text-xs font-extrabold tracking-[0.2em] uppercase text-[#AF0305]">
              {pick("5 QUESTIONS RAPIDES", "5 QUICK QUESTIONS")}
            </span>
            <h2 className="mt-1 font-display text-3xl font-black italic uppercase text-[#F3EFE6]">
              {pick("Quel sport te correspond ?", "Which sport suits you?")}
            </h2>
          </div>
          <Link
            href="/quiz"
            className="rounded-full bg-[#AF0305] px-6 py-3 font-display text-sm font-black uppercase tracking-wider text-white hover:bg-[#D61F22]"
          >
            {pick("Faire le quiz →", "Take the quiz →")}
          </Link>
        </div>

        <div className="grid gap-6 md:grid-cols-2">
          {SPORTS_META.map((sp, idx) => (
            <article
              id={sp.key}
              key={sp.key}
              className={`group clip-triangle-corner relative border-2 border-[#262523] bg-[#151517] p-6 transition-all hover:-translate-y-1 hover:border-[#AF0305] ${
                idx % 2 === 1 ? "md:translate-y-3" : ""
              }`}
            >
              <Link href={`/play/${sp.key}`} className="block">
                <div className="flex items-start justify-between gap-4 border-b border-[#262523] pb-4">
                  <div className="flex items-center gap-3.5">
                    <div
                      className="clip-triangle-corner flex h-12 w-12 items-center justify-center text-[#F3EFE6]"
                      style={{ backgroundColor: sp.tag_color }}
                    >
                      <SportMark sport={sp.key} className="h-7 w-7" />
                    </div>
                    <div>
                      <h2 className="font-display text-3xl font-black italic uppercase text-[#F3EFE6] group-hover:text-[#AF0305]">
                        {pick(sp.name_fr, sp.name_en)}
                      </h2>
                      <div className="flex items-center gap-1.5 text-xs text-[#A8A298]">
                        <TriangleBullet className="h-2 w-2 text-[#AF0305]" />
                        <span>{pick(sp.spot_fr, sp.spot_en)}</span>
                      </div>
                    </div>
                  </div>

                  {sp.has_school_teams && (
                    <span className="border border-[#F3EFE6]/30 bg-[#0B0B0C] px-2.5 py-1 font-display text-[10px] font-bold tracking-widest uppercase text-[#F3EFE6]">
                      {pick("Équipes École", "School Teams")}
                    </span>
                  )}
                </div>

                <p className="mt-4 text-sm leading-relaxed text-[#F3EFE6]/90">
                  {pick(sp.vibe_fr, sp.vibe_en)}
                </p>

                <div className="mt-4 border-l-2 border-[#262523] pl-3 text-xs leading-relaxed text-[#A8A298]">
                  <strong className="uppercase tracking-wider text-[#F3EFE6]">
                    {pick("Règles rapides :", "Quick rules:")}{" "}
                  </strong>
                  {pick(sp.rules_fr, sp.rules_en)}
                </div>
              </Link>

              <div className="mt-6 flex flex-wrap items-center gap-3">
                <Link
                  href={`/play/${sp.key}`}
                  className="bg-[#AF0305] px-4 py-2 font-display text-xs font-black tracking-wider uppercase text-[#F3EFE6] hover:bg-[#D61F22]"
                >
                  {pick("Voir l'espace sport →", "Open sport hub →")}
                </Link>
                <Link
                  href={`/join?sport=${sp.key}`}
                  className="border border-[#262523] px-4 py-2 font-display text-xs font-bold tracking-wider uppercase text-[#F3EFE6] hover:border-[#AF0305]"
                >
                  {pick("Rejoindre", "Join")}
                </Link>
              </div>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
}
