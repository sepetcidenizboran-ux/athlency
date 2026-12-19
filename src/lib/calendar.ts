/*
  Plain calendar maths on "YYYY-MM-DD" strings, safe on the server and in the browser alike (no time zones involved:
  every Date here is UTC midnight, only used to step through days and to name months and weekdays).
*/
export const HORIZON_MONTHS = 12; // how far ahead days can be opened / booked

const pad = (n: number) => String(n).padStart(2, "0");
export const ymd = (y: number, m: number, d: number) => `${y}-${pad(m + 1)}-${pad(d)}`; // m: 0-11
export const parseYmd = (s: string) => { const [y, m, d] = s.split("-").map(Number); return { y, m: m - 1, d }; };
export const isYmd = (s: string) => /^\d{4}-\d{2}-\d{2}$/.test(s) && !Number.isNaN(Date.parse(`${s}T00:00:00Z`));

/** Today in Türkiye, where the athletes and the events are. */
export function todayTR(): string {
  return new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Istanbul", year: "numeric", month: "2-digit", day: "2-digit" }).format(new Date());
}

export type Month = { y: number; m: number };
export const monthOf = (s: string): Month => { const { y, m } = parseYmd(s); return { y, m }; };
export const addMonths = ({ y, m }: Month, n: number): Month => { const t = y * 12 + m + n; return { y: Math.floor(t / 12), m: t % 12 }; };
export const monthIndex = ({ y, m }: Month) => y * 12 + m;
export const lastDayOf = (s: string) => { const { y, m } = monthOf(s); return ymd(y, m, new Date(Date.UTC(y, m + 1, 0)).getUTCDate()); };
/** The last day that can be opened or booked. */
export const horizonEnd = (today: string) => lastDayOf(ymd(addMonths(monthOf(today), HORIZON_MONTHS).y, addMonths(monthOf(today), HORIZON_MONTHS).m, 1));

/** The days of a month laid out in weeks starting on Monday; null = padding before the 1st / after the last day. */
export function monthGrid({ y, m }: Month): (string | null)[] {
  const days = new Date(Date.UTC(y, m + 1, 0)).getUTCDate();
  const lead = (new Date(Date.UTC(y, m, 1)).getUTCDay() + 6) % 7; // Monday = 0
  const cells: (string | null)[] = Array(lead).fill(null);
  for (let d = 1; d <= days; d++) cells.push(ymd(y, m, d));
  while (cells.length % 7) cells.push(null);
  return cells;
}
export const weekday = (s: string) => { const { y, m, d } = parseYmd(s); return (new Date(Date.UTC(y, m, d)).getUTCDay() + 6) % 7; }; // Monday = 0

const tag = (l: string) => (l === "tr" ? "tr-TR" : l === "ar" ? "ar-EG-u-nu-latn" : "en-GB");
export const monthName = ({ y, m }: Month, l: string) =>
  new Intl.DateTimeFormat(tag(l), { month: "long", year: "numeric", timeZone: "UTC" }).format(new Date(Date.UTC(y, m, 1)));
/** Monday … Sunday, short. */
export const weekdayNames = (l: string) =>
  Array.from({ length: 7 }, (_, i) => new Intl.DateTimeFormat(tag(l), { weekday: "short", timeZone: "UTC" }).format(new Date(Date.UTC(2024, 0, 1 + i))));
/** "Saturday, 14 March 2027" in the reader's language. */
export const longDate = (s: string, l: string) => {
  const { y, m, d } = parseYmd(s);
  return new Intl.DateTimeFormat(tag(l), { weekday: "long", day: "numeric", month: "long", year: "numeric", timeZone: "UTC" }).format(new Date(Date.UTC(y, m, d)));
};
