import { getPublicEventById } from "@/lib/data/server";
import { ArticleDetailClient } from "@/components/pages/ArticleDetailClient";

export const dynamic = "force-dynamic";

export default async function ArticleDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const event = await getPublicEventById(id);
  return <ArticleDetailClient eventId={id} initialEvent={event} />;
}
