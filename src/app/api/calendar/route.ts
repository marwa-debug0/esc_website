import { NextResponse } from "next/server";
import { buildIcsContent } from "@/lib/calendar";

export async function GET(req: Request) {
  const { searchParams, origin } = new URL(req.url);
  const uid = searchParams.get("uid") || `esc-${Date.now()}`;
  const title = searchParams.get("title") || "ENSIAS Sports Club Event";
  const description = searchParams.get("description") || "";
  const location = searchParams.get("location") || "ENSIAS, Rabat";
  const url = searchParams.get("url") || `${origin}/this-week`;
  const startIso = searchParams.get("start");
  const endIso = searchParams.get("end");
  const dayOfWeekRaw = searchParams.get("dayOfWeek");
  const timeStart = searchParams.get("timeStart") || undefined;
  const timeEnd = searchParams.get("timeEnd") || undefined;

  const dayOfWeek =
    dayOfWeekRaw !== null && dayOfWeekRaw !== "" && !Number.isNaN(Number(dayOfWeekRaw))
      ? Number(dayOfWeekRaw)
      : undefined;

  const ics = buildIcsContent({
    uid,
    title,
    description,
    location,
    url,
    startIso,
    endIso,
    dayOfWeek,
    timeStart,
    timeEnd,
  });

  const safeFile = title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 48) || "esc-event";

  return new NextResponse(ics, {
    status: 200,
    headers: {
      "Content-Type": "text/calendar; charset=utf-8",
      "Content-Disposition": `attachment; filename="${safeFile}.ics"`,
      "Cache-Control": "no-store",
    },
  });
}
