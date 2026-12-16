import Link from "next/link";
import { db } from "@/lib/db";
import { getCtx } from "@/lib/ctx";
import { L } from "@/lib/i18n-core";
import { loadVendors } from "@/lib/catalog";
import { CATEGORIES, CATEGORY_ICON } from "@/lib/categories";
import { isApprovedCorporate } from "@/lib/auth";
import { AthleteCard } from "@/components/AthleteCard";
import { Portrait } from "@/components/Portrait";

export default async function Home({ params }: { params: Promise<{ locale: string }> }) {
  const { locale, t, user, market, currency } = await getCtx((await params).locale);
  const [banners, sports, all, variantCats] = await Promise.all([
    db.banner.findMany({ where: { active: true }, orderBy: { order: "asc" } }),
    db.sport.findMany({ orderBy: { order: "asc" } }),
    loadVendors({ user, market, locale }),
    db.serviceVariant.groupBy({ by: ["category"], where: { active: true }, _count: true }),
  ]);
  const trending = [...all].sort((a, b) => b.sales + b.rank - (a.sales + a.rank)).slice(0, 6);
  const servicesTotal = all.reduce((n, a) => n + a.count, 0);
  const catCount = Object.fromEntries(variantCats.map((c) => [c.category, c._count]));
  const stats: [string, string | number][] = [[t.statAthletes, all.length], [t.statServices, servicesTotal], [t.statSports, sports.length], [t.statLangs, 3], [t.statMarkets, 2]];
  const corp = isApprovedCorporate(user);
  const pad = (n: number) => String(n).padStart(2, "0");
  return (
    <div>
      {/* Hero campaigns (admin-managed) */}
      <section className="flex overflow-x-auto snap-x snap-mandatory scrollbar-none" aria-label="Campaigns">
        {banners.map((b, i) => (
          <div key={b.id} className="snap-start shrink-0 w-full relative min-h-[420px] md:min-h-[540px] flex items-center text-white overflow-hidden">
            <div className="absolute inset-0"><Portrait name={L(b.title, locale)} image={b.image} plain className="w-full h-full" /></div>
            <div className="absolute inset-0 bg-gradient-to-r from-black/80 via-black/40 to-transparent rtl:bg-gradient-to-l" />
            <div className="absolute inset-x-0 bottom-0 h-40 bg-gradient-to-t from-[var(--bg)] to-transparent" />
            <div className="relative max-w-7xl mx-auto px-4 w-full py-12">
              <p className="hud flex items-center gap-3 mb-4"><span className="dot-live" /> {t.heroKicker} · <span className="mono">{pad(i + 1)} / {pad(banners.length)}</span></p>
              <h1 className="display text-5xl md:text-8xl max-w-4xl leading-[0.92]">{L(b.title, locale)}</h1>
              <p className="mt-5 max-w-xl text-lg text-white/85">{L(b.subtitle, locale)}</p>
              <div className="mt-7 flex flex-wrap gap-2">
                <Link href={`/${locale}${b.href}`} className="pill pill-solid !py-2.5 !px-5 !text-sm">{L(b.cta, locale)} →</Link>
                <Link href={`/${locale}/athletes`} className="pill !py-2.5 !px-4">#{t.pillExplore}</Link>
                <Link href={`/${locale}/page/how-it-works`} className="pill !py-2.5 !px-4">#{t.pillHow}</Link>
                <Link href={corp ? `/${locale}/b2b` : `/${locale}/register/corporate`} className="pill !py-2.5 !px-4">#{t.pillBrands}</Link>
              </div>
            </div>
          </div>
        ))}
      </section>

      {/* Portrait strip */}
      <section className="max-w-7xl mx-auto px-4 -mt-10 relative z-10" aria-label={t.featuredAthletes}>
        <div className="flex gap-3 overflow-x-auto scrollbar-none pb-2">
          {all.slice(0, 12).map((a) => (
            <Link key={a.id} href={`/${locale}/athlete/${a.slug}`} className="shrink-0 w-28 group" aria-label={a.name}>
              <Portrait name={a.name} image={a.images[0]} className="aspect-[3/4] rounded-md ring-1 ring-white/10 group-hover:ring-[var(--accent)] transition" />
              <p className="text-[11px] font-bold mt-1 truncate">{a.name}</p>
            </Link>
          ))}
        </div>
      </section>

      {/* Tagline */}
      <section className="max-w-5xl mx-auto px-4 mt-20 text-center">
        <p className="hud mb-3">{t.heroKicker}</p>
        <h2 className="display text-3xl md:text-6xl leading-[1.02]">{t.taglineA}<br /><span className="text-[var(--accent)]">{t.taglineB}</span></h2>
      </section>

      {/* Trending */}
      <section className="max-w-7xl mx-auto px-4 mt-20">
        <div className="flex flex-wrap items-end justify-between gap-3 mb-6">
          <div><h2 className="display text-3xl md:text-4xl">{t.trending}</h2><p className="text-slate-500 mt-1">{t.trendingSub}</p></div>
          <div className="flex flex-wrap gap-2"><span className="pill">#{all.length}{t.athletes.toLowerCase()}</span><span className="pill">#{servicesTotal}{t.services.toLowerCase()}</span><Link href={`/${locale}/athletes`} className="pill pill-solid">{t.viewAll} →</Link></div>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {trending.map((a, i) => <AthleteCard key={a.id} a={a} locale={locale} t={t} currency={currency} priority={i < 4} />)}
          <Link href={corp ? `/${locale}/b2b` : `/${locale}/register/corporate`} className="card p-5 flex flex-col justify-between min-h-64 bg-gradient-to-br from-[#4310bd] to-[#14102e] border-transparent hover:-translate-y-0.5 transition">
            <span className="badge bg-white text-black w-fit">{t.promoB2BCta}</span>
            <div><h3 className="display text-2xl">{t.promoB2BT}</h3><p className="text-white/75 text-sm mt-2">{t.promoB2BP}</p><span className="pill mt-4">{t.explore} →</span></div>
          </Link>
          <Link href={`/${locale}/services`} className="card p-5 flex flex-col justify-between min-h-64 hover:border-[var(--accent)] hover:-translate-y-0.5 transition">
            <span className="badge bg-violet-100 text-violet-800 w-fit">{t.special}</span>
            <div><h3 className="display text-2xl">{t.promoSpT}</h3><p className="text-slate-500 text-sm mt-2">{t.promoSpP}</p><span className="pill pill-solid mt-4">{t.promoSpCta} →</span></div>
          </Link>
        </div>
      </section>

      {/* Stats */}
      <section className="max-w-7xl mx-auto px-4 mt-20" aria-label="Stats">
        <div className="grid grid-cols-2 md:grid-cols-5 border border-[var(--line)] rounded-md overflow-hidden divide-x divide-[var(--line)] rtl:divide-x-reverse bg-[var(--surface)]">
          {stats.map(([l, v]) => <div key={l} className="p-5 text-center"><p className="hud">{l}</p><p className="display text-4xl md:text-5xl mt-1">{v}</p></div>)}
        </div>
      </section>

      {/* Numbered categories */}
      <section className="max-w-7xl mx-auto px-4 mt-20">
        <h2 className="display text-3xl md:text-4xl mb-6">{t.browseCats}</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
          {CATEGORIES.map((c, i) => (
            <Link key={c} href={`/${locale}/athletes?category=${c}`} className="group relative overflow-hidden rounded-md p-5 min-h-56 flex flex-col justify-between border border-[var(--line)] bg-[var(--surface)] hover:border-[var(--accent)] transition"
              style={{ backgroundImage: `radial-gradient(120% 90% at 100% 0%, rgba(${[67, 91, 116, 52, 38][i]},${[16, 47, 73, 10, 16][i]},${[189, 217, 238, 147, 107][i]},.55), transparent 60%)` }}>
              <div className="flex justify-between items-start"><span className="tile-num">{String(i + 1).padStart(3, "0")}</span><span className="text-3xl group-hover:scale-110 transition-transform">{CATEGORY_ICON[c]}</span></div>
              <div><h3 className="display text-xl leading-tight">{t.cat[c]}</h3><p className="text-xs text-slate-500 mt-1">{t.catDesc[c]}</p><p className="hud mt-3">{catCount[c] ?? 0} {t.nServices}</p></div>
            </Link>
          ))}
        </div>
      </section>

      {/* Why */}
      <section className="max-w-7xl mx-auto px-4 mt-20">
        <div className="card p-6 md:p-10 relative overflow-hidden">
          <div className="glow absolute inset-0 pointer-events-none" />
          <div className="relative flex flex-wrap items-center justify-between gap-3 mb-6">
            <h2 className="display text-3xl md:text-4xl max-w-xl">{t.whyT}</h2>
            <span className="hud flex items-center gap-2 border border-[var(--line)] rounded-full px-3 py-1"><span className="dot-live" /> {t.statusActive}</span>
          </div>
          <ul className="relative grid sm:grid-cols-2 lg:grid-cols-4 gap-3">
            {t.why.map((w, i) => <li key={i} className="flex items-start gap-3 border border-[var(--line)] rounded-md p-4 bg-black/20"><span className="tile-num text-[var(--accent)]">{String(i + 1).padStart(2, "0")}</span><span className="font-bold text-sm">{w}</span></li>)}
          </ul>
        </div>
      </section>

      {/* How it works */}
      <section className="max-w-7xl mx-auto px-4 mt-20">
        <h2 className="display text-3xl md:text-4xl mb-6">{t.howItWorks}</h2>
        <ol className="grid md:grid-cols-3 gap-4">
          {[[t.step1T, t.step1], [t.step2T, t.step2], [t.step3T, t.step3]].map(([h, p], i) => (
            <li key={i} className="card p-6 flex gap-4"><span className="display text-6xl text-[var(--accent)] leading-none">{i + 1}</span><div><h3 className="font-extrabold">{h}</h3><p className="text-slate-500 text-sm mt-1">{p}</p></div></li>
          ))}
        </ol>
      </section>
    </div>
  );
}
