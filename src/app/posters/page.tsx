import { getPublicPosters } from "@/lib/data/server";
import { PostersClient } from "@/components/pages/PostersClient";

export const dynamic = "force-dynamic";

export default async function PostersPage() {
  const posters = await getPublicPosters();
  return <PostersClient initialPosters={posters} />;
}
