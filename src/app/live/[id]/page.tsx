import { LiveScoreboardClient } from "@/components/pages/LiveScoreboardClient";

export const dynamic = "force-dynamic";

export default async function LiveMatchDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <LiveScoreboardClient matchId={id} />;
}
