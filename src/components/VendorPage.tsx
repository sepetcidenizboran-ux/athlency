import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { getCtx } from "@/lib/ctx";
import { L } from "@/lib/i18n-core";
import { Portrait } from "./Portrait";
import { VariantPicker, type PVariant } from "./VariantPicker";
import { canSee, effectiveAudience, inMarket, priceFor } from "@/lib/visibility";
import { formatMoney } from "@/lib/market";
import { isApprovedCorporate } from "@/lib/auth";
import { loadVendors } from "@/lib/catalog";
import { AthleteCard } from "./AthleteCard";
import Link from "next/link";
import { getAT } from "@/lib/account-i18n";
import { toggleFavoriteAction } from "@/app/actions/account";
import { getPT } from "@/lib/profile-i18n";
import { parseCV } from "@/lib/cv";
import { ProfileAbout } from "./profile/ProfileAbout";

export async function loadVendorPage(localeParam: string, slug: string) {
  const ctx = await getCtx(localeParam);
  const vendor = await db.vendor.findUnique({ where: { slug }, include: { sports: { include: { sport: true } }, variants: { where: { active: true }, orderBy: { createdAt: "asc" } } } });
  if (!vendor || !vendor.active) notFound();
  const visible = vendor.variants.filter((x) => inMarket(x.market, ctx.market) && canSee(effectiveAudience(vendor.audience, x.audience), ctx.user));
  // a profile with services, none of which this visitor may see (e.g. corporate-only), stays hidden; a new profile with no services yet is shown
  if (!visible.length && vendor.variants.length) notFound();
  return { ctx, vendor, visible };
}

export async function VendorPage({ locale, slug, variant }: { locale: string; slug: string; variant?: string }) {
  const { ctx, vendor, visible } = await loadVendorPage(locale, slug);
  const { t, market, currency, user } = ctx;
  const images = JSON.parse(vendor.images) as string[];
  const isFav = user ? !!(await db.favorite.findUnique({ where: { userId_vendorId: { userId: user.id, vendorId: vendor.id } } })) : false;
  const at = getAT(ctx.locale);
  const pt = getPT(ctx.locale);
  const pendingCorp = user?.role === "CORPORATE" && !isApprovedCorporate(user);
  const loginHref = `/${ctx.locale}/login?next=${encodeURIComponent(`/${ctx.locale}/athlete/${slug}`)}`;
  const fmt = (n: number) => formatMoney(n, currency, ctx.locale);
  const pv: PVariant[] = visible.map((x) => {
    const aud = effectiveAudience(vendor.audience, x.audience);
    const full = priceFor(x, market);
    const dep = x.pricingModel === "DEPOSIT" && full != null && x.depositPct ? Math.round((full * x.depositPct) / 100) : null;
    return {
      slug: x.slug, category: x.category, catLabel: t.cat[x.category as keyof typeof t.cat], name: L(x.name, ctx.locale), desc: L(x.description, ctx.locale),
      model: x.pricingModel as PVariant["model"], modelLabel: { FIXED: t.fixed, DEPOSIT: t.deposit, SPECIAL: t.special }[x.pricingModel] ?? x.pricingModel,
      full: full != null && x.pricingModel !== "SPECIAL" ? fmt(full) : null, depositPct: x.depositPct,
      depositNow: dep != null ? fmt(dep) : null, balance: dep != null && full != null ? fmt(full - dep) : null,
      audLabel: { B2C: t.b2cOnly, B2B: t.b2bOnly, BOTH: t.bothAud }[aud], audCls: { B2C: "bg-slate-100 text-slate-700", B2B: "bg-blue-600 text-white", BOTH: "bg-blue-100 text-blue-800" }[aud],
      marketLabel: market === "TR" ? t.mkTR : t.mkGLOBAL,
      turnaround: x.turnaroundDays ? `${x.turnaroundDays} ${t.days}` : null, confirm: x.athleteConfirmRequired,
      contract: x.contractTerms ? L(x.contractTerms, ctx.locale) : null, cost: x.productionCostIncluded ? t.costIncluded : t.costExcluded, date: x.needsPreferredDate,
      cta: pendingCorp ? "pending" : "buy",
      href: x.pricingModel === "SPECIAL" ? `/${ctx.locale}/request/${slug}/${x.slug}` : `/${ctx.locale}/checkout/${slug}/${x.slug}`,
    } as PVariant;
  }).map((p) => (p.cta === "buy" && p.model === "SPECIAL" ? { ...p, cta: "request" as const } : p));
  const related = vendor.sports[0] ? (await loadVendors({ user, market, locale: ctx.locale, sport: vendor.sports[0].sport.slug })).filter((x) => x.slug !== slug).slice(0, 4) : [];
  const jsonLd = { "@context": "https://schema.org", "@type": "Person", name: vendor.name, description: L(vendor.shortDesc, ctx.locale) };
  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <div className="grid md:grid-cols-[420px_1fr] gap-8">
        <div className="grid grid-cols-3 gap-2">
          <Portrait name={vendor.name} image={images[0]} big className="col-span-3 aspect-[4/5] rounded-md" />
          {images.slice(1).map((im, i) => <Portrait key={i} name={vendor.name} image={im} className="aspect-square rounded-md col-span-1" />)}
        </div>
        <div>
          <div className="flex flex-wrap gap-2">{vendor.kind === "CLUB" && <span className="pill">{t.clubs}</span>}{vendor.sports.map((s) => <Link key={s.sportId} href={`/${ctx.locale}/athletes?sport=${s.sport.slug}`} className="pill">#{L(s.sport.name, ctx.locale).toLowerCase()}</Link>)}</div>
          <div className="flex items-start justify-between gap-3">
            <h1 className="display text-4xl md:text-5xl leading-none mt-1">{vendor.name}</h1>
            {user ? (
              <form action={toggleFavoriteAction} className="shrink-0">
                <input type="hidden" name="vendorId" value={vendor.id} />
                <button aria-pressed={isFav} className={`btn min-h-11 text-sm ${isFav ? "btn-brand" : "btn-ghost"}`}>{isFav ? "♥" : "♡"} {isFav ? at.delFav : at.addFav}</button>
              </form>
            ) : <Link href={loginHref} className="btn btn-ghost min-h-11 text-sm shrink-0">♡ {at.signInFav}</Link>}
          </div>
          <p className="text-lg font-semibold mt-3">{L(vendor.shortDesc, ctx.locale)}</p>
          <ProfileAbout club={vendor.kind === "CLUB"} long={L(vendor.longDesc, ctx.locale)} cv={parseCV(vendor.cv)} locale={ctx.locale} p={pt} sport={vendor.sports[0]?.sport.slug} />
        </div>
      </div>
      <section className="mt-10">
        <h2 className="display text-2xl mb-4">{t.servicesOf}</h2>
        {!pv.length && <p className="card p-6 text-[var(--muted)]">{pt.noServices.replace("{name}", vendor.name)}</p>}
        {pv.length > 0 && <VariantPicker key={variant ?? ""} variants={pv} initial={variant ?? ""} loginHref={loginHref} base={`/${ctx.locale}/athlete/${slug}`}
          text={{ select: t.selectVariant, full: t.fullPrice, depositNow: t.depositNow, balance: t.balanceLater, buy: t.buyNow, request: t.sendRequest, login: t.loginB2B, pending: t.b2bPending, contract: t.contract, confirm: t.athleteConfirm, eta: t.turnaround }} />}
      </section>
      {related.length > 0 && (
        <section className="mt-16">
          <h2 className="display text-2xl mb-4">{t.relatedT}</h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">{related.map((a) => <AthleteCard key={a.id} a={a} locale={ctx.locale} t={t} currency={currency} />)}</div>
        </section>
      )}
    </div>
  );
}
