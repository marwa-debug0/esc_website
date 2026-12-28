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
  presidentName: process.env.NEXT_PUBLIC_PRESIDENT_NAME || "HAMZY SAAD",
  presidentEmail:
    process.env.NEXT_PUBLIC_PRESIDENT_EMAIL || "hamzysaad@gmail.com",
  developers: [
    {
      name: process.env.NEXT_PUBLIC_DEV_1_NAME || "EL ATLASSI MARWA",
      email: process.env.NEXT_PUBLIC_DEV_1_EMAIL || "marwaelatlassi2005@gmail.com",
    },
    {
      name: process.env.NEXT_PUBLIC_DEV_2_NAME || "LAHBOUB WIAM",
      email: process.env.NEXT_PUBLIC_DEV_2_EMAIL || "lahboubwiam27@gmail.com",
    },
  ],
};

export function toMailtoHref(value: string): string {
  const emailMatch = value.match(/[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/);
  return `mailto:${emailMatch ? emailMatch[0] : value.trim()}`;
}
