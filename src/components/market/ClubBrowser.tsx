"use client";
/*
  Clubs directory: wide "club sheet" cards (cover + what the club offers, with prices) instead of a portrait grid,
  because a club is chosen for its experiences, not its face. Sport tabs and search appear only when there are
  enough clubs to need them.
*/
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { CollectorCover } from "@/components/home/CollectorCover";
import { SportIcon } from "@/components/SportIcon";
import { matchesPrefix } from "@/lib/search-norm";

export type ClubItem = {
  id: string; slug: string; href: string; name: string; image: string; short: string; long: string;
  sports: { slug: string; name: string }[]; count: number; minPrice: string | null;
  services: { id: string; name: string; href: string; price: string | null; b2b: boolean }[];
};
export type ClubLabels = {
  all: string; search: string; searchPh: string; results: string; clear: string; from: string; soon: string; onRequest: string;
  services: string; view: string; corp: string; more: string; empty: string; join: string;
};

const Svg = ({ children, size = 16 }: { children: React.ReactNode; size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{children}</svg>
);
const SHOWN = 4;

function ClubSheet({ c, l }: { c: ClubItem; l: ClubLabels }) {
  return (
    <article className="cl-card">
      <Link href={c.href} className="cl-card__cover" aria-label={c.name}>
        <CollectorCover name={c.name} image={c.image} sport={c.sports[0]?.slug ?? ""} sportLabel={c.sports.map((s) => s.name).join(" · ")} kind="CLUB" size="lg" className="h-full" />
      </Link>
      <div className="cl-card__body">
        <div className="flex flex-wrap items-start justify-between gap-x-4 gap-y-1">
          <h3 className="text-2xl font-extrabold tracking-tight"><Link href={c.href} className="hover:text-[var(--brand)] transition-colors">{c.name}</Link></h3>
          <p className="text-sm text-[var(--muted)] pt-1.5 flex items-center gap-1.5">
            {c.sports[0] && <SportIcon slug={c.sports[0].slug} size={16} />}{c.sports.map((s) => s.name).join(" · ")} · {c.count ? `${c.count} ${l.services}` : l.soon}
          </p>
        </div>
        <p className="mt-2 text-[var(--muted)] max-w-[60ch]">{c.long || c.short}</p>
        <ul className="cl-services mt-5">
          {c.services.slice(0, SHOWN).map((s) => (
            <li key={s.id}>
              <Link href={s.href} className="cl-row">
                <span className="min-w-0 truncate font-semibold">{s.name}</span>
                {s.b2b && <span className="cl-tag">{l.corp}</span>}
                <span className="ms-auto font-extrabold tabular-nums whitespace-nowrap">{s.price ?? l.onRequest}</span>
                <span className="cl-row__go" aria-hidden="true"><span className="rtl:-scale-x-100 inline-block">→</span></span>
              </Link>
            </li>
          ))}
        </ul>
        <div className="mt-5 flex flex-wrap items-center gap-3">
          <Link href={c.href} className="ink-btn">{l.view}<span className="rtl:-scale-x-100 inline-block" aria-hidden="true">→</span></Link>
          {c.services.length > SHOWN && <span className="text-sm text-[var(--muted)]">{l.more.replace("{n}", String(c.services.length - SHOWN))}</span>}
        </div>
      </div>
    </article>
  );
}

export function ClubBrowser({ clubs, sports, labels: l, joinHref, initial }: {
  clubs: ClubItem[]; sports: { slug: string; name: string }[]; labels: ClubLabels; joinHref: string; initial: { sport?: string; q?: string };
}) {
  const [sport, setSport] = useState<string | null>(initial.sport && sports.some((s) => s.slug === initial.sport) ? initial.sport : null);
  const [q, setQ] = useState(initial.q ?? "");
  useEffect(() => {
    const u = new URLSearchParams();
    if (sport) u.set("sport", sport);
    if (q.trim()) u.set("q", q.trim());
    window.history.replaceState(null, "", `${window.location.pathname}${u.size ? `?${u}` : ""}`);
  }, [sport, q]);
  const list = useMemo(() => clubs.filter((c) =>
    (!sport || c.sports.some((s) => s.slug === sport)) &&
    (!q.trim() || matchesPrefix(`${c.name} ${c.sports.map((s) => s.name).join(" ")} ${c.services.map((s) => s.name).join(" ")}`, q))), [clubs, sport, q]);
  // tools only earn their place once there is something to narrow down
  const tools = clubs.length > 3;
  const tab = (on: boolean) => `at-tab ${on ? "at-tab--on" : ""}`;

  return (
    <section className="max-w-7xl mx-auto px-4" aria-live="polite">
      {(tools || sports.length > 1) && (
        <div className="flex flex-wrap items-center gap-2 mb-6">
          <button type="button" aria-pressed={!sport} onClick={() => setSport(null)} className={tab(!sport)}>{l.all}<span className="at-tab__n">{clubs.length}</span></button>
          {sports.map((s) => (
            <button key={s.slug} type="button" aria-pressed={sport === s.slug} onClick={() => setSport(sport === s.slug ? null : s.slug)} className={tab(sport === s.slug)}>
              <SportIcon slug={s.slug} size={17} className="at-tab__ico" />{s.name}<span className="at-tab__n">{clubs.filter((c) => c.sports.some((x) => x.slug === s.slug)).length}</span>
            </button>
          ))}
          {tools && (
            <label className="mk-search ms-auto">
              <Svg size={18}><circle cx="11" cy="11" r="7" /><path d="m20 20-3.5-3.5" /></Svg>
              <input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder={l.searchPh} aria-label={l.search} autoComplete="off" />
              {q && <button type="button" onClick={() => setQ("")} aria-label={l.clear} className="mk-search__x"><Svg size={14}><path d="M6 6l12 12M18 6 6 18" /></Svg></button>}
            </label>
          )}
        </div>
      )}
      {list.length ? (
        <ul key={`${sport}-${q}`} className="page-enter grid gap-5">
          {list.map((c) => <li key={c.id}><ClubSheet c={c} l={l} /></li>)}
        </ul>
      ) : (
        <div className="mk-empty">
          <p className="font-bold text-lg">{l.empty}</p>
          <div className="mt-4 flex flex-wrap justify-center gap-2">
            <button type="button" onClick={() => { setSport(null); setQ(""); }} className="mk-more">{l.clear}</button>
            <Link href={joinHref} className="sf-buy !min-h-12 !px-5">{l.join}</Link>
          </div>
        </div>
      )}
    </section>
  );
}
