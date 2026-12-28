"use client";

import { useEffect, useState } from "react";
import type { BoardMember } from "@/lib/types";
import { useLanguage } from "@/lib/i18n/context";
import { CLUB_LINKS, toMailtoHref } from "@/lib/club-links";
import { isItemVisible } from "@/lib/data/repository";
import { readDemoStore } from "@/lib/data/demo-store";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { PageHero } from "@/components/ui/PageHero";
import { TriangleBullet } from "@/components/ui/Marks";
import { CollectiblePlayerCard } from "@/components/board/CollectiblePlayerCard";

export function BoardClient({ initialMembers }: { initialMembers: BoardMember[] }) {
  const { pick } = useLanguage();
  const [members, setMembers] = useState(initialMembers);

  useEffect(() => {
    if (isSupabaseConfigured()) return;
    const demo = readDemoStore();
    setMembers(
      demo.board_members
        .filter((b) => isItemVisible(b))
        .sort((a, b) => a.sort_order - b.sort_order)
    );
  }, []);

  return (
    <div>
      <PageHero
        eyebrow={pick("ÉQUIPE DIRIGEANTE", "EXECUTIVE BOARD")}
        title={pick("Le Bureau ESC", "Meet the Board")}
        subtitle={pick(
          "Les étudiantes et étudiants qui font tourner ENSIAS Sports Club chaque semaine.",
          "The students running ENSIAS Sports Club every week."
        )}
        stamp="ENSIAS T3ICH"
      />

      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 sm:py-16 space-y-14">
        {members.length > 0 ? (
          <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
            {members.map((member, idx) => (
              <div key={member.id} className={idx % 3 === 1 ? "lg:translate-y-4" : ""}>
                <CollectiblePlayerCard member={member} />
              </div>
            ))}
          </div>
        ) : (
          <div className="border border-dashed border-[#262523] bg-[#141416] p-8 text-sm text-[#A8A298]">
            {pick(
              "Les fiches des membres du bureau seront publiées prochainement.",
              "Executive board member cards will be published soon."
            )}
          </div>
        )}

        {/* Bureau Email & LinkedIn Section */}
        <div className="border-2 border-[#AF0305] bg-[#151517] p-6 sm:p-8 flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
          <div className="space-y-2">
            <div className="flex items-center gap-2 font-display text-xs font-extrabold tracking-[0.22em] uppercase text-[#AF0305]">
              <TriangleBullet className="h-2.5 w-2.5" />
              <span>{pick("LIENS DIRECTS DU BUREAU", "BOARD CONTACT & SOCIALS")}</span>
            </div>
            <h2 className="font-display text-3xl font-black italic uppercase text-[#F3EFE6]">
              {pick("Écrire au Bureau ou suivre ESC sur LinkedIn", "Email the Board or connect on LinkedIn")}
            </h2>
            <p className="max-w-xl text-xs leading-relaxed text-[#A8A298]">
              {pick(
                "Pour un partenariat, une question administrative ou contacter les responsables, retrouve notre boîte mail officielle et la page LinkedIn du club.",
                "For partnerships, campus coordination, or contacting board leads, reach out by official club email or follow ENSIAS Sports Club on LinkedIn."
              )}
            </p>
          </div>

          <div className="flex flex-wrap gap-3 shrink-0">
            <a
              href={toMailtoHref(CLUB_LINKS.clubEmail)}
              className="border border-[#262523] bg-[#0B0B0C] px-4 py-3 text-xs font-bold uppercase tracking-wider text-[#F3EFE6] hover:border-[#AF0305]"
            >
              {pick("Email", "Email")}: {CLUB_LINKS.clubEmail}
            </a>
            <a
              href={CLUB_LINKS.linkedin}
              target="_blank"
              rel="noopener noreferrer"
              className="bg-[#AF0305] px-5 py-3 font-display text-sm font-black uppercase tracking-wider text-[#F3EFE6] hover:bg-[#D61F22]"
            >
              LinkedIn ENSIAS Sports Club ↗
            </a>
          </div>
        </div>
      </section>
    </div>
  );
}
