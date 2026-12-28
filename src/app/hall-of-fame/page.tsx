import { getPublicHallOfFame } from "@/lib/data/server";
import { getPublicMuseumData } from "@/lib/data/museum-server";
import { HallOfFameClient } from "@/components/pages/HallOfFameClient";

export const dynamic = "force-dynamic";

export default async function HallOfFamePage() {
  const [entries, museum] = await Promise.all([getPublicHallOfFame(), getPublicMuseumData()]);
  return (
    <HallOfFameClient
      initialEntries={entries}
      initialMvps={museum.mvps}
      initialAlumni={museum.alumni}
      initialMemories={museum.memories}
    />
  );
}
