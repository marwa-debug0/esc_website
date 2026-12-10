import { getPublicSchoolTeams } from "@/lib/data/server";
import { TeamsClient } from "@/components/pages/TeamsClient";

export const dynamic = "force-dynamic";

export default async function TeamsPage() {
  const teams = await getPublicSchoolTeams();
  return <TeamsClient initialTeams={teams} />;
}
