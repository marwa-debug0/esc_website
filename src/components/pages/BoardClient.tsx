"use client";

import { useEffect, useState } from "react";
import type { BoardMember } from "@/lib/types";
import { useLanguage } from "@/lib/i18n/context";
import { isItemVisible } from "@/lib/data/repository";
import { readDemoStore } from "@/lib/data/demo-store";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { PageHero } from "@/components/ui/PageHero";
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
          "9 cartes collector pour présenter celles et ceux qui font tourner le club chaque semaine. Touche une carte pour la retourner.",
          "9 collectible player cards for the students running ESC every week. Tap any card to flip."
        )}
        stamp="9 MEMBERS"
      />

      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 sm:py-16">
        <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
          {members.map((member, idx) => (
            <div key={member.id} className={idx % 3 === 1 ? "lg:translate-y-4" : ""}>
              <CollectiblePlayerCard member={member} />
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
