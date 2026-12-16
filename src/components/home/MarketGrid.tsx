"use client";
import Link from "next/link";
import { useState } from "react";
import { Portrait } from "@/components/Portrait";
import { EmptyState } from "@/components/EmptyState";

export type Product = {
  id: string; href: string; buyHref: string; name: string; vendor: string; image: string; sports: string[];
  category: string; model: string; price: string | null; tag: string | null;
};
type Labels = { all: string; seeAll: string; buy: string; ask: string; onRequest: string; empty: string; video: string };

const VIDEO_CATS = new Set(["DIGITAL"]);

function ProductCard({ p, l }: { p: Product; l: Labels }) {
  const special = p.model === "SPECIAL";
  return (
    <article className="product group relative flex flex-col h-full rounded-xl border border-[var(--line)] bg-[var(--surface)] overflow-hidden transition-[transform,box-shadow,border-color] duration-200 pointer-fine:hover:-translate-y-0.5 pointer-fine:hover:shadow-md">
      <div className="relative aspect-[4/3] overflow-hidden">
        <Portrait name={p.vendor} image={p.image} className="w-full h-full transition-transform duration-300 ease-out pointer-fine:group-hover:scale-[1.03]" />
        {p.tag && <span className={`absolute top-2 start-2 badge ${special ? "bg-white text-[var(--brand)]" : "bg-amber-100 text-amber-900"}`}>{p.tag}</span>}
        {VIDEO_CATS.has(p.category) && (
          <span className="absolute bottom-2 end-2 grid place-items-center w-8 h-8 rounded-full bg-black/55 text-white backdrop-blur-sm" title={l.video}>
            <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M8 5.5v13l11-6.5z" /></svg>
            <span className="sr-only">{l.video}</span>
          </span>
        )}
      </div>
      <div className="flex flex-col gap-0.5 p-3 flex-1">
        <h3 className="font-semibold leading-snug line-clamp-2">
          {/* the whole card opens the service; the buy button sits above this link */}
          <Link href={p.href} className="after:absolute after:inset-0 focus-visible:outline-none">{p.name}</Link>
        </h3>
        <p className="text-sm text-[var(--muted)] truncate">{p.vendor}</p>
        <div className="mt-auto pt-3 flex items-center justify-between gap-2">
          <p className="font-bold text-lg leading-none">{p.price ?? l.onRequest}</p>
          <Link href={p.buyHref} aria-label={`${special ? l.ask : l.buy}: ${p.name}`}
            className="relative z-10 grid place-items-center w-10 h-10 rounded-lg bg-[var(--brand)] text-white transition-transform duration-150 active:scale-95 pointer-fine:hover:bg-[var(--brand-dark)]">
            {special
              ? <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.6A8 8 0 1 1 21 12Z" /></svg>
              : <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className="rtl:-scale-x-100"><path d="M5 12h14" /><path d="m13 6 6 6-6 6" /></svg>}
          </Link>
        </div>
      </div>
    </article>
  );
}

/** "Digital athlete marketplace": sport filter chips over a grid of buyable services (8 at a time). */
export function MarketGrid({ products, sports, labels, title, seeAllHref }: {
  products: Product[]; sports: { slug: string; name: string }[]; labels: Labels; title: string; seeAllHref: string;
}) {
  const [sport, setSport] = useState<string | null>(null);
  const shown = products.filter((p) => !sport || p.sports.includes(sport)).slice(0, 8);
  const chip = (active: boolean) =>
    `shrink-0 min-h-10 px-4 rounded-full text-sm font-semibold border transition-colors duration-150 active:scale-[0.97] ${active ? "bg-[var(--brand)] border-[var(--brand)] text-white" : "border-[var(--line)] bg-[var(--surface-2)] pointer-fine:hover:border-[var(--brand)]"}`;
  return (
    <div className="min-w-0">
      <div className="flex flex-wrap items-center gap-x-6 gap-y-3 mb-5">
        <h2 id="market-h" className="h-sec">{title}</h2>
        <div className="flex gap-2 overflow-x-auto scrollbar-none overscroll-x-contain -mx-4 px-4 sm:mx-0 sm:px-0 order-last w-[calc(100%+2rem)] sm:w-auto sm:order-none" role="group" aria-label={title}>
          <button type="button" aria-pressed={!sport} onClick={() => setSport(null)} className={chip(!sport)}>{labels.all}</button>
          {sports.map((s) => (
            <button key={s.slug} type="button" aria-pressed={sport === s.slug} onClick={() => setSport(s.slug)} className={chip(sport === s.slug)}>{s.name}</button>
          ))}
        </div>
        <Link href={seeAllHref} className="ms-auto inline-flex items-center gap-1.5 text-sm font-semibold text-[var(--brand)] min-h-10">
          {labels.seeAll}<span className="rtl:-scale-x-100" aria-hidden="true">→</span>
        </Link>
      </div>
      {shown.length ? (
        <ul key={sport ?? "all"} className="page-enter grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-3 md:gap-4" aria-live="polite">
          {shown.map((p) => <li key={p.id}><ProductCard p={p} l={labels} /></li>)}
        </ul>
      ) : <EmptyState art="search">{labels.empty}</EmptyState>}
    </div>
  );
}
