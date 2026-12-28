export interface CalendarEventParams {
  uid: string;
  title: string;
  description?: string;
  location?: string;
  url?: string;
  /** ISO string for one-off events */
  startIso?: string | null;
  endIso?: string | null;
  /** Recurring weekly session fields (0 = Monday ... 6 = Sunday) */
  dayOfWeek?: number;
  timeStart?: string; // "HH:MM"
  timeEnd?: string; // "HH:MM"
}

const ICS_DAYS = ["MO", "TU", "WE", "TH", "FR", "SA", "SU"] as const;

/** Escape text according to RFC 5545 section 3.3.11 */
export function escapeIcsText(value: string): string {
  return value
    .replace(/\\/g, "\\\\")
    .replace(/\r\n|\r|\n/g, "\\n")
    .replace(/;/g, "\\;")
    .replace(/,/g, "\\,");
}

/** Fold lines to 75 octets max per RFC 5545 section 3.1 */
export function foldIcsLine(line: string): string {
  const maxLen = 74;
  if (line.length <= maxLen) return line;
  const parts: string[] = [];
  let remaining = line;
  while (remaining.length > maxLen) {
    parts.push(remaining.slice(0, maxLen));
    remaining = ` ${remaining.slice(maxLen)}`;
  }
  parts.push(remaining);
  return parts.join("\r\n");
}

export function toIcsUtcStamp(date: Date): string {
  const pad = (n: number) => String(n).padStart(2, "0");
  return (
    `${date.getUTCFullYear()}` +
    `${pad(date.getUTCMonth() + 1)}` +
    `${pad(date.getUTCDate())}T` +
    `${pad(date.getUTCHours())}` +
    `${pad(date.getUTCMinutes())}` +
    `${pad(date.getUTCSeconds())}Z`
  );
}

function toIcsLocalCasablanca(date: Date): string {
  const pad = (n: number) => String(n).padStart(2, "0");
  return (
    `${date.getFullYear()}` +
    `${pad(date.getMonth() + 1)}` +
    `${pad(date.getDate())}T` +
    `${pad(date.getHours())}` +
    `${pad(date.getMinutes())}00`
  );
}

function getNextWeekdayDate(dayOfWeek0Mon: number, timeHHMM: string): Date {
  const [hh, mm] = timeHHMM.split(":").map((n) => Number(n) || 0);
  const now = new Date();
  // JS getDay(): 0 = Sun, 1 = Mon ... 6 = Sat -> convert to 0 = Mon ... 6 = Sun
  const currentMonIndex = (now.getDay() + 6) % 7;
  let diff = (dayOfWeek0Mon - currentMonIndex + 7) % 7;
  const candidate = new Date(now.getFullYear(), now.getMonth(), now.getDate() + diff, hh, mm, 0, 0);
  if (candidate.getTime() < now.getTime() - 3600 * 1000) {
    diff += 7;
    candidate.setDate(candidate.getDate() + 7);
  }
  return candidate;
}

export function buildIcsContent(params: CalendarEventParams): string {
  const nowStamp = toIcsUtcStamp(new Date());
  const lines: string[] = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//ENSIAS Sports Club//ESC Website//EN",
    "CALSCALE:GREGORIAN",
    "METHOD:PUBLISH",
    "X-WR-TIMEZONE:Africa/Casablanca",
    "BEGIN:VEVENT",
    `UID:${escapeIcsText(params.uid)}@ensias-sports-club`,
    `DTSTAMP:${nowStamp}`,
  ];

  const isRecurring =
    typeof params.dayOfWeek === "number" &&
    params.dayOfWeek >= 0 &&
    params.dayOfWeek <= 6 &&
    Boolean(params.timeStart) &&
    Boolean(params.timeEnd);

  if (isRecurring) {
    const startDate = getNextWeekdayDate(params.dayOfWeek!, params.timeStart!);
    const endDate = getNextWeekdayDate(params.dayOfWeek!, params.timeEnd!);
    if (endDate <= startDate) {
      endDate.setHours(startDate.getHours() + 2);
    }
    const byDay = ICS_DAYS[params.dayOfWeek!];
    lines.push(`DTSTART;TZID=Africa/Casablanca:${toIcsLocalCasablanca(startDate)}`);
    lines.push(`DTEND;TZID=Africa/Casablanca:${toIcsLocalCasablanca(endDate)}`);
    lines.push(`RRULE:FREQ=WEEKLY;BYDAY=${byDay}`);
  } else {
    const start = params.startIso ? new Date(params.startIso) : new Date(Date.now() + 86400 * 1000);
    const end = params.endIso
      ? new Date(params.endIso)
      : new Date(start.getTime() + 2 * 3600 * 1000);
    lines.push(`DTSTART:${toIcsUtcStamp(start)}`);
    lines.push(`DTEND:${toIcsUtcStamp(end)}`);
  }

  lines.push(`SUMMARY:${escapeIcsText(params.title)}`);
  if (params.location) {
    lines.push(`LOCATION:${escapeIcsText(params.location)}`);
  }

  const descParts = [params.description?.trim(), params.url ? `More info: ${params.url}` : ""].filter(
    Boolean
  );
  if (descParts.length > 0) {
    lines.push(`DESCRIPTION:${escapeIcsText(descParts.join("\n"))}`);
  }
  if (params.url) {
    lines.push(`URL:${params.url}`);
  }

  lines.push("END:VEVENT", "END:VCALENDAR");
  return lines.map(foldIcsLine).join("\r\n") + "\r\n";
}

export function buildGoogleCalendarUrl(params: CalendarEventParams): string {
  const query = new URLSearchParams({ action: "TEMPLATE", text: params.title, ctz: "Africa/Casablanca" });

  const isRecurring =
    typeof params.dayOfWeek === "number" &&
    params.dayOfWeek >= 0 &&
    params.dayOfWeek <= 6 &&
    Boolean(params.timeStart) &&
    Boolean(params.timeEnd);

  if (isRecurring) {
    const startDate = getNextWeekdayDate(params.dayOfWeek!, params.timeStart!);
    const endDate = getNextWeekdayDate(params.dayOfWeek!, params.timeEnd!);
    if (endDate <= startDate) endDate.setHours(startDate.getHours() + 2);
    query.set("dates", `${toIcsLocalCasablanca(startDate)}/${toIcsLocalCasablanca(endDate)}`);
    query.set("recur", `RRULE:FREQ=WEEKLY;BYDAY=${ICS_DAYS[params.dayOfWeek!]}`);
  } else {
    const start = params.startIso ? new Date(params.startIso) : new Date(Date.now() + 86400 * 1000);
    const end = params.endIso
      ? new Date(params.endIso)
      : new Date(start.getTime() + 2 * 3600 * 1000);
    query.set("dates", `${toIcsUtcStamp(start)}/${toIcsUtcStamp(end)}`);
  }

  if (params.location) query.set("location", params.location);
  const details = [params.description?.trim(), params.url].filter(Boolean).join("\n\n");
  if (details) query.set("details", details);

  return `https://calendar.google.com/calendar/render?${query.toString()}`;
}

export function buildIcsDownloadPath(params: CalendarEventParams): string {
  const sp = new URLSearchParams();
  sp.set("uid", params.uid);
  sp.set("title", params.title);
  if (params.description) sp.set("description", params.description);
  if (params.location) sp.set("location", params.location);
  if (params.url) sp.set("url", params.url);
  if (params.startIso) sp.set("start", params.startIso);
  if (params.endIso) sp.set("end", params.endIso);
  if (typeof params.dayOfWeek === "number") sp.set("dayOfWeek", String(params.dayOfWeek));
  if (params.timeStart) sp.set("timeStart", params.timeStart);
  if (params.timeEnd) sp.set("timeEnd", params.timeEnd);
  return `/api/calendar?${sp.toString()}`;
}
