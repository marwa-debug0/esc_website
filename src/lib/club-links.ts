/**
 * Hand-maintained Instagram statistics for ENSIAS Sports Club.
 * Update these values manually whenever the club's follower/post counts change.
 * Set to `null` to hide them from public UI.
 */
export const INSTAGRAM_STATS: { followers: number; posts: number } | null = {
  followers: 1953,
  posts: 226,
};

export function getRealWhatsAppUrl(): string | null {
  const raw = process.env.NEXT_PUBLIC_CLUB_WHATSAPP?.trim();
  if (!raw) return null;
  const lower = raw.toLowerCase();
  if (lower.includes("placeholder") || lower.includes("212600000000")) {
    return null;
  }
  return raw;
}

export const CLUB_LINKS = {
  instagram:
    process.env.NEXT_PUBLIC_CLUB_INSTAGRAM || "https://www.instagram.com/ensias_sports_club/",
  linkedin:
    process.env.NEXT_PUBLIC_CLUB_LINKEDIN ||
    "https://www.linkedin.com/company/ensias-sports-club/posts/",
  whatsapp: getRealWhatsAppUrl(),
  clubEmail: process.env.NEXT_PUBLIC_CLUB_EMAIL || "clubsportif.ensias@gmail.com",
};

export function toMailtoHref(value: string): string {
  const emailMatch = value.match(/[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/);
  return `mailto:${emailMatch ? emailMatch[0] : value.trim()}`;
}
