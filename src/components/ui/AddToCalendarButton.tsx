"use client";

import { useState } from "react";
import { useLanguage } from "@/lib/i18n/context";
import {
  buildGoogleCalendarUrl,
  buildIcsDownloadPath,
  type CalendarEventParams,
} from "@/lib/calendar";

export function AddToCalendarButton({
  event,
  compact = false,
}: {
  event: CalendarEventParams;
  compact?: boolean;
}) {
  const { pick } = useLanguage();
  const [open, setOpen] = useState(false);

  const absoluteUrl =
    typeof window !== "undefined" && event.url?.startsWith("/")
      ? `${window.location.origin}${event.url}`
      : event.url;

  const payload: CalendarEventParams = { ...event, url: absoluteUrl };
  const icsHref = buildIcsDownloadPath(payload);
  const gcalHref = buildGoogleCalendarUrl(payload);

  return (
    <div
      className="relative inline-block"
      onClick={(e) => {
        e.stopPropagation();
      }}
    >
      <button
        type="button"
        onClick={(e) => {
          e.preventDefault();
          e.stopPropagation();
          setOpen((v) => !v);
        }}
        className={`inline-flex items-center gap-1.5 rounded-full border border-[#F3EFE6]/30 bg-[#0B0B0C] font-display font-bold uppercase tracking-wider text-[#F3EFE6] transition-colors hover:border-[#AF0305] hover:text-[#AF0305] ${
          compact ? "px-3 py-1 text-[11px]" : "px-4 py-2 text-xs"
        }`}
      >
        <span aria-hidden="true">📅</span>
        <span>{pick("Ajouter au calendrier", "Add to calendar")}</span>
      </button>

      {open && (
        <div
          className="absolute right-0 z-40 mt-2 w-48 border border-[#262523] bg-[#151517] p-1.5 shadow-xl"
          onClick={(e) => e.stopPropagation()}
        >
          <a
            href={icsHref}
            download
            onClick={(e) => {
              e.stopPropagation();
              setOpen(false);
            }}
            className="block px-3 py-2 text-xs font-semibold text-[#F3EFE6] hover:bg-[#AF0305]"
          >
            {pick("Télécharger .ics (Apple/Outlook)", "Download .ics (Apple/Outlook)")}
          </a>
          <a
            href={gcalHref}
            target="_blank"
            rel="noopener noreferrer"
            onClick={(e) => {
              e.stopPropagation();
              setOpen(false);
            }}
            className="block px-3 py-2 text-xs font-semibold text-[#F3EFE6] hover:bg-[#AF0305]"
          >
            {pick("Google Calendar ↗", "Google Calendar ↗")}
          </a>
        </div>
      )}
    </div>
  );
}
