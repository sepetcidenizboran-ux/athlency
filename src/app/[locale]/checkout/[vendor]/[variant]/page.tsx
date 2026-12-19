import Link from "next/link";
import { notFound } from "next/navigation";
import { getCtx } from "@/lib/ctx";
import { L } from "@/lib/i18n-core";
import { resolvePurchasable, lookupPromo } from "@/lib/purchase";
import { computeAmounts } from "@/lib/pricing";
import { formatMoney } from "@/lib/market";
import { Form, Field, Check } from "@/components/Forms";
import { placeOrderAction } from "@/app/actions/orders";
import { isApprovedCorporate } from "@/lib/auth";
import { availabilityOf, usesCalendar } from "@/lib/availability";
import { getCT } from "@/lib/calendar-i18n";
import { DatePicker } from "@/components/calendar/DatePicker";

export default async function Checkout({ params, searchParams }: { params: Promise<{ locale: string; vendor: string; variant: string }>; searchParams: Promise<{ promo?: string }> }) {
  const p = await params;
  const { promo: promoCode } = await searchParams;
  const { locale, t, user, market, currency } = await getCtx(p.locale);
  const r = await resolvePurchasable(p.vendor, p.variant, user, market);
  if (!r || r.variant.pricingModel === "SPECIAL" || r.price == null) notFound();
  const here = `/${locale}/checkout/${p.vendor}/${p.variant}`;
  if (r.aud === "B2B" && !user) return <Gate msg={t.loginB2B} href={`/${locale}/login?next=${encodeURIComponent(here)}`} cta={t.signIn} />;
  if (r.blocked) return <Gate msg={t.b2bPending} />;
  const promo = await lookupPromo(promoCode, currency);
  const amt = computeAmounts({ pricingModel: r.variant.pricingModel, fullPrice: r.price, depositPct: r.variant.depositPct, promo });
  const fmt = (n: number) => formatMoney(n, currency, locale);
  const corp = isApprovedCorporate(user);
  const c = user?.corporate;
  // in-person services: only the athlete's open days can be picked
  const cal = usesCalendar(r.variant) ? await availabilityOf(r.vendor.id) : null;
  const ct = getCT(locale);
  return (
    <div className="max-w-5xl mx-auto px-4 py-8">
      <h1 className="display text-3xl mb-1">{t.checkout}</h1>
      <p className="text-sm text-slate-600 mb-6">{t.oneService} {t.digitalOnly}</p>
      <div className="grid md:grid-cols-[1fr_340px] gap-6">
        <Form action={placeOrderAction} className="card p-5 grid gap-4">
          <input type="hidden" name="locale" value={locale} /><input type="hidden" name="vendor" value={p.vendor} />
          <input type="hidden" name="variant" value={p.variant} /><input type="hidden" name="promo" value={promo?.code ?? ""} />
          {corp && <Field label={t.company} name="company" required defaultValue={c?.companyName} />}
          <Field label={t.fullName} name="fullName" required defaultValue={user?.fullName} />
          <div className="grid sm:grid-cols-2 gap-4">
            <Field label={t.email} name="email" type="email" required defaultValue={user?.email} />
            <Field label={t.phone} name="phone" type="tel" required defaultValue={user?.phone ?? c?.contactPhone} />
          </div>
          <Field label={t.billing} name="billing" required textarea defaultValue={c?.billingAddress} />
          {corp && <Field label={t.tax} name="tax" required defaultValue={c?.taxNumber} />}
          {cal ? <DatePicker open={cal.open} today={cal.today} locale={locale} c={ct}
            hint={r.vendor.kind === "CLUB" ? ct.pickHintClub : ct.pickHint.replace("{name}", r.vendor.name)} noDays={ct.noDays.replace("{name}", r.vendor.name)} />
            : r.variant.needsPreferredDate && <Field label={t.preferredDate} name="date" type="date" />}
          <Field label={t.notes} name="notes" textarea />
          <Check name="kvkk" label={t.consentKvkk} /><Check name="terms" label={t.consentTerms} />
          <button className="btn btn-brand">{t.payNow} · {fmt(amt.dueNow)}</button>
        </Form>

        <aside className="card p-5 h-fit grid gap-3 text-sm">
          <h2 className="display text-lg">{t.summary}</h2>
          <div><p className="text-slate-500">{t.athlete}</p><p className="font-bold">{r.vendor.name}</p></div>
          <div><p className="text-slate-500">{t.service}</p><p className="font-bold">{L(r.variant.name, locale)}</p></div>
          <form className="flex gap-2" action={here}>
            <input name="promo" defaultValue={promo?.code ?? promoCode} placeholder={t.promoCode} className="input" aria-label={t.promoCode} />
            <button className="btn btn-ghost">{t.apply}</button>
          </form>
          {promoCode && <p className={promo ? "text-emerald-700 font-bold" : "text-red-600 font-bold"}>{promo ? t.promoApplied : t.promoInvalid}</p>}
          <hr />
          <Row k={t.fullPrice} v={fmt(r.price)} />
          {amt.discount > 0 && <Row k={t.discount} v={`− ${fmt(amt.discount)}`} />}
          {r.variant.pricingModel === "DEPOSIT" && <>
            <Row k={t.total} v={fmt(amt.total)} />
            <Row k={`${t.depositNow} (${r.variant.depositPct}%)`} v={fmt(amt.dueNow)} strong />
            <Row k={t.balanceLater} v={fmt(amt.balanceDue)} muted /></>}
          <div className="flex justify-between text-lg font-extrabold border-t pt-2"><span>{t.dueNow}</span><span>{fmt(amt.dueNow)}</span></div>
          <p className="text-xs text-slate-500">{market === "TR" ? "PayTR" : "Stripe"}</p>
        </aside>
      </div>
    </div>
  );
}
function Row({ k, v, strong, muted }: { k: string; v: string; strong?: boolean; muted?: boolean }) {
  return <div className={`flex justify-between ${strong ? "font-extrabold" : ""} ${muted ? "text-slate-500" : ""}`}><span>{k}</span><span>{v}</span></div>;
}
function Gate({ msg, href, cta }: { msg: string; href?: string; cta?: string }) {
  return <div className="max-w-md mx-auto py-20 text-center px-4"><p className="font-bold">{msg}</p>{href && <Link className="btn mt-4" href={href}>{cta}</Link>}</div>;
}
