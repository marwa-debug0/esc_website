import { createServerSupabase } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { isPlaceholderItem } from "./repository";

export interface WrappedSlide {
  id: string;
  label_fr: string;
  label_en: string;
  value: string;
  sub_fr: string;
  sub_en: string;
}

export async function getWrappedData(year: number): Promise<{
  year: number;
  isPublished: boolean;
  slides: WrappedSlide[];
}> {
  if (!isSupabaseConfigured()) {
    return { year, isPublished: false, slides: [] };
  }

  try {
    const supabase = await createServerSupabase();
    if (!supabase) return { year, isPublished: false, slides: [] };

    const { data: edition } = await supabase
      .from("wrapped_editions")
      .select("is_published")
      .eq("year", year)
      .maybeSingle();

    const isPublished = Boolean(edition?.is_published);
    if (!isPublished) {
      return { year, isPublished: false, slides: [] };
    }

    const start = `${year}-01-01T00:00:00.000Z`;
    const end = `${year}-12-31T23:59:59.999Z`;

    const [eventsRes, resultsRes, trophiesRes, mvpsRes] = await Promise.all([
      supabase.from("club_events").select("*").eq("is_published", true).gte("starts_at", start).lte("starts_at", end),
      supabase.from("match_results").select("*").eq("is_published", true).gte("played_at", `${year}-01-01`).lte("played_at", `${year}-12-31`),
      supabase.from("hall_of_fame").select("*").eq("is_published", true).eq("category", "trophy").eq("year", String(year)),
      supabase.from("museum_mvps").select("*").eq("is_published", true).ilike("month_year", `${year}%`),
    ]);

    const events = (eventsRes.data ?? []).filter((e) => !isPlaceholderItem(e));
    const results = (resultsRes.data ?? []).filter((r) => !isPlaceholderItem(r));
    const trophies = (trophiesRes.data ?? []).filter((t) => !isPlaceholderItem(t));
    const mvps = (mvpsRes.data ?? []).filter((m) => !isPlaceholderItem(m));

    const slides: WrappedSlide[] = [];

    if (events.length > 0) {
      slides.push({
        id: "events",
        label_fr: "Événements organisés",
        label_en: "Events Held",
        value: String(events.length),
        sub_fr: `Moments vécus sur le campus en ${year}.`,
        sub_en: `Moments brought to life on campus in ${year}.`,
      });
    }

    if (results.length > 0) {
      const wins = results.filter((r) => r.outcome === "win").length;
      const draws = results.filter((r) => r.outcome === "draw").length;
      const losses = results.filter((r) => r.outcome === "loss").length;
      slides.push({
        id: "results",
        label_fr: "Bilan matchs officiels",
        label_en: "Official Match Record",
        value: `${wins}W · ${draws}D · ${losses}L`,
        sub_fr: `${results.length} rencontres enregistrées en ${year}.`,
        sub_en: `${results.length} recorded fixtures in ${year}.`,
      });
    }

    if (trophies.length > 0) {
      slides.push({
        id: "trophies",
        label_fr: "Trophées remportés",
        label_en: "Trophies Won",
        value: String(trophies.length),
        sub_fr: `Ajoutés au Musée ESC en ${year}.`,
        sub_en: `Added to the ESC Museum in ${year}.`,
      });
    }

    if (mvps.length > 0) {
      slides.push({
        id: "mvps",
        label_fr: "MVPs du mois",
        label_en: "Players of the Month",
        value: String(mvps.length),
        sub_fr: mvps.map((m) => m.player_name).slice(0, 3).join(", "),
        sub_en: mvps.map((m) => m.player_name).slice(0, 3).join(", "),
      });
    }

    // Busiest sport across events + results
    const sportCounts: Record<string, number> = {};
    for (const item of [...events, ...results]) {
      const sp = String(item.sport || "");
      if (sp && sp !== "all") sportCounts[sp] = (sportCounts[sp] ?? 0) + 1;
    }
    const busiest = Object.entries(sportCounts).sort((a, b) => b[1] - a[1])[0];
    if (busiest) {
      slides.push({
        id: "sport",
        label_fr: "Discipline la plus active",
        label_en: "Busiest Sport",
        value: busiest[0].toUpperCase(),
        sub_fr: `${busiest[1]} événements et matchs enregistrés.`,
        sub_en: `${busiest[1]} recorded events and matches.`,
      });
    }

    // Most active month
    const monthCounts: Record<string, number> = {};
    for (const ev of events) {
      if (ev.starts_at) {
        const m = String(ev.starts_at).slice(0, 7);
        monthCounts[m] = (monthCounts[m] ?? 0) + 1;
      }
    }
    const topMonth = Object.entries(monthCounts).sort((a, b) => b[1] - a[1])[0];
    if (topMonth) {
      const d = new Date(`${topMonth[0]}-15T12:00:00Z`);
      const frName = new Intl.DateTimeFormat("fr-FR", { month: "long" }).format(d);
      const enName = new Intl.DateTimeFormat("en-US", { month: "long" }).format(d);
      slides.push({
        id: "month",
        label_fr: "Mois le plus intense",
        label_en: "Most Active Month",
        value: enName.toUpperCase(),
        sub_fr: `${frName} : ${topMonth[1]} événements.`,
        sub_en: `${enName}: ${topMonth[1]} events.`,
      });
    }

    return { year, isPublished: true, slides };
  } catch {
    return { year, isPublished: false, slides: [] };
  }
}
