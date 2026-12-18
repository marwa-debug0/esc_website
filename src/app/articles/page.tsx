import { getPublicEvents } from "@/lib/data/server";
import { ArticlesClient } from "@/components/pages/ArticlesClient";

export const dynamic = "force-dynamic";

export default async function ArticlesPage() {
  const events = await getPublicEvents();
  return <ArticlesClient initialEvents={events} />;
}
