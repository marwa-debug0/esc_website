import { getWrappedData } from "@/lib/data/wrapped-server";
import { WrappedClient } from "@/components/pages/WrappedClient";

export const dynamic = "force-dynamic";

export default async function WrappedPage({
  searchParams,
}: {
  searchParams: Promise<{ year?: string }>;
}) {
  const sp = await searchParams;
  const year = Number(sp.year) || new Date().getFullYear();
  const data = await getWrappedData(year);
  return <WrappedClient year={data.year} isPublished={data.isPublished} slides={data.slides} />;
}
