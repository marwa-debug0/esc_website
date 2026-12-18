import { notFound } from "next/navigation";
import type { SportKey } from "@/lib/types";
import { SPORTS_META } from "@/data/seed";
import {
  getPublicAlbums,
  getPublicEvents,
  getPublicResults,
  getPublicSchoolTeams,
  getPublicTeamPlayers,
  getPublicWeeklySlots,
} from "@/lib/data/server";
import { SportDetailClient } from "@/components/pages/SportDetailClient";

export const dynamic = "force-dynamic";

export default async function SportDetailPage({
  params,
}: {
  params: Promise<{ sport: string }>;
}) {
  const { sport } = await params;
  const meta = SPORTS_META.find((s) => s.key === sport);
  if (!meta) notFound();

  const sportKey = meta.key as SportKey;
  const [events, slots, teams, players, results, albums] = await Promise.all([
    getPublicEvents(),
    getPublicWeeklySlots(),
    getPublicSchoolTeams(),
    getPublicTeamPlayers(),
    getPublicResults(),
    getPublicAlbums(),
  ]);

  return (
    <SportDetailClient
      sport={sportKey}
      initialData={{
        events: events.filter((e) => e.sport === sportKey || e.sport === "all"),
        slots: slots.filter((s) => s.sport === sportKey),
        teams: teams.filter((t) => t.sport === sportKey),
        players: players.filter((p) => p.sport === sportKey),
        results: results.filter((r) => r.sport === sportKey),
        albums: albums.filter((a) => a.sport === sportKey || a.sport === "all"),
      }}
    />
  );
}
