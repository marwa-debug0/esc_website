import { getClubStats, getPublicSponsors } from "@/lib/data/server";
import { SponsorsClient } from "@/components/pages/SponsorsClient";

export const dynamic = "force-dynamic";

export default async function SponsorsPage() {
  const [sponsors, stats] = await Promise.all([getPublicSponsors(), getClubStats()]);
  return <SponsorsClient initialSponsors={sponsors} stats={stats} />;
}
