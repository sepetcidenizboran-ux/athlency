"use client";
import { addMonths, monthGrid, monthIndex, monthName, parseYmd, weekdayNames, type Month } from "@/lib/calendar";

/*
  One month as a grid of day buttons, with previous / next month. Shared by the athlete's availability editor and the
  customer's date picker; they decide how each day looks and what a tap does.
*/
export type DayState = "past" | "off" | "open" | "marked" | "selected" | "booked";

export function MonthView({ month, onMonth, min, max, locale, today, stateOf, onDay, labelOf, prevLabel, nextLabel, lockOff = false }: {
  month: Month; onMonth: (m: Month) => void; min: Month; max: Month; locale: string; today: string;
  stateOf: (day: string) => DayState; onDay: (day: string) => void; labelOf: (day: string, s: DayState) => string;
  prevLabel: string; nextLabel: string; lockOff?: boolean; // lockOff: days that aren't open can't be tapped (customer side)
}) {
  const cells = monthGrid(month);
  const canPrev = monthIndex(month) > monthIndex(min), canNext = monthIndex(month) < monthIndex(max);
  const arrow = (dir: -1 | 1) => (
    <button type="button" onClick={() => onMonth(addMonths(month, dir))} disabled={dir < 0 ? !canPrev : !canNext}
      aria-label={dir < 0 ? prevLabel : nextLabel}
      className="grid place-items-center size-10 rounded-full border border-[var(--line)] hover:border-[var(--brand)] hover:text-[var(--brand)] disabled:opacity-30 disabled:pointer-events-none transition-colors">
      <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className="rtl:-scale-x-100">
        <path d={dir < 0 ? "m15 6-6 6 6 6" : "m9 6 6 6-6 6"} />
      </svg>
    </button>
  );
  return (
    <div className="cal">
      <div className="flex items-center justify-between gap-3 mb-3">
        {arrow(-1)}
        <p className="font-bold text-lg capitalize" aria-live="polite">{monthName(month, locale)}</p>
        {arrow(1)}
      </div>
      <div className="grid grid-cols-7 gap-1.5 text-center text-xs font-semibold text-[var(--muted)] mb-1.5" aria-hidden="true">
        {weekdayNames(locale).map((w) => <span key={w}>{w}</span>)}
      </div>
      {/* keyed by month: the new month fades in */}
      <div key={monthIndex(month)} className="cal__grid grid grid-cols-7 gap-1.5">
        {cells.map((day, i) => {
          if (!day) return <span key={`pad-${i}`} />;
          const s = stateOf(day);
          const disabled = s === "past" || s === "booked" || (lockOff && s === "off");
          return (
            <button key={day} type="button" className="cal__day" data-state={s} data-today={day === today || undefined}
              disabled={disabled} aria-pressed={s === "marked" || s === "selected"} aria-label={labelOf(day, s)} onClick={() => onDay(day)}>
              {parseYmd(day).d}
            </button>
          );
        })}
      </div>
    </div>
  );
}
