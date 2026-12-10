import { getPublicWeeklySlots } from "@/lib/data/server";
import { ThisWeekClient } from "@/components/pages/ThisWeekClient";

export const dynamic = "force-dynamic";

export default async function ThisWeekPage() {
  const slots = await getPublicWeeklySlots();
  return <ThisWeekClient initialSlots={slots} />;
}
