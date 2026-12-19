"use client";
import { startTransition, useState } from "react";
import { setAvailabilityAction } from "@/app/actions/panel";
import { addMonths, horizonEnd, longDate, monthGrid, monthOf, weekday, type Month } from "@/lib/calendar";
import type { CalendarTexts } from "@/lib/calendar-i18n";
import { MonthView, type DayState } from "./MonthView";

/*
  The athlete's / club's availability calendar in the panel. A tap opens or closes a day and is saved at once
  (the screen changes first, and goes back if saving fails). Booked days (a paid order) can't be changed.
*/
export function AvailabilityEditor({ initial, booked, today, locale, c }: { initial: string[]; booked: string[]; today: string; locale: string; c: CalendarTexts }) {
  const [marked, setMarked] = useState(() => new Set(initial));
  const [month, setMonth] = useState<Month>(monthOf(today));
  const [error, setError] = useState(false);
  const taken = new Set(booked);
  const end = horizonEnd(today);
  const min = monthOf(today), max = addMonths(min, 12);

  const change = (days: string[], on: boolean) => {
    const list = days.filter((d) => d >= today && d <= end && !taken.has(d) && marked.has(d) !== on);
    if (!list.length) return;
    const before = marked;
    const next = new Set(marked);
    for (const d of list) { if (on) next.add(d); else next.delete(d); }
    setMarked(next); setError(false);
    startTransition(async () => {
      const r = await setAvailabilityAction(list, on).catch(() => ({ ok: false }));
      if (!r.ok) { setMarked(before); setError(true); }
    });
  };
  const stateOf = (d: string): DayState => (d < today ? "past" : taken.has(d) ? "booked" : marked.has(d) ? "marked" : "off");
  const label = (d: string, s: DayState) => `${longDate(d, locale)} · ${s === "booked" ? c.booked : s === "marked" ? c.open : s === "past" ? c.past : c.unavailableDay}`;
  const days = monthGrid(month).filter((d): d is string => !!d && d >= today);
  const inMonth = days.filter((d) => marked.has(d)).length;
  const total = [...marked].filter((d) => d >= today).length;
  const bulk = (text: string, pick: string[], on: boolean) => (
    <button type="button" className="btn btn-ghost text-xs min-h-9 px-3" onClick={() => change(pick, on)}>{text}</button>
  );

  return (
    <div className="grid gap-4">
      <div className="card p-4 sm:p-5">
        <MonthView month={month} onMonth={setMonth} min={min} max={max} locale={locale} today={today}
          stateOf={stateOf} onDay={(d) => change([d], !marked.has(d))} labelOf={label} prevLabel={c.prev} nextLabel={c.next} />
        <div className="flex flex-wrap gap-2 mt-4">
          {bulk(c.weekends, days.filter((d) => weekday(d) >= 5), true)}
          {bulk(c.weekdays, days.filter((d) => weekday(d) < 5), true)}
          {bulk(c.all, days, true)}
          {bulk(c.clear, days, false)}
        </div>
      </div>
      <div className="flex flex-wrap items-center justify-between gap-3 text-sm">
        <ul className="flex flex-wrap gap-x-4 gap-y-1 text-[var(--muted)]">
          <li className="flex items-center gap-1.5"><span className="cal__key" data-state="marked" />{c.open}</li>
          <li className="flex items-center gap-1.5"><span className="cal__key" data-state="booked" />{c.booked}</li>
        </ul>
        <p className="font-semibold" aria-live="polite">{c.countMonth.replace("{n}", String(inMonth))} · <span className="text-[var(--muted)]">{c.countAll.replace("{n}", String(total))}</span></p>
      </div>
      {error && <p role="alert" className="text-sm font-semibold text-red-600">{c.saveError}</p>}
      {total === 0 && <p className="text-sm rounded-lg bg-amber-50 text-amber-900 px-3 py-2.5">{c.none}</p>}
      {booked.length > 0 && <p className="text-xs text-[var(--muted)]">{c.bookedNote}</p>}
    </div>
  );
}
