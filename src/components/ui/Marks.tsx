import type { ReactNode } from "react";
import type { SportKey } from "@/lib/types";

export function TriangleBullet({ className = "w-2.5 h-2.5" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 12 12"
      fill="currentColor"
      aria-hidden="true"
      className={`inline-block shrink-0 ${className}`}
    >
      <polygon points="1,10 6,1 11,10" />
    </svg>
  );
}

export function EagleMark({ className = "w-8 h-8" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 64 54"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      <polygon points="32,2 62,50 2,50" stroke="#F3EFE6" strokeWidth="2.5" fill="#0B0B0C" />
      <polygon points="32,14 48,44 16,44" fill="#AF0305" />
      <path
        d="M17 31 L32 21 L47 31 L37 33 L32 41 L27 33 Z"
        fill="#F3EFE6"
      />
    </svg>
  );
}

export function SportMark({
  sport,
  className = "w-7 h-7",
}: {
  sport: SportKey | "all";
  className?: string;
}) {
  switch (sport) {
    case "volleyball":
      return (
        <svg viewBox="0 0 32 32" fill="none" aria-hidden="true" className={className}>
          <circle cx="16" cy="16" r="12" stroke="currentColor" strokeWidth="2.2" />
          <path d="M7 11 C13 15, 19 15, 25 11" stroke="currentColor" strokeWidth="2" />
          <path d="M16 4 C14 12, 14 20, 18 28" stroke="currentColor" strokeWidth="2" />
          <path d="M6 21 C12 18, 20 19, 27 22" stroke="currentColor" strokeWidth="2" />
        </svg>
      );
    case "football":
      return (
        <svg viewBox="0 0 32 32" fill="none" aria-hidden="true" className={className}>
          <circle cx="16" cy="16" r="12" stroke="currentColor" strokeWidth="2.2" />
          <polygon points="16,10 21,14 19,20 13,20 11,14" stroke="currentColor" strokeWidth="2" fill="currentColor" fillOpacity="0.2" />
          <path d="M16 4V10 M27 12L21 14 M23 26L19 20 M9 26L13 20 M5 12L11 14" stroke="currentColor" strokeWidth="1.8" />
        </svg>
      );
    case "basketball":
      return (
        <svg viewBox="0 0 32 32" fill="none" aria-hidden="true" className={className}>
          <circle cx="16" cy="16" r="12" stroke="currentColor" strokeWidth="2.2" />
          <path d="M4 16H28 M16 4V28" stroke="currentColor" strokeWidth="2" />
          <path d="M8 7 C13 12, 13 20, 8 25 M24 7 C19 12, 19 20, 24 25" stroke="currentColor" strokeWidth="1.8" />
        </svg>
      );
    case "ping-pong":
      return (
        <svg viewBox="0 0 32 32" fill="none" aria-hidden="true" className={className}>
          <circle cx="14" cy="13" r="8.5" stroke="currentColor" strokeWidth="2.2" />
          <path d="M19.5 18.5 L27 26" stroke="currentColor" strokeWidth="3.2" strokeLinecap="square" />
          <circle cx="25" cy="9" r="3" fill="currentColor" />
        </svg>
      );
    case "badminton":
      return (
        <svg viewBox="0 0 32 32" fill="none" aria-hidden="true" className={className}>
          <path d="M9 23 L13 19 L25 9 L21 5 L11 17 Z" stroke="currentColor" strokeWidth="2" />
          <circle cx="8" cy="24" r="3" fill="currentColor" />
          <path d="M14 13 L21 12 M17 10 L23 15" stroke="currentColor" strokeWidth="1.6" />
        </svg>
      );
    case "esports":
      return (
        <svg viewBox="0 0 32 32" fill="none" aria-hidden="true" className={className}>
          <polygon points="4,22 8,10 24,10 28,22 21,22 18,18 14,18 11,22" stroke="currentColor" strokeWidth="2.1" />
          <path d="M10 15H14 M12 13V17" stroke="currentColor" strokeWidth="2" />
          <circle cx="20.5" cy="14" r="1.2" fill="currentColor" />
          <circle cx="22.5" cy="16" r="1.2" fill="currentColor" />
        </svg>
      );
    case "billiards":
      return (
        <svg viewBox="0 0 32 32" fill="none" aria-hidden="true" className={className}>
          <polygon points="16,4 28,26 4,26" stroke="currentColor" strokeWidth="2" />
          <circle cx="16" cy="15" r="2.3" fill="currentColor" />
          <circle cx="13" cy="21" r="2.3" fill="currentColor" />
          <circle cx="19" cy="21" r="2.3" fill="currentColor" />
        </svg>
      );
    case "chess":
      return (
        <svg viewBox="0 0 32 32" fill="none" aria-hidden="true" className={className}>
          <path d="M10 26H22 L20 22H12 Z" stroke="currentColor" strokeWidth="2" />
          <path d="M12 22 L14 14 L10 12 L13 6 L19 7 L21 12 L18 16 L20 22" stroke="currentColor" strokeWidth="2" />
          <circle cx="15.5" cy="9.5" r="1.2" fill="currentColor" />
        </svg>
      );
    default:
      return <TriangleBullet className={className} />;
  }
}

export function RubberStamp({
  text,
  className = "",
}: {
  text: string;
  className?: string;
}) {
  return (
    <span
      className={`inline-block border-2 border-[#AF0305] px-3 py-1 font-display text-xs font-extrabold tracking-[0.18em] uppercase text-[#AF0305] -rotate-6 select-none ${className}`}
      style={{
        boxShadow: "inset 0 0 0 1px rgba(175,3,5,0.35)",
      }}
    >
      {text}
    </span>
  );
}

export function TapeStrip({ className = "" }: { className?: string }) {
  return (
    <span
      aria-hidden="true"
      className={`pointer-events-none block h-5 w-16 bg-[#F3EFE6]/80 backdrop-blur-[1px] border border-[#0B0B0C]/15 shadow-sm ${className}`}
    />
  );
}

export function ScribbleArrow({ className = "w-14 h-8" }: { className?: string }) {
  return (
    <svg viewBox="0 0 80 40" fill="none" aria-hidden="true" className={className}>
      <path
        d="M4 28 C22 10, 44 10, 68 20"
        stroke="#AF0305"
        strokeWidth="2.5"
        strokeLinecap="round"
        strokeDasharray="4 3"
      />
      <path
        d="M58 11 L70 21 L57 28"
        stroke="#AF0305"
        strokeWidth="2.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function PosterSectionDivider() {
  return (
    <div className="relative h-6 w-full overflow-hidden border-t border-[#262523]" aria-hidden="true">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 pt-1 text-[#262523]">
        <div className="flex items-center gap-3">
          <TriangleBullet className="w-2.5 h-2.5 text-[#AF0305]" />
          <span className="font-display text-[10px] tracking-[0.28em] uppercase text-[#A8A298]/60">
            ENSIAS • RABAT
          </span>
        </div>
        <div className="flex items-center gap-2">
          <TriangleBullet className="w-2 h-2 text-[#262523]" />
          <TriangleBullet className="w-2 h-2 text-[#AF0305]" />
          <TriangleBullet className="w-2 h-2 text-[#262523]" />
        </div>
      </div>
    </div>
  );
}

export function TornCutoutPhoto({
  imageUrl,
  alt,
  label,
  backing = "red",
  rotateClass = "-rotate-2",
  clipVariant = "a",
  children,
}: {
  imageUrl: string | null;
  alt: string;
  label: string;
  backing?: "red" | "paper";
  rotateClass?: string;
  clipVariant?: "a" | "b" | "c";
  children?: ReactNode;
}) {
  const clipClass =
    clipVariant === "a"
      ? "clip-torn-a"
      : clipVariant === "b"
      ? "clip-torn-b"
      : "clip-torn-c";

  const backingColor = backing === "red" ? "bg-[#AF0305]" : "bg-[#F3EFE6]";

  return (
    <div className={`relative inline-block w-full ${rotateClass}`}>
      {/* Torn paper polygon backing */}
      <div
        aria-hidden="true"
        className={`absolute -inset-2.5 ${backingColor} ${clipClass} translate-x-1.5 translate-y-1.5`}
      />
      {/* Tape pieces */}
      <TapeStrip className="absolute -top-2.5 left-5 z-20 -rotate-12" />
      <TapeStrip className="absolute -bottom-2 right-6 z-20 rotate-6" />

      <div className="relative z-10 overflow-hidden border-2 border-[#0B0B0C] bg-[#151517]">
        {imageUrl ? (
          <div className="relative aspect-[4/3] w-full">
            <img
              src={imageUrl}
              alt={alt}
              loading="lazy"
              className="halftone-photo h-full w-full object-cover"
            />
            <div aria-hidden="true" className="halftone-overlay pointer-events-none absolute inset-0" />
          </div>
        ) : (
          <div className="relative flex aspect-[4/3] w-full flex-col items-center justify-center bg-[#151517] p-3 text-center sm:p-6">
            <div aria-hidden="true" className="halftone-overlay pointer-events-none absolute inset-0 opacity-70" />
            <div className="relative z-10 flex flex-col items-center gap-1.5 sm:gap-2">
              <EagleMark className="h-8 w-10 opacity-70 sm:h-10 sm:w-12" />
              <span className="border border-[#F3EFE6]/30 bg-[#0B0B0C]/90 px-2 py-0.5 font-display text-[10px] font-bold tracking-[0.16em] uppercase text-[#F3EFE6] sm:px-2.5 sm:py-1 sm:text-xs">
                PHOTO PLACEHOLDER
              </span>
              <span className="max-w-[200px] text-[11px] leading-tight text-[#A8A298] sm:text-xs">{label}</span>
            </div>
          </div>
        )}
        {children}
      </div>
    </div>
  );
}
