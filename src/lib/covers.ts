/*
  Default artwork, so a service card or an athlete without an uploaded photo still looks finished.
  Real photos always win: these are only used when the admin has not set an image.
  Files live in /public/img (see covers/, athletes/).
*/

const COVER = (n: string) => `/img/covers/${n}.jpg`;

/** Cover for a service card, by category (and a few name hints for digital items). */
export function coverFor(category: string, name = ""): string | null {
  const n = name.toLowerCase();
  switch (category) {
    case "DIGITAL":
      return /story|reels|tiktok|insta|post|paylaşım|gönderi|منشور|ستوري/.test(n) ? COVER("reels") : COVER("video");
    case "PRODUCTS":
      return /koleksiyon|kart|paket|collect|bundle|card|مجموعة/.test(n) ? COVER("signed-mockup") : COVER("signed-photo");
    case "APPEARANCES":
      return COVER("training");
    case "CLUB":
      return COVER("vip");
    case "PROJECTS":
      return COVER("partnership");
    default:
      return null;
  }
}

const ATHLETE_BY_SPORT: Record<string, string> = {
  football: "football", volleyball: "volleyball", basketball: "basketball", tennis: "tennis", swimming: "swimming",
  handball: "volleyball", wrestling: "basketball", boxing: "basketball", athletics: "football",
  "table-tennis": "tennis", golf: "tennis", skiing: "swimming", cycling: "football", gymnastics: "volleyball",
  taekwondo: "basketball", weightlifting: "basketball", esports: "football", motorsport: "football",
};

/** Placeholder portrait for a vendor with no photo yet. Clubs get the stadium picture. */
export function athletePlaceholder(kind: string, sports: string[]): string {
  if (kind === "CLUB") return "/img/athletes/club.jpg";
  const file = ATHLETE_BY_SPORT[sports[0] ?? ""] ?? "football";
  return `/img/athletes/${file}.jpg`;
}

/** True for the generic pictures above (sport stand-ins, club picture) and colour placeholders — not a real photo. */
export function isStandIn(image: string): boolean {
  if (!image.startsWith("/")) return true;
  return image === "/img/athletes/club.jpg" || Object.values(ATHLETE_BY_SPORT).some((f) => image === `/img/athletes/${f}.jpg`);
}
