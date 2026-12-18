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
    <svg viewBox="0 0 64 54" fill="none" aria-hidden="true" className={className}>
      <polygon points="32,2 62,50 2,50" stroke="#F3EFE6" strokeWidth="2.5" fill="#0B0B0C" />
      <polygon points="32,14 48,44 16,44" fill="#AF0305" />
      <path d="M17 31 L32 21 L47 31 L37 33 L32 41 L27 33 Z" fill="#F3EFE6" />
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
          <polygon
            points="16,10 21,14 19,20 13,20 11,14"
            stroke="currentColor"
            strokeWidth="2"
            fill="currentColor"
            fillOpacity="0.2"
          />
          <path
            d="M16 4V10 M27 12L21 14 M23 26L19 20 M9 26L13 20 M5 12L11 14"
            stroke="currentColor"
            strokeWidth="1.8"
          />
        </svg>
      );
    case "basketball":
      return (
        <svg viewBox="0 0 32 32" fill="none" aria-hidden="true" className={className}>
          <circle cx="16" cy="16" r="12" stroke="currentColor" strokeWidth="2.2" />
          <path d="M4 16H28 M16 4V28" stroke="currentColor" strokeWidth="2" />
          <path
            d="M8 7 C13 12, 13 20, 8 25 M24 7 C19 12, 19 20, 24 25"
            stroke="currentColor"
            strokeWidth="1.8"
          />
        </svg>
      );
    case "ping-pong":
      return (
        <svg viewBox="0 0 32 32" fill="none" aria-hidden="true" className={className}>
          <circle cx="14" cy="13" r="8.5" stroke="currentColor" strokeWidth="2.2" />
          <path
            d="M19.5 18.5 L27 26"
            stroke="currentColor"
            strokeWidth="3.2"
            strokeLinecap="square"
          />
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
          <polygon
            points="4,22 8,10 24,10 28,22 21,22 18,18 14,18 11,22"
            stroke="currentColor"
            strokeWidth="2.1"
          />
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
          <path
            d="M12 22 L14 14 L10 12 L13 6 L19 7 L21 12 L18 16 L20 22"
            stroke="currentColor"
            strokeWidth="2"
          />
          <circle cx="15.5" cy="9.5" r="1.2" fill="currentColor" />
        </svg>
      );
    default:
      return <TriangleBullet className={className} />;
  }
}

export function StarburstSticker({
  topText,
  bottomText,
  variant = "red",
  className = "",
}: {
  topText: string;
  bottomText?: string;
  variant?: "red" | "paper" | "black";
  className?: string;
}) {
  const fill =
    variant === "red" ? "#AF0305" : variant === "paper" ? "#F3EFE6" : "#0B0B0C";
  const textCol =
    variant === "paper" ? "#0B0B0C" : "#F3EFE6";

  return (
    <div
      className={`relative inline-flex h-28 w-28 items-center justify-center select-none ${className}`}
    >
      <svg viewBox="0 0 120 120" className="h-full w-full drop-shadow-[3px_3px_0_#0B0B0C]">
        <polygon
          points="60,2 72,18 91,8 92,28 112,29 102,48 118,60 102,72 112,91 92,92 91,112 72,102 60,118 48,102 29,112 28,92 8,91 18,72 2,60 18,48 8,29 28,28 29,8 48,18"
          fill={fill}
          stroke={variant === "black" ? "#F3EFE6" : "#0B0B0C"}
          strokeWidth="2"
        />
      </svg>
      <div
        className="absolute inset-0 flex flex-col items-center justify-center px-3 text-center leading-[0.95] -rotate-6"
        style={{ color: textCol }}
      >
        <span className="font-display text-sm font-black uppercase tracking-tight">
          {topText}
        </span>
        {bottomText && (
          <span className="mt-0.5 font-display text-[11px] font-bold uppercase tracking-wider opacity-90">
            {bottomText}
          </span>
        )}
      </div>
    </div>
  );
}

export function CircularSeal({
  ringText = "ENSIAS T3ICH • SINCE 2020 • ",
  className = "",
}: {
  ringText?: string;
  className?: string;
}) {
  return (
    <div className={`relative inline-flex h-24 w-24 items-center justify-center ${className}`}>
      <div className="absolute inset-0 rounded-full border-2 border-[#0B0B0C] bg-[#AF0305] shadow-[3px_3px_0_#0B0B0C]" />
      <svg
        viewBox="0 0 100 100"
        className="animate-spin-slow relative h-full w-full"
        aria-hidden="true"
      >
        <defs>
          <path
            id="escSealPath"
            d="M 50, 50 m -36, 0 a 36,36 0 1,1 72,0 a 36,36 0 1,1 -72,0"
          />
        </defs>
        <text
          fill="#F3EFE6"
          fontSize="9.5"
          fontWeight="800"
          letterSpacing="1.6"
          className="font-display uppercase"
        >
          <textPath href="#escSealPath">{ringText}</textPath>
        </text>
      </svg>
      <svg viewBox="0 0 28 24" className="absolute h-6 w-7" aria-hidden="true">
        <path
          d="M4 16 L14 6 L24 16 M14 6 L14 21"
          stroke="#F3EFE6"
          strokeWidth="2.8"
          strokeLinecap="round"
          strokeLinejoin="round"
          fill="none"
        />
      </svg>
    </div>
  );
}

export function CurvedMarkerArrow({
  variant = "up-right",
  color = "#AF0305",
  className = "w-14 h-12",
}: {
  variant?: "up-right" | "loop-down" | "swoop";
  color?: string;
  className?: string;
}) {
  if (variant === "loop-down") {
    return (
      <svg viewBox="0 0 80 72" fill="none" aria-hidden="true" className={className}>
        <path
          d="M14 14 C48 4, 68 24, 48 46 C34 60, 20 42, 42 36 C56 32, 62 48, 56 62"
          stroke={color}
          strokeWidth="4"
          strokeLinecap="round"
        />
        <path
          d="M45 54 L56 64 L66 53"
          stroke={color}
          strokeWidth="4"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    );
  }
  if (variant === "swoop") {
    return (
      <svg viewBox="0 0 76 52" fill="none" aria-hidden="true" className={className}>
        <path
          d="M6 40 C16 14, 44 10, 66 26"
          stroke={color}
          strokeWidth="3.5"
          strokeLinecap="round"
        />
        <path
          d="M55 15 L68 27 L52 33"
          stroke={color}
          strokeWidth="3.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 76 68" fill="none" aria-hidden="true" className={className}>
      <path
        d="M10 56 C18 32, 16 14, 34 24 C48 32, 26 52, 48 42 C58 37, 64 24, 66 12"
        stroke={color}
        strokeWidth="4"
        strokeLinecap="round"
      />
      <path
        d="M54 18 L66 10 L71 24"
        stroke={color}
        strokeWidth="4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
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
      className={`inline-block border-2 border-[#AF0305] px-3 py-1 font-display text-xs font-extrabold tracking-[0.18em] uppercase text-[#AF0305] -rotate-3 select-none ${className}`}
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
      className={`pointer-events-none block h-5 w-16 bg-[#F3EFE6]/85 border border-[#0B0B0C]/20 shadow-sm ${className}`}
    />
  );
}

export function ScribbleArrow({ className = "w-14 h-8" }: { className?: string }) {
  return <CurvedMarkerArrow variant="swoop" color="#AF0305" className={className} />;
}

export function PosterSectionDivider() {
  return (
    <div className="relative h-6 w-full overflow-hidden border-t border-[#262523] bg-[#0B0B0C]" aria-hidden="true">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 pt-1">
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

/**
 * Illustrated high-contrast halftone sports poster graphic used only when a real photo
 * hasn't been uploaded yet via /admin, so the editorial layout looks strong out-of-the-box
 * while keeping a crisp PLACEHOLDER tag.
 */
export function IllustratedPosterPlaceholder({
  label,
  artVariant = "court",
}: {
  label: string;
  artVariant?: "court" | "match" | "crowd" | "player";
}) {
  return (
    <div className="relative flex aspect-[4/3] w-full flex-col justify-between overflow-hidden bg-[#151517] p-4">
      {/* Bold editorial graphic backdrop */}
      <svg
        viewBox="0 0 400 300"
        preserveAspectRatio="xMidYMid slice"
        aria-hidden="true"
        className="absolute inset-0 h-full w-full"
      >
        <rect width="400" height="300" fill="#131315" />
        {/* Diagonal red sports slash */}
        <polygon points="0,240 400,70 400,150 0,300" fill="#AF0305" opacity="0.88" />
        {artVariant === "court" && (
          <g stroke="#F3EFE6" strokeWidth="2.5" opacity="0.35" fill="none">
            <circle cx="290" cy="110" r="68" />
            <line x1="20" y1="220" x2="380" y2="90" />
            <rect x="60" y="40" width="140" height="110" transform="rotate(-12 60 40)" />
          </g>
        )}
        {artVariant === "match" && (
          <g stroke="#F3EFE6" strokeWidth="3" opacity="0.4" fill="none">
            <polygon points="200,32 340,255 60,255" />
            <circle cx="200" cy="165" r="46" fill="#0B0B0C" />
          </g>
        )}
        {artVariant === "crowd" && (
          <g fill="#F3EFE6" opacity="0.16">
            <rect x="28" y="130" width="38" height="170" />
            <rect x="82" y="95" width="44" height="205" />
            <rect x="142" y="115" width="38" height="185" />
            <rect x="196" y="75" width="50" height="225" />
            <rect x="262" y="110" width="42" height="190" />
            <rect x="320" y="140" width="44" height="160" />
          </g>
        )}
        {artVariant === "player" && (
          <g opacity="0.28" fill="#F3EFE6">
            <circle cx="200" cy="95" r="38" />
            <path d="M120 280 C125 180, 275 180, 280 280 Z" />
          </g>
        )}
      </svg>

      <div aria-hidden="true" className="halftone-overlay pointer-events-none absolute inset-0" />

      <div className="relative z-10 flex items-center justify-between">
        <span className="bg-[#0B0B0C] px-2 py-0.5 font-display text-[10px] font-black tracking-[0.2em] uppercase text-[#F3EFE6]">
          ESC • RABAT
        </span>
        <span className="border border-[#F3EFE6]/40 bg-[#0B0B0C]/90 px-2 py-0.5 font-display text-[10px] font-bold tracking-[0.16em] uppercase text-[#A8A298]">
          PHOTO PLACEHOLDER
        </span>
      </div>

      <div className="relative z-10 flex items-end justify-between gap-2">
        <span className="bg-[#0B0B0C]/90 px-2.5 py-1 font-display text-sm font-black italic uppercase tracking-wide text-[#F3EFE6]">
          {label}
        </span>
        <EagleMark className="h-8 w-9 opacity-90" />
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
  artVariant = "court",
  children,
}: {
  imageUrl: string | null;
  alt: string;
  label: string;
  backing?: "red" | "paper";
  rotateClass?: string;
  clipVariant?: "a" | "b" | "c";
  artVariant?: "court" | "match" | "crowd" | "player";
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
      <div
        aria-hidden="true"
        className={`absolute -inset-2.5 ${backingColor} ${clipClass} translate-x-1.5 translate-y-1.5`}
      />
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
          <IllustratedPosterPlaceholder label={label} artVariant={artVariant} />
        )}
        {children}
      </div>
    </div>
  );
}
