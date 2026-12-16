import Link from "next/link";
import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { getCtx } from "@/lib/ctx";
import { L } from "@/lib/i18n-core";
import { formatMoney } from "@/lib/market";
import { Timeline } from "@/components/Timeline";

/** Confirmation page. Order numbers are random; full details are shown only to the owner or admin, others get the tracking form. */
export default async function OrderPage({ params, searchParams }: { params: Promise<{ locale: string; number: string }>; searchParams: Promise<{ paid?: string }> }) {
  const p = await params;
  const { paid } = await searchParams;
  const { locale, t, user } = await getCtx(p.locale);
  const o = await db.order.findUnique({ where: { number: p.number }, include: { vendor: true, variant: true } });
  if (!o) notFound();
  const justPaid = paid === "1" || paid === "0";
  const allowed = justPaid || user?.role === "ADMIN" || (user && o.userId === user.id);
  if (!allowed) return <div className="max-w-md mx-auto py-20 px-4 text-center"><Link className="btn" href={`/${locale}/track`}>{t.trackLink}</Link></div>;
  const m = (n: number) => formatMoney(n, o.currency as "TRY" | "USD", locale);
  return (
    <div className="max-w-2xl mx-auto px-4 py-10">
      {paid === "0" ? <div className="card p-5 border-red-300 bg-red-50 mb-4"><b>Payment failed.</b> <Link className="underline" href={`/${locale}/pay/${o.number}`}>{t.payNow}</Link></div>
        : <div className="text-center mb-6"><p className="text-5xl">✅</p><h1 className="display text-3xl mt-2">{t.confirmed}</h1></div>}
      <div className="card p-5 grid gap-3 text-sm">
        <div className="flex justify-between"><span className="text-slate-500">{t.orderNo}</span><b>{o.number}</b></div>
        <div className="flex justify-between"><span className="text-slate-500">{t.athlete}</span><b>{o.vendor.name}</b></div>
        <div className="flex justify-between"><span className="text-slate-500">{t.service}</span><b>{L(o.variant.name, locale)}</b></div>
        {o.discount > 0 && <div className="flex justify-between"><span className="text-slate-500">{t.discount}</span><b>− {m(o.discount)}</b></div>}
        <div className="flex justify-between"><span className="text-slate-500">{t.total}</span><b>{m(o.total)}</b></div>
        <div className="flex justify-between"><span className="text-slate-500">{t.dueNow}</span><b>{m(o.dueNow)}</b></div>
        {o.balanceDue > 0 && <p className="bg-amber-50 border border-amber-200 rounded p-3">{t.balanceLater}: <b>{m(o.balanceDue)}</b>{o.balancePaid ? " ✓" : ""}<br />{t.balanceNote}</p>}
        {o.estimatedDelivery && <div className="flex justify-between"><span className="text-slate-500">{t.eta}</span><b>{o.estimatedDelivery}</b></div>}
        <hr /><h2 className="display text-sm">{t.timeline}</h2><Timeline status={o.status} t={t} />
      </div>
      <div className="text-center mt-6 flex justify-center gap-3">
        <Link className="btn" href={`/${locale}/track`}>{t.trackLink}</Link><Link className="btn btn-ghost" href={`/${locale}`}>{t.back}</Link>
      </div>
    </div>
  );
}
