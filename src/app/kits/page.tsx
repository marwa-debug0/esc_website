import { getPublicClubKits } from "@/lib/data/server";
import { KitsClient } from "@/components/pages/KitsClient";

export const dynamic = "force-dynamic";

export default async function KitsPage() {
  const kits = await getPublicClubKits();
  return <KitsClient initialKits={kits} />;
}
