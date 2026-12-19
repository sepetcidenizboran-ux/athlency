"use client";
/*
  Marketplace: every service on the site, browsable without a page reload.
  Category tiles on top, a sticky toolbar (search · sport · price · sort) instead of a sidebar form,
  removable filter chips, and on phones a bottom sheet with the same filters. The URL follows the filters,
  so a filtered view can be shared or bookmarked.
*/
import { useEffect, useMemo, useRef, useState } from "react";
import { ServiceCard } from "@/components/home/Storefront";
import { SportIcon } from "@/components/SportIcon";
import { matchesPrefix, norm } from "@/lib/search-norm";
import type { MarketService } from "@/lib/services";

import { CATS, type Cat } from "@/lib/market-cats";
type Sort = "recommended" | "popular" | "price_asc" | "price_desc" | "newest";
const SORTS: Sort[] = ["recommended", "popular", "price_asc", "price_desc", "newest"];

export type MarketLabels = {
  cats: Record<Cat, { name: string; desc: string; img: string }>;
  all: string; allCats: string; search: string; searchPh: string; sport: string; allSports: string; price: string; sort: string;
  sorts: Record<Sort, string>; results: string; clear: string; clearAll: string; filters: string; show: string; apply: string;
  min: string; max: string; any: string; onRequest: string; buy: string; ask: string; days: string; more: string;
  empty: string; emptyHint: string; count: string; prev: string; next: string; close: string; corpOnly: string;
};
type Range = { min: number | null; max: number | null };

const Svg = ({ children, size = 18 }: { children: React.ReactNode; size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{children}</svg>
);
const Chevron = () => <Svg size={14}><path d="m6 9 6 6 6-6" /></Svg>;
const PAGE = 24;

/** price presets in the visitor's currency */
function presets(currency: string): Range[] {
  return currency === "TRY"
    ? [{ min: null, max: 2500 }, { min: 2500, max: 10000 }, { min: 10000, max: 50000 }, { min: 50000, max: null }]
    : [{ min: null, max: 100 }, { min: 100, max: 500 }, { min: 500, max: 1500 }, { min: 1500, max: null }];
}

/** "recommended": one service per athlete in turn (best-ranked athletes first), so the grid doesn't open on one person */
function interleave(list: MarketService[]) {
  const by = new Map<string, MarketService[]>();
  for (const s of list) by.set(s.vendorSlug, [...(by.get(s.vendorSlug) ?? []), s]);
  const groups = [...by.values()].sort((a, b) => b[0].vendorRank - a[0].vendorRank);
  const out: MarketService[] = [];
  for (let i = 0; out.length < list.length; i++) groups.forEach((g) => g[i] && out.push(g[i]));
  return out;
}

/** small dropdown panel under a toolbar button; Esc or a click outside closes it */
export function Popover({ label, value, active, children, wide = false }: { label: string; value?: string; active: boolean; children: (close: () => void) => React.ReactNode; wide?: boolean }) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!open) return;
    const onDoc = (e: MouseEvent) => { if (!ref.current?.contains(e.target as Node)) setOpen(false); };
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") setOpen(false); };
    document.addEventListener("mousedown", onDoc);
    document.addEventListener("keydown", onKey);
    return () => { document.removeEventListener("mousedown", onDoc); document.removeEventListener("keydown", onKey); };
  }, [open]);
  return (
    <div ref={ref} className="relative">
      <button type="button" aria-expanded={open} onClick={() => setOpen(!open)} className={`mk-tool ${active ? "mk-tool--on" : ""}`}>
        <span className="text-[var(--muted)] font-medium">{label}</span>
        {value && <span className="font-semibold truncate max-w-[9rem]">{value}</span>}
        <Chevron />
      </button>
      {open && <div className={`mk-pop ${wide ? "w-[min(26rem,calc(100vw-2rem))]" : "w-64"}`}>{children(() => setOpen(false))}</div>}
    </div>
  );
}

export function MarketBrowser({ services, sports, labels: l, currency, locale, initial }: {
  services: MarketService[]; sports: { slug: string; name: string; icon: string }[]; labels: MarketLabels; currency: string; locale: string;
  initial: { category?: string; sport?: string; q?: string; min?: string; max?: string; sort?: string };
}) {
  const num = (s?: string) => (s && !isNaN(Number(s)) ? Number(s) : null);
  const [cat, setCat] = useState<Cat | null>(CATS.includes(initial.category as Cat) ? (initial.category as Cat) : null);
  const [sport, setSport] = useState<string | null>(initial.sport && sports.some((s) => s.slug === initial.sport) ? initial.sport : null);
  const [q, setQ] = useState(initial.q ?? "");
  const [range, setRange] = useState<Range>({ min: num(initial.min), max: num(initial.max) });
  const [sort, setSort] = useState<Sort>(SORTS.includes(initial.sort as Sort) ? (initial.sort as Sort) : "recommended");
  // how many cards are shown; resets to one page whenever the filters change (keyed by the filter signature)
  const sig = `${cat}|${sport}|${q}|${range.min}|${range.max}|${sort}`;
  const [shownFor, setShownFor] = useState({ sig: "", n: PAGE });
  const limit = shownFor.sig === sig ? shownFor.n : PAGE;
  const [sheet, setSheet] = useState(false);
  const gridTop = useRef<HTMLDivElement>(null);

  // keep the address bar in step with the filters (no navigation, no scroll jump)
  useEffect(() => {
    const u = new URLSearchParams();
    if (cat) u.set("category", cat);
    if (sport) u.set("sport", sport);
    if (q.trim()) u.set("q", q.trim());
    if (range.min != null) u.set("min", String(range.min));
    if (range.max != null) u.set("max", String(range.max));
    if (sort !== "recommended") u.set("sort", sort);
    window.history.replaceState(null, "", `${window.location.pathname}${u.size ? `?${u}` : ""}`);
  }, [cat, sport, q, range, sort]);
  // the sheet locks the page behind it
  useEffect(() => {
    document.documentElement.style.overflow = sheet ? "hidden" : "";
    return () => { document.documentElement.style.overflow = ""; };
  }, [sheet]);

  const priced = range.min != null || range.max != null;
  const matchQ = (s: MarketService) => !q.trim() || matchesPrefix(`${s.name} ${s.vendor} ${s.sport}`, q) || (norm(q).length >= 3 && norm(`${s.name} ${s.vendor}`).includes(norm(q)));
  const inRange = (s: MarketService) => !priced || (s.priceNum != null && (range.min == null || s.priceNum >= range.min) && (range.max == null || s.priceNum <= range.max));
  // everything except the category, so the tiles can show how many each would give
  const base = useMemo(() => services.filter((s) => (!sport || s.sports.includes(sport)) && matchQ(s) && inRange(s)),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [services, sport, q, range]);
  const list = useMemo(() => {
    const r = base.filter((s) => !cat || s.category === cat);
    const byPrice = (dir: 1 | -1) => (a: MarketService, b: MarketService) =>
      a.priceNum == null ? 1 : b.priceNum == null ? -1 : dir * (a.priceNum - b.priceNum);
    if (sort === "price_asc") return [...r].sort(byPrice(1));
    if (sort === "price_desc") return [...r].sort(byPrice(-1));
    if (sort === "popular") return [...r].sort((a, b) => b.sales - a.sales);
    if (sort === "newest") return [...r].sort((a, b) => b.createdAt - a.createdAt);
    return interleave(r);
  }, [base, cat, sort]);
  const catCount = (c: Cat) => base.filter((s) => s.category === c).length;
  const sportCount = (slug: string) => services.filter((s) => s.sports.includes(slug) && (!cat || s.category === cat)).length;

  const money = (n: number) => new Intl.NumberFormat(locale === "ar" ? "ar" : locale === "tr" ? "tr-TR" : "en-US", { style: "currency", currency, maximumFractionDigits: 0 }).format(n);
  const rangeLabel = (r: Range) => r.min != null && r.max != null ? `${money(r.min)} – ${money(r.max)}` : r.min != null ? `${money(r.min)}+` : r.max != null ? `≤ ${money(r.max)}` : l.any;
  const sportName = sports.find((s) => s.slug === sport)?.name;
  const chips: { key: string; label: string; clear: () => void }[] = [
    ...(cat ? [{ key: "cat", label: l.cats[cat].name, clear: () => setCat(null) }] : []),
    ...(sport ? [{ key: "sport", label: sportName ?? sport, clear: () => setSport(null) }] : []),
    ...(priced ? [{ key: "price", label: rangeLabel(range), clear: () => setRange({ min: null, max: null }) }] : []),
    ...(q.trim() ? [{ key: "q", label: `“${q.trim()}”`, clear: () => setQ("") }] : []),
  ];
  const clearAll = () => { setCat(null); setSport(null); setRange({ min: null, max: null }); setQ(""); };
  const pickCat = (c: Cat | null) => {
    setCat((cur) => (cur === c ? null : c));
    requestAnimationFrame(() => {
      const el = gridTop.current;
      if (el && el.getBoundingClientRect().top > window.innerHeight * 0.7) el.scrollIntoView({ behavior: "smooth", block: "start" });
    });
  };

  // shared filter bodies (popover on desktop, sheet on phones)
  const sportBody = (done?: () => void) => (
    <div className="flex flex-wrap gap-2">
      <button type="button" aria-pressed={!sport} onClick={() => { setSport(null); done?.(); }} className="mk-chip">{l.allSports}</button>
      {sports.map((s) => {
        const n = sportCount(s.slug);
        return (
          <button key={s.slug} type="button" aria-pressed={sport === s.slug} disabled={!n && sport !== s.slug}
            onClick={() => { setSport(sport === s.slug ? null : s.slug); done?.(); }} className="mk-chip">
            <SportIcon slug={s.slug} size={17} className="mk-chip__ico" />{s.name}<span className="mk-chip__n">{n}</span>
          </button>
        );
      })}
    </div>
  );
  const priceBody = (done?: () => void) => (
    <PriceBody range={range} presets={presets(currency)} label={rangeLabel} l={l}
      onChange={(r) => { setRange(r); done?.(); }} />
  );
  const sortBody = (done?: () => void) => (
    <ul className="grid gap-0.5" role="listbox" aria-label={l.sort}>
      {SORTS.map((s) => (
        <li key={s}><button type="button" role="option" aria-selected={sort === s} onClick={() => { setSort(s); done?.(); }}
          className="mk-opt">{l.sorts[s]}{sort === s && <Svg size={16}><path d="m5 12.5 4.5 4.5L19 7.5" /></Svg>}</button></li>
      ))}
    </ul>
  );
  const activeCount = (sport ? 1 : 0) + (priced ? 1 : 0) + (sort !== "recommended" ? 1 : 0);

  return (
    <>
      {/* categories: picture tiles that also act as the first filter */}
      <section className="relative z-10 max-w-7xl mx-auto px-4 -mt-16 md:-mt-20" aria-label={l.allCats}>
        <ul className="mk-cats">
          {CATS.map((c) => (
            <li key={c}>
              <button type="button" aria-pressed={cat === c} onClick={() => pickCat(c)} className="mk-cat group">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={l.cats[c].img} alt="" loading="lazy" decoding="async" className="mk-cat__img" />
                <span className="mk-cat__shade" />
                <span className="mk-cat__check" aria-hidden="true"><Svg size={14}><path d="m5 12.5 4.5 4.5L19 7.5" /></Svg></span>
                <span className="relative mt-auto text-start">
                  <span className="block font-bold text-[1.05rem] leading-tight">{l.cats[c].name}</span>
                  <span className="block text-xs text-white/75 mt-1 line-clamp-2">{l.cats[c].desc}</span>
                  <span className="mk-cat__n">{l.count.replace("{n}", String(catCount(c)))}</span>
                </span>
              </button>
            </li>
          ))}
        </ul>
      </section>

      {/* the wrapper ends where the grid ends, so the sticky bar stops before the closing band */}
      <div>
      {/* sticky toolbar */}
      <div ref={gridTop} className="scroll-mt-16" />
      <div className="mk-bar">
        <div className="max-w-7xl mx-auto px-4 py-3 flex items-center gap-2">
          <label className="mk-search">
            <Svg><circle cx="11" cy="11" r="7" /><path d="m20 20-3.5-3.5" /></Svg>
            <input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder={l.searchPh} aria-label={l.search} autoComplete="off" enterKeyHint="search" />
            {q && <button type="button" onClick={() => setQ("")} aria-label={l.clear} className="mk-search__x"><Svg size={14}><path d="M6 6l12 12M18 6 6 18" /></Svg></button>}
          </label>
          <div className="hidden md:flex items-center gap-2">
            <Popover label={l.sport} value={sportName} active={!!sport} wide>{(c) => sportBody(c)}</Popover>
            <Popover label={l.price} value={priced ? rangeLabel(range) : undefined} active={priced}>{(c) => priceBody(c)}</Popover>
          </div>
          <div className="hidden md:block ms-auto">
            <Popover label={l.sort} value={l.sorts[sort]} active={false}>{(c) => sortBody(c)}</Popover>
          </div>
          <div className="md:hidden shrink-0"><button type="button" onClick={() => setSheet(true)} className="mk-tool">
            <Svg><path d="M4 6h10M18 6h2M4 12h4M12 12h8M4 18h12M20 18h0" /><circle cx="16" cy="6" r="2" /><circle cx="10" cy="12" r="2" /><circle cx="18" cy="18" r="2" /></Svg>
            <span className="font-semibold">{l.filters}</span>{activeCount > 0 && <span className="mk-badge">{activeCount}</span>}
          </button></div>
        </div>
      </div>

      {/* results */}
      <section className="max-w-7xl mx-auto px-4 pt-5 pb-4" aria-live="polite">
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
          <>
            <ul key={`${cat}-${sport}-${sort}-${range.min}-${range.max}`} className="page-enter grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-3 md:gap-4">
              {list.slice(0, limit).map((s) => (
                <li key={s.id}><ServiceCard p={{ ...s, tag: s.b2b ? l.corpOnly : null }} l={l} stamp={l.cats[s.category as Cat]?.name} signed={s.category === "PRODUCTS"} /></li>
              ))}
            </ul>
            {list.length > limit && (
              <div className="mt-8 flex justify-center">
                <button type="button" onClick={() => setShownFor({ sig, n: limit + PAGE })} className="mk-more">{l.more.replace("{n}", String(list.length - limit))}</button>
              </div>
            )}
          </>
        ) : (
          <div className="mk-empty">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/img/empty/search.jpg" alt="" width={260} height={195} loading="lazy" className="w-44 h-auto mix-blend-multiply" />
            <p className="font-bold text-lg mt-2">{l.empty}</p>
            <p className="text-sm text-[var(--muted)]">{l.emptyHint}</p>
            <button type="button" onClick={clearAll} className="mk-more mt-4">{l.clearAll}</button>
          </div>
        )}
      </section>

      </div>

      {/* phones: the same filters in a bottom sheet */}
      {sheet && (
        <div className="mk-sheet-wrap md:hidden" role="dialog" aria-modal="true" aria-label={l.filters}>
          <button type="button" className="mk-sheet-backdrop" onClick={() => setSheet(false)} aria-label={l.close} />
          <div className="mk-sheet">
            <div className="flex items-center justify-between gap-3 px-4 pt-3 pb-2">
              <p className="font-bold text-lg">{l.filters}</p>
              <button type="button" onClick={() => setSheet(false)} className="icon-btn" aria-label={l.close}><Svg size={20}><path d="M6 6l12 12M18 6 6 18" /></Svg></button>
            </div>
            <div className="overflow-y-auto overscroll-contain px-4 pb-4 grid gap-6">
              <div><p className="mk-sheet__h">{l.sort}</p>{sortBody()}</div>
              <div><p className="mk-sheet__h">{l.sport}</p>{sportBody()}</div>
              <div><p className="mk-sheet__h">{l.price}</p>{priceBody()}</div>
            </div>
            <div className="flex gap-2 p-4 border-t border-[var(--line)] pb-[max(1rem,env(safe-area-inset-bottom))]">
              <button type="button" onClick={() => { setSport(null); setRange({ min: null, max: null }); setSort("recommended"); }} className="mk-more flex-1">{l.clear}</button>
              <button type="button" onClick={() => setSheet(false)} className="sf-buy flex-[2] min-h-12!">{l.show.replace("{n}", String(list.length))}</button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

/** price: four presets in the visitor's currency, or a custom min–max */
function PriceBody({ range, presets, label, l, onChange }: { range: Range; presets: Range[]; label: (r: Range) => string; l: MarketLabels; onChange: (r: Range) => void }) {
  const [min, setMin] = useState(range.min?.toString() ?? "");
  const [max, setMax] = useState(range.max?.toString() ?? "");
  const n = (s: string) => (s.trim() === "" || isNaN(Number(s)) ? null : Math.max(0, Number(s)));
  const same = (r: Range) => r.min === range.min && r.max === range.max;
  return (
    <div className="grid gap-3">
      <div className="grid grid-cols-2 gap-2">
        {presets.map((r) => (
          <button key={label(r)} type="button" aria-pressed={same(r)} onClick={() => onChange(same(r) ? { min: null, max: null } : r)} className="mk-chip justify-center">{label(r)}</button>
        ))}
      </div>
      <form className="flex items-end gap-2" onSubmit={(e) => { e.preventDefault(); onChange({ min: n(min), max: n(max) }); }}>
        <label className="grid gap-1 flex-1 text-xs font-semibold text-[var(--muted)]">{l.min}<input inputMode="numeric" value={min} onChange={(e) => setMin(e.target.value)} className="input !min-h-10" /></label>
        <label className="grid gap-1 flex-1 text-xs font-semibold text-[var(--muted)]">{l.max}<input inputMode="numeric" value={max} onChange={(e) => setMax(e.target.value)} className="input !min-h-10" /></label>
        <button className="mk-tool mk-tool--on !min-h-10">{l.apply}</button>
      </form>
    </div>
  );
}
