import { db } from "@/lib/db";
import { getCtx } from "@/lib/ctx";
import { L } from "@/lib/i18n-core";
import { formatMoney } from "@/lib/market";
import { Timeline } from "@/components/Timeline";

export default async function Track({ params, searchParams }: { params: Promise<{ locale: string }>; searchParams: Promise<{ number?: string; email?: string }> }) {
  const { locale, t } = await getCtx((await params).locale);
  const { number, email } = await searchParams;
  const o = number && email ? await db.order.findFirst({ where: { number: number.trim().toUpperCase(), email: email.trim().toLowerCase() }, include: { vendor: true, variant: true } }) : null;
  return (
    <div className="max-w-xl mx-auto px-4 py-10">
      <h1 className="display text-3xl mb-4">{t.trackT}</h1>
      <form className="card p-5 grid gap-3">
        <div><label className="label" htmlFor="number">{t.orderNo}</label><input id="number" name="number" required defaultValue={number} placeholder="ATH-XXXXXXXX" className="input" /></div>
        <div><label className="label" htmlFor="email">{t.email}</label><input id="email" name="email" type="email" required defaultValue={email} className="input" /></div>
        <button className="btn">{t.check}</button>
      </form>
      {number && email && !o && <p className="mt-4 text-red-600 font-semibold">{t.notFound}</p>}
      {o && (
        <div className="card p-5 mt-4 grid gap-2 text-sm">
          <p><b>{o.vendor.name}</b> — {L(o.variant.name, locale)}</p>
          <p>{t.total}: <b>{formatMoney(o.total, o.currency as "TRY" | "USD", locale)}</b></p>
          {o.estimatedDelivery && <p>{t.eta}: <b>{o.estimatedDelivery}</b></p>}
          {o.balanceDue > 0 && <p>{t.balanceLater}: {formatMoney(o.balanceDue, o.currency as "TRY" | "USD", locale)} {o.balancePaid ? "✓" : ""}</p>}
          <hr /><Timeline status={o.status} t={t} />
        </div>
      )}
    </div>
  );
}
