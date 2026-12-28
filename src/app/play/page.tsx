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
      />

      <section className="px-5 py-12 sm:px-10 sm:py-16 space-y-10">
        {/* Quiz CTA Banner */}
        <div className="flex flex-wrap items-center justify-between gap-4 rounded-[12px] border-2 border-[#E02722] bg-[#14181D] p-6 sm:p-8 shadow-[6px_6px_0_#E02722]">
          <div>
            <span className="font-display text-xs font-extrabold tracking-[0.22em] uppercase text-[#E02722]">
              {pick("QUIZ INTERACTIF", "INTERACTIVE QUIZ")}
            </span>
            <h2 className="mt-1 font-anton text-3xl uppercase leading-none text-[#F4F0E8] sm:text-5xl">
              {pick("Quel sport te correspond ?", "Which sport suits you?")}
            </h2>
          </div>
          <Link
            href="/quiz"
            className="rounded-full bg-[#E02722] px-7 py-3 font-display text-sm font-black uppercase tracking-[0.14em] text-[#F4F0E8] transition-colors hover:bg-[#F4F0E8] hover:text-[#0C1013]"
          >
            {pick("Faire le quiz →", "Take the quiz →")}
          </Link>
        </div>

        <div className="grid gap-6 md:grid-cols-2">
          {SPORTS_META.map((sp, idx) => (
            <article
              id={sp.key}
              key={sp.key}
              className="group flex flex-col overflow-hidden rounded-[12px] border border-[#F4F0E8]/15 bg-[#14181D] transition-colors hover:border-[#E02722]"
            >
              {/* Photo Banner Header (shows real photo if available, clean red-accent dark slot otherwise) */}
              <Link href={`/play/${sp.key}`} className="relative block h-44 w-full overflow-hidden border-b border-[#F4F0E8]/10 bg-[#0C1013]">
                {sp.banner_url ? (
                  <>
                    <img
                      src={sp.banner_url}
                      alt={pick(sp.name_fr, sp.name_en)}
                      className={`h-full w-full object-cover ${sp.banner_position || "object-center"} transition-transform duration-500 group-hover:scale-105`}
                    />
                    <div
                      aria-hidden="true"
                      className="absolute inset-0 bg-gradient-to-t from-[#14181D] via-[#14181D]/30 to-transparent"
                    />
                  </>
                ) : (
                  <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-[#14181D] via-[#0C1013] to-[#2A0B0B]">
                    <SportMark sport={sp.key} className="h-24 w-24 text-[#E02722]/90 transition-transform duration-300 group-hover:scale-110" />
                  </div>
                )}

                <div className="absolute top-3 left-3 flex h-14 w-14 items-center justify-center rounded-[10px] bg-[#E02722] text-[#F4F0E8] shadow-lg">
                  <SportMark sport={sp.key} className="h-9 w-9" />
                </div>

                {sp.has_school_teams && (
                  <span className="absolute top-3 right-3 rounded-full bg-[#0C1013]/85 px-3 py-1 font-display text-[11px] font-bold tracking-widest uppercase text-[#F4F0E8] border border-[#F4F0E8]/20">
                    {pick("Équipes École", "School Teams")}
                  </span>
                )}

                <span className="absolute bottom-2 right-3 font-anton text-5xl leading-none text-[#F4F0E8]/10 select-none">
                  0{idx + 1}
                </span>
              </Link>

              <div className="flex flex-1 flex-col justify-between p-6">
                <Link href={`/play/${sp.key}`} className="block space-y-3">
                  <div>
                    <h2 className="font-anton text-4xl uppercase leading-none text-[#F4F0E8] transition-colors group-hover:text-[#E02722]">
                      {pick(sp.name_fr, sp.name_en)}
                    </h2>
                    <div className="mt-1.5 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#F4F0E8]/65">
                      <TriangleBullet className="h-2 w-2 text-[#E02722]" />
                      <span>{pick(sp.spot_fr, sp.spot_en)}</span>
                    </div>
                  </div>

                  <p className="text-sm leading-relaxed text-[#F4F0E8]/85">
                    {pick(sp.vibe_fr, sp.vibe_en)}
                  </p>

                  <div className="border-l-2 border-[#E02722] pl-3 text-xs leading-relaxed text-[#F4F0E8]/65">
                    <strong className="uppercase tracking-wider text-[#F4F0E8]">
                      {pick("Règles rapides :", "Quick rules:")}{" "}
                    </strong>
                    {pick(sp.rules_fr, sp.rules_en)}
                  </div>
                </Link>

                <div className="mt-6 flex flex-wrap items-center gap-3">
                  <Link
                    href={`/play/${sp.key}`}
                    className="rounded-full bg-[#E02722] px-5 py-2.5 font-display text-xs font-black tracking-[0.14em] uppercase text-[#F4F0E8] transition-colors hover:bg-[#F4F0E8] hover:text-[#0C1013]"
                  >
                    {pick("Voir l'espace sport →", "Open sport hub →")}
                  </Link>
                  <Link
                    href={`/join?sport=${sp.key}`}
                    className="rounded-full border border-[#F4F0E8]/30 px-5 py-2.5 font-display text-xs font-bold tracking-[0.14em] uppercase text-[#F4F0E8] transition-colors hover:border-[#E02722] hover:bg-[#E02722]"
                  >
                    {pick("Rejoindre", "Join")}
                  </Link>
                </div>
              </div>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
}
