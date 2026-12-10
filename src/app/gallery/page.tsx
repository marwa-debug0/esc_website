import { getPublicAlbums } from "@/lib/data/server";
import { GalleryClient } from "@/components/pages/GalleryClient";

export const dynamic = "force-dynamic";

export default async function GalleryPage() {
  const albums = await getPublicAlbums();
  return <GalleryClient initialAlbums={albums} />;
}
