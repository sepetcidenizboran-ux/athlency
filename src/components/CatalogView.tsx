import { db } from "@/lib/db";
import { getCtx } from "@/lib/ctx";
import { L } from "@/lib/i18n-core";
import { loadVendors } from "@/lib/catalog";
import { CATEGORIES } from "@/lib/categories";
import { currencySymbol } from "@/lib/market";
import { AthleteCard } from "@/components/AthleteCard";
import { EmptyState } from "@/components/EmptyState";
import { isApprovedCorporate } from "@/lib/auth";
import Link from "next/link";

type SP = Record<string, string | undefined>;
export async function CatalogView({ locale, sp, b2bOnly, base }: { locale: string; sp: SP; b2bOnly?: boolean; base: string }) {
  const { t, user, market, currency, locale: loc } = await getCtx(locale);
  const num = (s?: string) => (s && !isNaN(Number(s)) ? Number(s) : undefined);
  const list = await loadVendors({
    user, market, locale: loc, q: sp.q, sport: sp.sport, aud: sp.aud, category: sp.category, min: num(sp.min), max: num(sp.max),
    sort: sp.sort, kind: sp.kind === "CLUB" || sp.kind === "ATHLETE" ? sp.kind : undefined, b2bOnly,
  });
  const sports = await db.sport.findMany({ orderBy: { order: "asc" } });
  const sel = (n: string, v: string) => (sp[n] === v ? { selected: true } : {});
  return (
    <div className="max-w-7xl mx-auto px-4 py-8 grid lg:grid-cols-[260px_1fr] gap-8">
      <form action={base} className="card p-4 h-fit grid gap-3 text-sm">
        <h2 className="display text-lg">{t.filters}</h2>
        {sp.kind && <input type="hidden" name="kind" value={sp.kind} />}
        <div><label className="label">{t.search}</label><input name="q" defaultValue={sp.q} className="input" /></div>
        <div><label className="label">{t.sport}</label>
          <select name="sport" className="input"><option value="">{t.allSports}</option>
            {sports.map((s) => <option key={s.id} value={s.slug} {...sel("sport", s.slug)}>{s.icon} {L(s.name, loc)}</option>)}</select></div>
        <div><label className="label">{t.category}</label>
          <select name="category" className="input"><option value="">{t.allCategories}</option>
            {CATEGORIES.map((c) => <option key={c} value={c} {...sel("category", c)}>{t.cat[c]}</option>)}</select></div>
        {!b2bOnly && <div><label className="label">{t.audience}</label>
          <select name="aud" className="input"><option value="">{t.allAudience}</option>
            <option value="B2C" {...sel("aud", "B2C")}>{t.b2cOnly}</option><option value="BOTH" {...sel("aud", "BOTH")}>{t.bothAud}</option>
            {isApprovedCorporate(user) && <option value="B2B" {...sel("aud", "B2B")}>{t.b2bOnly}</option>}</select></div>}
        <div><label className="label">{t.price} ({currencySymbol(currency)})</label>
          <div className="flex gap-2"><input name="min" type="number" min="0" placeholder={t.min} defaultValue={sp.min} className="input" />
            <input name="max" type="number" min="0" placeholder={t.max} defaultValue={sp.max} className="input" /></div></div>
        <div><label className="label">{t.sort}</label>
          <select name="sort" className="input">
            <option value="recommended" {...sel("sort", "recommended")}>{t.sortRecommended}</option>
            <option value="price_asc" {...sel("sort", "price_asc")}>{t.sortPriceAsc}</option>
            <option value="price_desc" {...sel("sort", "price_desc")}>{t.sortPriceDesc}</option>
            <option value="popular" {...sel("sort", "popular")}>{t.sortPopular}</option>
            <option value="newest" {...sel("sort", "newest")}>{t.sortNewest}</option></select></div>
        <div className="flex gap-2"><button className="btn flex-1">{t.apply}</button><Link href={base} className="btn btn-ghost">{t.clear}</Link></div>
      </form>
      <div>
        <p className="text-sm text-slate-600 mb-3">{list.length} {t.results}</p>
        {list.length ? (
          <div className="grid grid-cols-2 md:grid-cols-3 gap-4">{list.map((a) => <AthleteCard key={a.id} a={a} locale={loc} t={t} currency={currency} />)}</div>
        ) : <EmptyState art="search">{t.noResults}</EmptyState>}
      </div>
    </div>
  );
}

