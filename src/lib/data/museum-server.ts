import { createServerSupabase } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import type { SportKey } from "@/lib/types";

export interface MuseumMvp {
  id: string;
  player_name: string;
  sport: SportKey | "all";
  month_year: string;
  role_label_fr: string;
  role_label_en: string;
  story_fr: string;
  story_en: string;
  photo_url: string | null;
  is_record: boolean;
  record_stat_fr: string;
  record_stat_en: string;
  is_published: boolean;
}

export interface MuseumAlumni {
  id: string;
  name: string;
  promo_year: string;
  sport: SportKey | "all";
  current_role_fr: string;
  current_role_en: string;
  photo_url: string | null;
  linkedin_url: string | null;
  consent_given: boolean;
  is_published: boolean;
}

export interface MuseumMemory {
  id: string;
  sender_name: string;
  memory_year: string;
  story: string;
  photo_url: string | null;
  status: "pending" | "approved" | "rejected";
  created_at: string;
}

export async function getPublicMuseumData() {
  if (!isSupabaseConfigured()) {
    return { mvps: [] as MuseumMvp[], alumni: [] as MuseumAlumni[], memories: [] as MuseumMemory[] };
  }

  try {
    const supabase = await createServerSupabase();
    if (!supabase) {
      return { mvps: [], alumni: [], memories: [] };
    }

    const [mvpRes, alumniRes, memoryRes] = await Promise.all([
      supabase.from("museum_mvps").select("*").eq("is_published", true).order("created_at", { ascending: false }),
      supabase
        .from("museum_alumni")
        .select("*")
        .eq("is_published", true)
        .eq("consent_given", true)
        .order("promo_year", { ascending: false }),
      supabase.from("museum_memories").select("*").eq("status", "approved").order("created_at", { ascending: false }),
    ]);

    return {
      mvps: (mvpRes.data ?? []) as MuseumMvp[],
      alumni: (alumniRes.data ?? []) as MuseumAlumni[],
      memories: (memoryRes.data ?? []) as MuseumMemory[],
    };
  } catch {
    return { mvps: [], alumni: [], memories: [] };
  }
}
