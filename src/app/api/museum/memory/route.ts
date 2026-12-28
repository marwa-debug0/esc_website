import { NextResponse } from "next/server";
import { createServerSupabase } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/config";

export async function POST(req: Request) {
  try {
    const body = await req.json();

    // Honeypot anti-spam check
    if (body.website && String(body.website).trim() !== "") {
      return NextResponse.json({ ok: true });
    }

    const senderName = String(body.sender_name || "").trim();
    const memoryYear = String(body.memory_year || "").trim().slice(0, 10);
    const story = String(body.story || "").trim();
    const photoUrl = body.photo_url ? String(body.photo_url).trim() : null;

    if (!senderName || !story) {
      return NextResponse.json({ error: "Name and story are required." }, { status: 400 });
    }

    if (!isSupabaseConfigured()) {
      return NextResponse.json({ ok: true, mode: "demo" });
    }

    const supabase = await createServerSupabase();
    if (!supabase) {
      return NextResponse.json({ ok: true, mode: "demo" });
    }

    const { error } = await supabase.from("museum_memories").insert({
      sender_name: senderName,
      memory_year: memoryYear,
      story,
      photo_url: photoUrl,
      status: "pending",
    });

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json({ ok: true, mode: "supabase" });
  } catch {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }
}
