import { getPublicHallOfFame } from "@/lib/data/server";
import { HallOfFameClient } from "@/components/pages/HallOfFameClient";

export const dynamic = "force-dynamic";

export default async function HallOfFamePage() {
  const entries = await getPublicHallOfFame();
  return <HallOfFameClient initialEntries={entries} />;
}
