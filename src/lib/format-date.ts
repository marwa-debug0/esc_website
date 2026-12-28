import type { Locale } from "@/lib/types";

/**
 * Formats an ISO date/datetime string for display using the active locale.
 * FR example: "Lun 28 déc · 17h30"
 * EN example: "Mon 28 Dec · 5:30 PM"
 */
export function formatEventDate(iso: string | null | undefined, locale: Locale): string {
  if (!iso) return "";
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "";

  const isDateOnly = /^\d{4}-\d{2}-\d{2}$/.test(iso.trim());

  const datePart = new Intl.DateTimeFormat(locale === "fr" ? "fr-FR" : "en-GB", {
    weekday: isDateOnly ? undefined : "short",
    day: "numeric",
    month: "short",
    year: isDateOnly ? "numeric" : undefined,
    timeZone: "Africa/Casablanca",
  })
    .format(date)
    .replaceAll(",", "")
    .replace(/\./g, "");

  if (isDateOnly) {
    return datePart;
  }

  if (locale === "fr") {
    const timeParts = new Intl.DateTimeFormat("fr-FR", {
      hour: "2-digit",
      minute: "2-digit",
      hour12: false,
      timeZone: "Africa/Casablanca",
    }).formatToParts(date);
    const hour = timeParts.find((p) => p.type === "hour")?.value ?? "00";
    const minute = timeParts.find((p) => p.type === "minute")?.value ?? "00";
    return `${datePart.charAt(0).toUpperCase()}${datePart.slice(1)} · ${hour}h${minute}`;
  }

  const timePart = new Intl.DateTimeFormat("en-US", {
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
    timeZone: "Africa/Casablanca",
  }).format(date);

  return `${datePart} · ${timePart}`;
}
