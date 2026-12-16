export const locales = ["tr", "en", "ar"] as const;
export type Locale = (typeof locales)[number];
export const defaultLocale: Locale = "en";
export const isLocale = (s: string): s is Locale => (locales as readonly string[]).includes(s);
export const dirOf = (l: Locale) => (l === "ar" ? "rtl" : "ltr");
/** Pick a localized string from an i18n JSON column. */
export function L(json: string | null | undefined, locale: Locale): string {
  if (!json) return "";
  try {
    const o = JSON.parse(json) as Record<string, string>;
    return o[locale] || o.en || o.tr || Object.values(o)[0] || "";
  } catch {
    return json;
  }
}
export const i18nJson = (tr: string, en: string, ar: string) => JSON.stringify({ tr, en, ar });
