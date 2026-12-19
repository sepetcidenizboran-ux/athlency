/*
  Service names are shown in Title Case: every word starts with a capital, except conjunctions and short
  linking words ("ve", "ile", "and", "of"…). The first word is always capitalised. Only the first letter
  of a word changes, so brand spellings like "TikTok" or "VIP" stay as they are. Turkish uses i → İ.
*/
const SMALL: Record<string, Set<string>> = {
  tr: new Set(["ve", "veya", "ile", "ya", "da", "de", "ki", "ama", "fakat", "ancak", "ise", "hem", "ne", "için"]),
  en: new Set(["and", "or", "nor", "but", "of", "for", "to", "in", "on", "at", "by", "with", "a", "an", "the", "per", "vs"]),
};
// units that stay lower case after a number ("15 sn", "30 dk")
const UNITS = new Set(["sn", "dk", "s", "min", "sec"]);

export function titleCase(text: string, locale: string): string {
  if (locale === "ar") return text; // Arabic has no letter case
  const lang = locale === "tr" ? "tr" : "en";
  const small = SMALL[lang];
  let first = true;
  let prev = "";
  // split into words while keeping the separators (spaces, "/", "-", "(", "&"…)
  return text.split(/([\s/\-–()&·,+]+)/).map((part) => {
    if (!part || /^[\s/\-–()&·,+]+$/.test(part)) return part;
    const lower = part.toLocaleLowerCase(lang);
    const keep = (!first && small.has(lower)) || (UNITS.has(lower) && /^\d+$/.test(prev));
    first = false;
    prev = part;
    if (keep) return part;
    return part.charAt(0).toLocaleUpperCase(lang) + part.slice(1);
  }).join("");
}

/** Title-cases every language of a stored `{ tr, en, ar }` name. */
export function titleCaseJSON(json: string): string {
  try {
    const o = JSON.parse(json) as Record<string, string>;
    return JSON.stringify(Object.fromEntries(Object.entries(o).map(([k, v]) => [k, typeof v === "string" ? titleCase(v, k) : v])));
  } catch {
    return json;
  }
}
