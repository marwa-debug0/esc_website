import { getPublicHomeData } from "@/lib/data/server";
import { HomeClient } from "@/components/home/HomeClient";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const initialData = await getPublicHomeData();
  return <HomeClient initialData={initialData} />;
}
