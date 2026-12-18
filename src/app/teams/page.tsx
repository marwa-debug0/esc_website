import { getPublicSchoolTeams, getPublicTeamPlayers } from "@/lib/data/server";
import { TeamsClient } from "@/components/pages/TeamsClient";

export const dynamic = "force-dynamic";

export default async function TeamsPage() {
  const [teams, players] = await Promise.all([
    getPublicSchoolTeams(),
    getPublicTeamPlayers(),
  ]);
  return <TeamsClient initialTeams={teams} initialPlayers={players} />;
}
