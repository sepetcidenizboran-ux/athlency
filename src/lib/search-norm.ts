/** Lower-cases and strips accents so "baris", "BARIŞ" and "Barış" all match each other (Turkish-aware). */
export function norm(s: string): string {
  return s
    .toLocaleLowerCase("tr")
    .replace(/[ıİ]/g, "i")
    .replace(/ş/g, "s").replace(/ğ/g, "g").replace(/ç/g, "c").replace(/ö/g, "o").replace(/ü/g, "u")
    .normalize("NFD").replace(/[\u0300-\u036f]/g, "")
    .trim();
}

/** True when every typed word is the start of some word in the text ("b" → "Barış Alper Yılmaz", "alp yil" too). */
export function matchesPrefix(text: string, query: string): boolean {
  const words = norm(text).split(/[^\p{L}\p{N}]+/u).filter(Boolean);
  const typed = norm(query).split(/[^\p{L}\p{N}]+/u).filter(Boolean);
  return typed.length > 0 && typed.every((q) => words.some((w) => w.startsWith(q)));
}
