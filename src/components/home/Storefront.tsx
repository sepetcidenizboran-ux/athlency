"use client";
/*
  Fan storefront: the four service types from the hero ("try an order") double as the filter for the grid below,
  so the page speaks one taxonomy. Sport chips narrow it further. Corporate/club services live in their own band.
*/
import Link from "next/link";
import { useState } from "react";
import { CollectorCover } from "./CollectorCover";
import { EmptyState } from "@/components/EmptyState";
import { DEMO_TYPES, ICON, type DemoType } from "./TryOrderHero";

export type StoreProduct = {
  id: string; slug: string; href: string; buyHref: string; name: string; image: string;
  vendor: string; vendorImage: string; vendorKind: string; sport: string; sports: string[];
  type: DemoType; model: string; price: string | null; tag: string | null; days: number | null;
};
export type StoreLabels = {
  title: string; all: string; seeAll: string; buy: string; ask: string; onRequest: string; empty: string;
  days: string; count: string; filterBy: string;
  types: Record<DemoType, { label: string; desc: string }>;
};
// catalogue filter that matches each type (video and social are both "digital content" there)
const TYPE_CATEGORY: Record<DemoType, string> = { video: "DIGITAL", signed: "PRODUCTS", social: "DIGITAL", event: "APPEARANCES" };

const Svg = ({ children, size = 22 }: { children: React.ReactNode; size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{children}</svg>
);

/** One card per service variety first (no wall of identical covers), mixed across types, then the rest. */
function pick(list: StoreProduct[], mixTypes: boolean, n = 8) {
  const seen = new Set<string>();
  const first: StoreProduct[] = [], rest: StoreProduct[] = [];
  for (const p of list) (seen.has(p.slug) ? rest : (seen.add(p.slug), first)).push(p);
  let ordered = first;
  if (mixTypes) {
    const byType = DEMO_TYPES.map((t) => first.filter((p) => p.type === t));
    ordered = [];
    for (let i = 0; ordered.length < first.length; i++) byType.forEach((g) => g[i] && ordered.push(g[i]));
  }
  return [...ordered, ...rest].slice(0, n);
}

function ProductCard({ p, l }: { p: StoreProduct; l: StoreLabels }) {
  const special = p.model === "SPECIAL";
  return (
    <article className="sf-card group">
      {/* the athlete is the product: their name, set big over their own sport, is the cover */}
      <CollectorCover name={p.vendor} image={p.vendorImage} sport={p.sports[0] ?? ""} sportLabel={p.sport} kind={p.vendorKind}
        stamp={l.types[p.type].label} signed={p.type === "signed"} className="aspect-[4/3]" />
      <div className="flex flex-col p-3 flex-1">
        <h3 className="font-semibold leading-snug line-clamp-2 text-pretty">
          {/* the whole card opens the service; the buy button sits above this link */}
          <Link href={p.href} className="after:absolute after:inset-0 after:rounded-[6px] focus-visible:outline-none">{p.name}</Link>
        </h3>
        {p.days ? (
          <p className="mt-1.5 flex items-center gap-1.5 text-xs text-[var(--muted)]">
            <Svg size={14}><circle cx="12" cy="12" r="8.5" /><path d="M12 7.5V12l3 2" /></Svg>{l.days.replace("{n}", String(p.days))}
          </p>
        ) : null}
        <div className="mt-auto pt-3 flex flex-wrap items-center justify-between gap-2">
          <p className="sf-price">{p.price ?? l.onRequest}{p.tag && <span className="sf-tag">{p.tag}</span>}</p>
          <Link href={p.buyHref} aria-label={`${special ? l.ask : l.buy}: ${p.name}`} className="sf-buy relative z-10">
            {special ? l.ask : l.buy}
          </Link>
        </div>
      </div>
    </article>
  );
}

export function Storefront({ products, sports, labels: l, base }: {
  products: StoreProduct[]; sports: { slug: string; name: string }[]; labels: StoreLabels; base: string;
}) {
  const [type, setType] = useState<DemoType | null>(null);
  const [sport, setSport] = useState<string | null>(null);
  const count = (t: DemoType) => products.filter((p) => p.type === t).length;
  const shown = pick(products.filter((p) => (!type || p.type === type) && (!sport || p.sports.includes(sport))), !type);
  const qs = new URLSearchParams();
  if (type) qs.set("category", TYPE_CATEGORY[type]);
  if (sport) qs.set("sport", sport);
  const seeAllHref = `${base}/athletes${qs.size ? `?${qs}` : ""}`;
  const chip = (active: boolean) =>
    `shrink-0 min-h-10 px-4 rounded-[6px] text-sm font-semibold border transition-colors duration-150 active:scale-[0.97] ${active ? "bg-[var(--text)] border-[var(--text)] text-white" : "border-[var(--line)] bg-[var(--surface)] pointer-fine:hover:border-[var(--brand)]"}`;

  const choose = (t: DemoType) => {
    setType((cur) => (cur === t ? null : t));
    // bring the grid into view on phones, where the cards sit above the fold and the grid below it
    requestAnimationFrame(() => {
      const el = document.getElementById("market-h");
      if (el && el.getBoundingClientRect().top > window.innerHeight * 0.6) el.scrollIntoView({ behavior: "smooth", block: "start" });
    });
  };

  return (
    <>
      {/* service types, overlapping the hero's foot; same four types and icons as the hero */}
      <section className="relative z-10 max-w-7xl mx-auto px-4 -mt-12 md:-mt-14" aria-label={l.filterBy}>
        <ul className="grid grid-cols-2 lg:grid-cols-4 gap-2.5 sm:gap-3">
          {DEMO_TYPES.map((t) => (
            <li key={t}>
              <button type="button" onClick={() => choose(t)} aria-pressed={type === t} aria-controls="market-grid" className="cat-card w-full text-start">
                <span className="cat-card__icon"><Svg>{ICON[t]}</Svg></span>
                <span className="min-w-0">
                  <span className="block font-semibold leading-tight">{l.types[t].label}</span>
                  <span className="hidden sm:block text-xs text-[var(--muted)] mt-1 line-clamp-1">{l.types[t].desc}</span>
                  <span className="sm:hidden block text-xs text-[var(--muted)] mt-0.5">{l.count.replace("{n}", String(count(t)))}</span>
                </span>
              </button>
            </li>
          ))}
        </ul>
      </section>

      {/* fan marketplace grid */}
      <section className="max-w-7xl mx-auto px-4 mt-12 md:mt-16 scroll-mt-24" aria-labelledby="market-h">
        <div className="flex flex-wrap items-end gap-x-6 gap-y-3 mb-5">
          <h2 id="market-h" className="h-display scroll-mt-24">{type ? l.types[type].label : l.title}</h2>
          <Link href={seeAllHref} className="ms-auto inline-flex items-center gap-1.5 text-sm font-semibold text-[var(--brand)] min-h-10">
            {l.seeAll}<span className="rtl:-scale-x-100" aria-hidden="true">→</span>
          </Link>
          <div className="flex gap-2 overflow-x-auto scrollbar-none overscroll-x-contain -mx-4 px-4 w-[calc(100%+2rem)] sm:mx-0 sm:px-0 sm:w-full" role="group" aria-label={l.title}>
            <button type="button" aria-pressed={!type && !sport} onClick={() => { setType(null); setSport(null); }} className={chip(!type && !sport)}>{l.all}</button>
            {type && <button type="button" aria-pressed onClick={() => setType(null)} className={`${chip(true)} inline-flex items-center gap-1.5`}>{l.types[type].label}<span aria-hidden="true">×</span></button>}
            {sports.map((s) => (
              <button key={s.slug} type="button" aria-pressed={sport === s.slug} onClick={() => setSport(sport === s.slug ? null : s.slug)} className={chip(sport === s.slug)}>{s.name}</button>
            ))}
          </div>
        </div>
        {shown.length ? (
          <ul id="market-grid" key={`${type}-${sport}`} className="page-enter grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-3 md:gap-4" aria-live="polite">
            {shown.map((p) => <li key={p.id}><ProductCard p={p} l={l} /></li>)}
          </ul>
        ) : <div id="market-grid"><EmptyState art="search">{l.empty}</EmptyState></div>}
      </section>
    </>
  );
}
