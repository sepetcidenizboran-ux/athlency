/*
  The "About" CV of an athlete or club, stored as JSON in Vendor.cv (and VendorApplication.profile.cv at sign-up).
  Language-neutral facts (years, team and city names) are shared. The position / league is a key from
  src/lib/positions.ts, shown in the viewer's language; one typed by hand (a sport or league not in the list) and the
  achievement titles are kept per language, so editing in Turkish leaves the English and Arabic versions alone.
*/
import type { Locale } from "./i18n-core";
import { isRoleKey, roleLabel } from "./positions";

type PerLang<T> = Partial<Record<Locale, T>>;
export type CareerRow = { years: string; team: string };
export type Honour = { year: string; title: string };
export type CV = {
  born?: string;      // athletes: birth year
  founded?: string;   // clubs: founding year
  city?: string;      // clubs: city (athletes had a hometown once; no longer asked or shown)
  venue?: string;     // clubs: stadium / arena
  roleKey?: string;            // athletes: position · clubs: league — "sport:key" from positions.ts
  role?: PerLang<string>;      // the same, typed by hand when it isn't in the list
  career?: CareerRow[];        // athletes: teams, newest first
  honours?: PerLang<(Honour | string)[]>; // achievements, newest first (plain strings: the first version, one per line)
};

export function parseCV(json: string | null | undefined): CV {
  if (!json) return {};
  try {
    const v = JSON.parse(json);
    return v && typeof v === "object" && !Array.isArray(v) ? (v as CV) : {};
  } catch {
    return {};
  }
}

/** The value for this language, falling back to English, then Turkish, then any. */
export function pick<T>(o: PerLang<T> | undefined, l: Locale): T | undefined {
  if (!o) return undefined;
  return o[l] ?? o.en ?? o.tr ?? Object.values(o)[0];
}

/** Position / league in this language. */
export const roleOf = (cv: CV, l: Locale) => roleLabel(cv.roleKey, l) ?? pick(cv.role, l);

/** Achievements in this language as { year, title } rows. */
export const honoursOf = (cv: CV, l: Locale): Honour[] =>
  (pick(cv.honours, l) ?? []).map((h) => (typeof h === "string" ? { year: "", title: h } : h)).filter((h) => h?.title);

const clip = (s: string, n: number) => s.trim().slice(0, n);
const text = (f: FormData, k: string, n = 80) => clip(String(f.get(k) ?? ""), n);
const year = (f: FormData, k: string) => (/^(18|19|20)\d{2}$/.test(text(f, k, 4)) ? text(f, k, 4) : undefined);

/** Reads the CV fields of a form into `prev`, replacing this language's texts and the shared facts. */
export function cvFromForm(f: FormData, l: Locale, prev: CV = {}): CV {
  const club = String(f.get("kind") ?? "") === "CLUB" || f.has("cv_founded");
  const years = f.getAll("career_years").map(String), teams = f.getAll("career_team").map(String);
  const career = teams.map((team, i) => ({ years: clip(years[i] ?? "", 20), team: clip(team, 60) })).filter((r) => r.team).slice(0, 12);
  const hy = f.getAll("honour_year").map(String), ht = f.getAll("honour_title").map(String);
  const honours = ht.map((title, i) => ({ year: clip(hy[i] ?? "", 12), title: clip(title, 120) })).filter((h) => h.title).slice(0, 12);
  // a pick from the list, or "other" + a typed text
  const key = text(f, "cv_role_key", 60);
  const roleKey = key && key !== "other" && isRoleKey(key) ? key : undefined;
  const typed = roleKey ? "" : text(f, "cv_role", 60);
  const out: CV = {
    ...prev,
    born: club ? undefined : year(f, "cv_born"),
    founded: club ? year(f, "cv_founded") : undefined,
    city: club ? text(f, "cv_city", 60) || undefined : undefined,
    venue: club ? text(f, "cv_venue", 80) || undefined : undefined,
    career: !club && career.length ? career : undefined,
    roleKey,
    role: roleKey ? undefined : { ...prev.role, [l]: typed || undefined },
    honours: { ...prev.honours, [l]: honours.length ? honours : undefined },
  };
  return JSON.parse(JSON.stringify(out)); // drops the undefined keys
}

/** True when the CV says something worth a section on the profile. */
export const hasCV = (cv: CV) => !!(cv.born || cv.founded || cv.city || cv.venue || cv.career?.length || cv.roleKey || Object.keys(cv.role ?? {}).length || Object.values(cv.honours ?? {}).some((h) => h?.length));
