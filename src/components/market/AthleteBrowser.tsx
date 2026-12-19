"use client";
/*
  Athletes directory: people, not services. Sport tabs across the top, a sticky bar with search,
  "what they offer" and sort, and large collector cards. Filters apply instantly and are mirrored
  into the address bar (the page template keeps /athletes mounted while they change).
*/
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { CollectorCover } from "@/components/home/CollectorCover";
import { ChipRail } from "@/components/home/Storefront";
import { ICON } from "@/components/home/TryOrderHero";
import { Popover } from "./MarketBrowser";
import { SportIcon } from "@/components/SportIcon";
import { matchesPrefix, norm } from "@/lib/search-norm";

export type Offer = "video" | "signed" | "social" | "event" | "corporate";
export const OFFERS: Offer[] = ["video", "signed", "social", "event", "corporate"];
type Sort = "recommended" | "popular" | "price_asc" | "newest" | "az";
const SORTS: Sort[] = ["recommended", "popular", "price_asc", "newest", "az"];

export type AthleteItem = {
  id: string; slug: string; href: string; name: string; image: string; kind: string; short: string;
  sports: { slug: string; name: string }[]; count: number; minPrice: string | null; minNum: number | null;
  sales: number; rank: number; createdAt: number; offers: Offer[]; services: string;
};
export type AthleteLabels = {
  all: string; search: string; searchPh: string; offer: string; anyOffer: string; offers: Record<Offer, string>;
  sort: string; sorts: Record<Sort, string>; results: string; clear: string; clearAll: string; from: string; soon: string; onRequest: string;
  services: string; prev: string; next: string; empty: string; emptyHint: string; emptySport: string; join: string; sportsLabel: string;
};

const Svg = ({ children, size = 16 }: { children: React.ReactNode; size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{children}</svg>
);
const OFFER_ICON: Record<Offer, React.ReactNode> = { ...ICON, corporate: <><path d="M4 20V8l8-4 8 4v12" /><path d="M9 20v-6h6v6M4 20h16" /></> };

function AthleteTile({ a, l }: { a: AthleteItem; l: AthleteLabels }) {
  return (
    <Link href={a.href} className="at-card group">
      <CollectorCover name={a.name} image={a.image} sport={a.sports[0]?.slug ?? ""} sportLabel={a.sports.map((s) => s.name).join(" · ")} kind={a.kind} className="aspect-[4/5]" />
      <span className="flex flex-col gap-2 p-3.5 flex-1">
        <span className="text-sm text-[var(--muted)] line-clamp-2 min-h-[2.5rem]">{a.short}</span>
        <span className="flex flex-wrap gap-1.5" aria-label={l.offer}>
          {a.offers.filter((o) => o !== "corporate").slice(0, 4).map((o) => (
            <span key={o} className="at-offer" title={l.offers[o]}><Svg size={14}>{OFFER_ICON[o]}</Svg><span className="sr-only sm:not-sr-only">{l.offers[o]}</span></span>
          ))}
        </span>
        <span className="mt-auto pt-2 flex items-end justify-between gap-2 border-t border-[var(--line)]">
          <span className="leading-tight">
            {!a.count ? <span className="font-bold text-[var(--muted)]">{l.soon}</span> : a.minPrice ? <><span className="block text-xs text-[var(--muted)]">{l.from}</span><span className="font-extrabold text-lg tabular-nums">{a.minPrice}</span></>
              : <span className="font-bold">{l.onRequest}</span>}
          </span>
          {a.count > 0 && <span className="text-xs text-[var(--muted)] pb-0.5">{a.count} {l.services}</span>}
          <span className="at-go" aria-hidden="true"><span className="rtl:-scale-x-100 inline-block">→</span></span>
        </span>
      </span>
    </Link>
  );
}

export function AthleteBrowser({ athletes, sports, labels: l, joinHref, initial }: {
  athletes: AthleteItem[]; sports: { slug: string; name: string; icon: string }[]; labels: AthleteLabels; joinHref: string;
  initial: { sport?: string; q?: string; offer?: string; sort?: string };
}) {
  const [sport, setSport] = useState<string | null>(initial.sport && sports.some((s) => s.slug === initial.sport) ? initial.sport : null);
  const [q, setQ] = useState(initial.q ?? "");
  const [offer, setOffer] = useState<Offer | null>(OFFERS.includes(initial.offer as Offer) ? (initial.offer as Offer) : null);
  const [sort, setSort] = useState<Sort>(SORTS.includes(initial.sort as Sort) ? (initial.sort as Sort) : "recommended");

  useEffect(() => {
    const u = new URLSearchParams();
    if (sport) u.set("sport", sport);
    if (q.trim()) u.set("q", q.trim());
    if (offer) u.set("offer", offer);
    if (sort !== "recommended") u.set("sort", sort);
    window.history.replaceState(null, "", `${window.location.pathname}${u.size ? `?${u}` : ""}`);
  }, [sport, q, offer, sort]);

  // name, sport or any service they offer ("video", "imzalı"…)
  const matchQ = (a: AthleteItem) => !q.trim() || matchesPrefix(`${a.name} ${a.sports.map((s) => s.name).join(" ")}`, q) || (norm(q).length >= 3 && norm(`${a.name} ${a.services}`).includes(norm(q)));
  const base = useMemo(() => athletes.filter((a) => matchQ(a) && (!offer || a.offers.includes(offer))),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [athletes, q, offer]);
  const list = useMemo(() => {
    const r = base.filter((a) => !sport || a.sports.some((s) => s.slug === sport));
    if (sort === "popular") return [...r].sort((a, b) => b.sales - a.sales);
    if (sort === "price_asc") return [...r].sort((a, b) => (a.minNum ?? Infinity) - (b.minNum ?? Infinity));
    if (sort === "newest") return [...r].sort((a, b) => b.createdAt - a.createdAt);
    if (sort === "az") return [...r].sort((a, b) => a.name.localeCompare(b.name, "tr"));
    return [...r].sort((a, b) => b.rank + b.sales - (a.rank + a.sales));
  }, [base, sport, sort]);
  const sportCount = (slug: string) => base.filter((a) => a.sports.some((s) => s.slug === slug)).length;
  const sportName = sports.find((s) => s.slug === sport)?.name;

  const chips = [
    ...(sport ? [{ key: "s", label: sportName ?? sport, clear: () => setSport(null) }] : []),
    ...(offer ? [{ key: "o", label: l.offers[offer], clear: () => setOffer(null) }] : []),
    ...(q.trim() ? [{ key: "q", label: `“${q.trim()}”`, clear: () => setQ("") }] : []),
  ];
  const clearAll = () => { setSport(null); setOffer(null); setQ(""); };
  const tab = (active: boolean) => `at-tab ${active ? "at-tab--on" : ""}`;

  return (
    <>
      {/* the wrapper ends where the grid ends, so the sticky bar stops before the closing section */}
      <div>
      {/* sticky bar: sport tabs + search / offer / sort */}
      <div className="mk-bar !mt-0">
        <div className="max-w-7xl mx-auto px-4 pt-3 pb-2.5 grid grid-cols-[minmax(0,1fr)] gap-2.5">
          <ChipRail label={l.sportsLabel} prev={l.prev} next={l.next}>
            <button type="button" aria-pressed={!sport} onClick={() => setSport(null)} className={tab(!sport)}>{l.all}<span className="at-tab__n">{base.length}</span></button>
            {sports.map((s) => (
              <button key={s.slug} type="button" aria-pressed={sport === s.slug}
                onClick={(e) => { setSport(sport === s.slug ? null : s.slug); e.currentTarget.scrollIntoView({ behavior: "smooth", block: "nearest", inline: "nearest" }); }}
                className={tab(sport === s.slug)}>
                <SportIcon slug={s.slug} size={17} className="at-tab__ico" />{s.name}<span className="at-tab__n">{sportCount(s.slug)}</span>
              </button>
            ))}
          </ChipRail>
          <div className="at-tools flex flex-wrap items-center gap-2">
            <label className="mk-search">
              <Svg size={18}><circle cx="11" cy="11" r="7" /><path d="m20 20-3.5-3.5" /></Svg>
              <input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder={l.searchPh} aria-label={l.search} autoComplete="off" enterKeyHint="search" />
              {q && <button type="button" onClick={() => setQ("")} aria-label={l.clear} className="mk-search__x"><Svg size={14}><path d="M6 6l12 12M18 6 6 18" /></Svg></button>}
            </label>
            <Popover label={l.offer} value={offer ? l.offers[offer] : undefined} active={!!offer}>
              {(close) => (
                <ul className="grid gap-0.5">
                  <li><button type="button" onClick={() => { setOffer(null); close(); }} className="mk-opt" aria-pressed={!offer}>{l.anyOffer}{!offer && <Svg><path d="m5 12.5 4.5 4.5L19 7.5" /></Svg>}</button></li>
                  {OFFERS.map((o) => (
                    <li key={o}><button type="button" onClick={() => { setOffer(offer === o ? null : o); close(); }} className="mk-opt" aria-pressed={offer === o}>
                      <span className="flex items-center gap-2.5"><span className="at-offer !p-1.5"><Svg size={15}>{OFFER_ICON[o]}</Svg></span>{l.offers[o]}</span>
                      {offer === o && <Svg><path d="m5 12.5 4.5 4.5L19 7.5" /></Svg>}
                    </button></li>
                  ))}
                </ul>
              )}
            </Popover>
            <div className="ms-auto">
              <Popover label={l.sort} value={l.sorts[sort]} active={false}>
                {(close) => (
                  <ul className="grid gap-0.5" role="listbox" aria-label={l.sort}>
                    {SORTS.map((s) => (
                      <li key={s}><button type="button" role="option" aria-selected={sort === s} onClick={() => { setSort(s); close(); }} className="mk-opt">
                        {l.sorts[s]}{sort === s && <Svg><path d="m5 12.5 4.5 4.5L19 7.5" /></Svg>}</button></li>
                    ))}
                  </ul>
                )}
              </Popover>
            </div>
          </div>
        </div>
      </div>

      <section className="max-w-7xl mx-auto px-4 pt-5" aria-live="polite">
        <div className="flex flex-wrap items-center gap-2 mb-5 min-h-9">
          <p className="text-sm text-[var(--muted)] me-2"><b className="text-[var(--text)] tabular-nums">{list.length}</b> {l.results}</p>
          {chips.map((c) => (
            <button key={c.key} type="button" onClick={c.clear} className="mk-active" aria-label={`${l.clear}: ${c.label}`}>
              {c.label}<Svg size={13}><path d="M6 6l12 12M18 6 6 18" /></Svg>
            </button>
          ))}
          {chips.length > 1 && <button type="button" onClick={clearAll} className="text-sm font-semibold text-[var(--brand)] underline underline-offset-4 decoration-[#c9bdf5] min-h-9 px-1">{l.clearAll}</button>}
        </div>
        {list.length ? (
          <ul key={`${sport}-${offer}-${sort}`} className="page-enter grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-3 md:gap-5">
            {list.map((a) => <li key={a.id}><AthleteTile a={a} l={l} /></li>)}
          </ul>
        ) : (
          <div className="mk-empty">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/img/empty/search.jpg" alt="" width={260} height={195} loading="lazy" className="w-44 h-auto mix-blend-multiply" />
            {/* a sport with nobody in it yet is an invitation, not a dead end */}
            <p className="font-bold text-lg mt-2">{sport && !q.trim() && !offer ? l.emptySport.replace("{sport}", sportName ?? "") : l.empty}</p>
            <p className="text-sm text-[var(--muted)]">{l.emptyHint}</p>
            <div className="mt-4 flex flex-wrap justify-center gap-2">
              <button type="button" onClick={clearAll} className="mk-more">{l.clearAll}</button>
              <Link href={joinHref} className="sf-buy !min-h-12 !px-5">{l.join}</Link>
            </div>
          </div>
        )}
      </section>
      </div>
    </>
  );
}
