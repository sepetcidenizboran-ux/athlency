"use client";
import { useState } from "react";
import { addMonths, longDate, monthIndex, monthOf, type Month } from "@/lib/calendar";
import type { CalendarTexts } from "@/lib/calendar-i18n";
import { MonthView, type DayState } from "./MonthView";

/*
  The customer's date for an in-person service: a month calendar where only the athlete's open days can be picked.
  Sends the day as `name` (YYYY-MM-DD). With open days a pick is required; with none the form goes without a date.
*/
export function DatePicker({ name = "date", open, today, locale, c, hint, noDays }: {
  name?: string; open: string[]; today: string; locale: string; c: CalendarTexts; hint: string; noDays: string;
}) {
  const [value, setValue] = useState("");
  const free = new Set(open);
  const min = monthOf(today), max = addMonths(min, 12);
  // start on the month of the first open day
  const [month, setMonth] = useState<Month>(open.length && monthIndex(monthOf(open[0])) > monthIndex(min) ? monthOf(open[0]) : min);

  if (!open.length) return <p className="text-sm rounded-lg bg-[var(--brand-soft)] px-3 py-2.5">{noDays}</p>;
  const stateOf = (d: string): DayState => (d < today ? "past" : d === value ? "selected" : free.has(d) ? "open" : "off");
  const label = (d: string, s: DayState) => `${longDate(d, locale)} · ${s === "open" || s === "selected" ? c.available : c.unavailableDay}`;
  return (
    <fieldset className="grid gap-2">
      <legend className="label">{c.pick} *</legend>
      <p className="text-xs text-[var(--muted)] -mt-1">{hint}</p>
      <div className="rounded-xl border border-[var(--line)] p-3 sm:p-4 relative">
        <MonthView month={month} onMonth={setMonth} min={min} max={max} locale={locale} today={today}
          stateOf={stateOf} onDay={(d) => free.has(d) && setValue(d === value ? "" : d)} labelOf={label} prevLabel={c.prev} nextLabel={c.next} lockOff />
        {/* the value sent with the form; also stops the browser submitting without a pick */}
        <input name={name} value={value} onChange={() => {}} required tabIndex={-1} aria-hidden="true"
          className="absolute bottom-3 start-1/2 size-px opacity-0 pointer-events-none"
          ref={(el) => { el?.setCustomValidity(value ? "" : c.required); }} />
      </div>
      <p className="text-sm min-h-5" aria-live="polite">{value && <><span className="text-[var(--muted)]">{c.chosen}: </span><b>{longDate(value, locale)}</b></>}</p>
    </fieldset>
  );
}
