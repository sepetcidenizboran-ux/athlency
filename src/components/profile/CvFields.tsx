"use client";
import { useState } from "react";
import type { CareerRow, Honour } from "@/lib/cv";
import type { Locale } from "@/lib/i18n-core";
import { roleKind, roleOptions } from "@/lib/positions";
import type { ProfileTexts } from "@/lib/profile-i18n";

/*
  The CV part of the sign-up wizard and the profile editor: position / league (a menu built from the chosen sport),
  birth or founding year (menus), club city and venue, career rows (athletes) and achievement rows (year + title).
  Field names are read by cvFromForm() in src/lib/cv.ts.
*/
export type CvDefaults = { roleKey?: string; role?: string; born?: string; founded?: string; city?: string; venue?: string; career?: CareerRow[]; honours?: Honour[] };

const THIS_YEAR = new Date().getFullYear();
const range = (from: number, to: number) => Array.from({ length: from - to + 1 }, (_, i) => String(from - i));
const BORN = range(THIS_YEAR - 12, 1940);
const FOUNDED = range(THIS_YEAR, 1850);

/** Rows that can be added and removed; each keeps a stable key so React doesn't mix up typed values. */
function useRows<T extends object>(initial: T[] | undefined, empty: T) {
  const [rows, setRows] = useState<(T & { k: number })[]>(() => (initial?.length ? initial : [empty]).map((r, k) => ({ ...r, k })));
  const [nextKey, setNextKey] = useState(rows.length);
  return {
    rows,
    add: () => { setRows([...rows, { ...empty, k: nextKey }]); setNextKey(nextKey + 1); },
    remove: (k: number) => { setRows(rows.length > 1 ? rows.filter((x) => x.k !== k) : [{ ...empty, k: nextKey }]); setNextKey(nextKey + 1); },
  };
}

export function CvFields({ club, p, l, sports, sportNames = {}, d = {} }: {
  club: boolean; p: ProfileTexts; l: Locale; sports: string[]; sportNames?: Record<string, string>; d?: CvDefaults;
}) {
  const career = useRows<CareerRow>(d.career, { years: "", team: "" });
  const honours = useRows<Honour>(d.honours, { year: "", title: "" });
  const sel = (label: string, name: string, list: string[], def?: string) => (
    <div>
      <label className="label" htmlFor={name}>{label}</label>
      <select id={name} name={name} className="input" defaultValue={def ?? ""}>
        <option value="">{p.choose1}</option>
        {list.map((y) => <option key={y} value={y}>{y}</option>)}
      </select>
    </div>
  );
  const input = (label: string, name: string, def?: string) => (
    <div>
      <label className="label" htmlFor={name}>{label}</label>
      <input id={name} name={name} className="input" defaultValue={def ?? ""} maxLength={80} />
    </div>
  );
  const x = (onClick: () => void) => (
    <button type="button" onClick={onClick} className="text-sm text-[var(--muted)] hover:text-red-600 px-2 min-h-11" aria-label={p.removeRow}>✕</button>
  );
  return (
    <div className="grid gap-4">
      <div className="grid sm:grid-cols-2 gap-4">
        {/* the menu depends on the sport(s): rebuilt when they change */}
        <RoleField key={sports.join("|")} club={club} p={p} l={l} sports={sports} sportNames={sportNames} d={d} />
        {club ? sel(p.founded, "cv_founded", FOUNDED, d.founded) : sel(p.born, "cv_born", BORN, d.born)}
        {club && input(p.cityClub, "cv_city", d.city)}
        {club && input(p.venue, "cv_venue", d.venue)}
      </div>
      {!club && (
        <fieldset className="grid gap-2">
          <legend className="label">{p.career}</legend>
          <p className="text-xs text-[var(--muted)] -mt-1">{p.careerHint}</p>
          {career.rows.map((r) => (
            <div key={r.k} className="grid grid-cols-[6.5rem_1fr_auto] gap-2 items-center">
              <input name="career_years" aria-label={p.years} className="input" defaultValue={r.years} placeholder={p.yearsPh} maxLength={20} />
              <input name="career_team" aria-label={p.team} className="input" defaultValue={r.team} placeholder={p.teamPh} maxLength={60} />
              {x(() => career.remove(r.k))}
            </div>
          ))}
          {career.rows.length < 12 && <button type="button" className="text-sm font-semibold text-[var(--brand)] w-fit min-h-11" onClick={career.add}>{p.addRow}</button>}
        </fieldset>
      )}
      <fieldset className="grid gap-2">
        <legend className="label">{p.honours}</legend>
        {honours.rows.map((r) => (
          <div key={r.k} className="grid grid-cols-[6.5rem_1fr_auto] gap-2 items-center">
            <input name="honour_year" aria-label={p.honourYear} className="input" defaultValue={r.year} placeholder={p.honourYearPh} maxLength={12} inputMode="numeric" />
            <input name="honour_title" aria-label={p.honourTitle} className="input" defaultValue={r.title} placeholder={p.honourTitlePh} maxLength={120} />
            {x(() => honours.remove(r.k))}
          </div>
        ))}
        {honours.rows.length < 12 && <button type="button" className="text-sm font-semibold text-[var(--brand)] w-fit min-h-11" onClick={honours.add}>{p.addHonour}</button>}
      </fieldset>
    </div>
  );
}

/** Position (athletes) or league (clubs): a menu for the chosen sport(s); typed by hand only for a sport we don't list, or "Other" for clubs. */
function RoleField({ club, p, l, sports, sportNames, d }: { club: boolean; p: ProfileTexts; l: Locale; sports: string[]; sportNames: Record<string, string>; d: CvDefaults }) {
  const mine = club ? sports : sports.slice(0, 1);
  const groups = mine.map((s) => ({ sport: s, options: roleOptions(s, club, l) })).filter((g) => g.options.length);
  const label = club ? p.roleClub : roleKind(sports[0]) === "discipline" ? p.discipline : p.role;
  const known = groups.some((g) => g.options.some((o) => o.value === d.roleKey));
  const [value, setValue] = useState(known ? d.roleKey! : d.role ? "other" : "");

  if (!groups.length) {
    // a sport we have no list for ("Other"): written by hand
    return (
      <div>
        <label className="label" htmlFor="cv_role">{label}</label>
        <input id="cv_role" name="cv_role" className="input" defaultValue={d.role ?? ""} maxLength={60} placeholder={club ? p.rolePhClub : p.otherPh} />
        {!sports.length && <p className="text-xs text-[var(--muted)] mt-1">{p.pickSportFirst}</p>}
      </div>
    );
  }
  const opts = (g: (typeof groups)[number]) => g.options.map((o) => <option key={o.value} value={o.value}>{o.label}</option>);
  return (
    <div className="grid gap-2">
      <div>
        <label className="label" htmlFor="cv_role_key">{label}</label>
        <select id="cv_role_key" name="cv_role_key" className="input" value={value} onChange={(e) => setValue(e.target.value)}>
          <option value="">{p.choose1}</option>
          {groups.length > 1 ? groups.map((g) => <optgroup key={g.sport} label={sportNames[g.sport] ?? g.sport}>{opts(g)}</optgroup>) : opts(groups[0])}
          {club && <option value="other">{p.otherOpt}</option>}
        </select>
      </div>
      {value === "other" && (
        <input name="cv_role" aria-label={label} className="input" defaultValue={d.role ?? ""} maxLength={60} placeholder={p.rolePhClub} required autoFocus />
      )}
    </div>
  );
}
