import { getPublicBoardMembers } from "@/lib/data/server";
import { BoardClient } from "@/components/pages/BoardClient";

export const dynamic = "force-dynamic";

export default async function BoardPage() {
  const members = await getPublicBoardMembers();
  return <BoardClient initialMembers={members} />;
}
