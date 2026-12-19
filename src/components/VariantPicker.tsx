"use client";
import Link from "next/link";
import { useState } from "react";

export type PVariant = {
  slug: string; category: string; catLabel: string; name: string; desc: string; model: "FIXED" | "DEPOSIT" | "SPECIAL";
  modelLabel: string; full: string | null; depositPct: number | null; depositNow: string | null; balance: string | null;
  audLabel: string; audCls: string; marketLabel: string; turnaround: string | null; confirm: boolean; contract: string | null; cost: string; date: boolean;
  cta: "buy" | "request" | "login" | "pending"; href: string;
};
export type PText = { select: string; full: string; depositNow: string; balance: string; buy: string; request: string; login: string; pending: string; contract: string; confirm: string; eta: string };

/** `base` is the athlete page (/tr/athlete/slug); choosing a service mirrors it into the address as base/service without reloading. */
export function VariantPicker({ variants, initial, text, loginHref, base }: { variants: PVariant[]; initial: string; text: PText; loginHref: string; base: string }) {
  const [sel, setSel] = useState(variants.find((v) => v.slug === initial)?.slug ?? variants[0]?.slug);
  const v = variants.find((x) => x.slug === sel);
  const groups = [...new Set(variants.map((x) => x.category))];
  if (!v) return null;
  const modelCls = { FIXED: "bg-emerald-100 text-emerald-800", DEPOSIT: "bg-amber-100 text-amber-900", SPECIAL: "bg-violet-100 text-violet-800" }[v.model];
  return (
    <div className="grid md:grid-cols-[1fr_380px] gap-6">
      <div className="grid gap-5">
        {groups.map((g) => (
          <div key={g}>
            <h3 className="display text-sm text-slate-500 mb-2">{variants.find((x) => x.category === g)!.catLabel}</h3>
            <div className="grid gap-2" role="radiogroup" aria-label={text.select}>
              {variants.filter((x) => x.category === g).map((x) => (
                <button key={x.slug} role="radio" aria-checked={x.slug === sel} onClick={() => { setSel(x.slug); history.replaceState(null, "", `${base}/${x.slug}`); }}
                  className={`card text-start p-3 flex items-center justify-between gap-3 ${x.slug === sel ? "border-black ring-2 ring-black" : "hover:border-slate-400"}`}>
                  <span className="font-bold">{x.name}</span>
                  <span className="text-sm font-extrabold whitespace-nowrap">{x.full ?? "—"}</span>
                </button>
              ))}
            </div>
          </div>
        ))}
      </div>

      <aside className="card p-5 h-fit md:sticky md:top-36" aria-live="polite">
        <div className="flex flex-wrap gap-1 mb-2">
          <span className={`badge ${modelCls}`}>{v.modelLabel}</span>
          <span className={`badge ${v.audCls}`}>{v.audLabel}</span>
          <span className="badge bg-slate-900 text-white">{v.marketLabel}</span>
        </div>
        <h2 className="display text-xl leading-tight">{v.name}</h2>
        <p className="text-sm text-slate-600 mt-2">{v.desc}</p>
        {v.model !== "SPECIAL" && v.full && (
          <dl className="mt-4 text-sm grid gap-1">
            <div className="flex justify-between"><dt>{text.full}</dt><dd className="font-extrabold text-lg">{v.full}</dd></div>
            {v.model === "DEPOSIT" && <>
              <div className="flex justify-between text-amber-800"><dt>{text.depositNow} ({v.depositPct}%)</dt><dd className="font-extrabold">{v.depositNow}</dd></div>
              <div className="flex justify-between text-slate-600"><dt>{text.balance}</dt><dd>{v.balance}</dd></div></>}
          </dl>
        )}
        <ul className="mt-4 text-xs text-slate-600 grid gap-1">
          {v.turnaround && <li>⏱ {text.eta}: {v.turnaround}</li>}
          <li>{v.cost}</li>
          {v.confirm && <li>✔ {text.confirm}</li>}
          {v.contract && <li>📄 {text.contract}: {v.contract}</li>}
        </ul>
        <div className="mt-5">
          {v.cta === "buy" && <Link className="btn btn-brand w-full" href={v.href}>{text.buy}</Link>}
          {v.cta === "request" && <Link className="btn w-full" href={v.href}>{text.request}</Link>}
          {v.cta === "login" && <Link className="btn w-full" href={loginHref}>{text.login}</Link>}
          {v.cta === "pending" && <p className="text-sm font-bold text-amber-700">{text.pending}</p>}
        </div>
      </aside>
    </div>
  );
}
