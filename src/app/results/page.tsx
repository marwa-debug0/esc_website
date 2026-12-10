import { getPublicResults } from "@/lib/data/server";
import { isStandingsEnabled } from "@/lib/supabase/config";
import { ResultsClient } from "@/components/pages/ResultsClient";

export const dynamic = "force-dynamic";

export default async function ResultsPage() {
  const results = await getPublicResults();
  const standingsFlag = isStandingsEnabled();
  return <ResultsClient initialResults={results} standingsEnabled={standingsFlag} />;
}
