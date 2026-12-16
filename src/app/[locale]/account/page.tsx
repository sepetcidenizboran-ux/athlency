import Link from "next/link";
import { redirect } from "next/navigation";
import { db } from "@/lib/db";
import { getCtx } from "@/lib/ctx";
import { L } from "@/lib/i18n-core";
import { formatMoney } from "@/lib/market";
import { Timeline } from "@/components/Timeline";
import { VendorPanel } from "@/components/VendorPanel";
import { EmptyState } from "@/components/EmptyState";

export default async function Account({ params }: { params: Promise<{ locale: string }> }) {
  const { locale, t, user } = await getCtx((await params).locale);
  if (!user) redirect(`/${locale}/login?next=/${locale}/account`);
  const orders = await db.order.findMany({ where: { OR: [{ userId: user.id }, { email: user.email }] }, orderBy: { createdAt: "desc" }, include: { vendor: true, variant: true } });
  const c = user.corporate;
  return (
    <div className="max-w-4xl mx-auto px-4 py-10 grid gap-6">
      <div><h1 className="display text-3xl">{t.myAccount}</h1><p className="text-slate-600">{user.fullName} · {user.email}</p></div>
      {(user.role === "ATHLETE" || user.role === "CLUB") && <VendorPanel user={user} locale={locale} t={t} />}
      {user.role === "CORPORATE" && <p className={`card p-4 text-sm font-bold ${user.corpStatus === "APPROVED" ? "text-emerald-700" : "text-amber-700"}`}>{t.corpStatus}: {user.corpStatus}{user.corpStatus === "PENDING" && ` — ${t.corpPending}`}</p>}
      <section><h2 className="display text-xl mb-3">{t.orders}</h2>
        {!orders.length ? <EmptyState art="cart">{t.noOrders}</EmptyState> : <div className="grid gap-3">
          {orders.map((o) => (
            <details key={o.id} className="card p-4">
              <summary className="cursor-pointer flex flex-wrap justify-between gap-2 items-center">
                <span><b>{o.number}</b> · {o.vendor.name} — {L(o.variant.name, locale)}</span>
                <span className="badge bg-slate-900 text-white">{t.st[o.status as keyof typeof t.st]}</span>
              </summary>
              <div className="mt-3 grid gap-2 text-sm">
                <p>{t.total}: <b>{formatMoney(o.total, o.currency as "TRY" | "USD", locale)}</b> · {t.dueNow}: {formatMoney(o.dueNow, o.currency as "TRY" | "USD", locale)}</p>
                {o.balanceDue > 0 && <p>{t.balanceLater}: {formatMoney(o.balanceDue, o.currency as "TRY" | "USD", locale)} {o.balancePaid ? "✓" : ""}</p>}
                {o.estimatedDelivery && <p>{t.eta}: {o.estimatedDelivery}</p>}
                {o.status === "AWAITING_PAYMENT" && <Link className="btn btn-brand w-fit" href={`/${locale}/pay/${o.number}`}>{t.payNow}</Link>}
                <Timeline status={o.status} t={t} />
              </div>
            </details>
          ))}</div>}
      </section>
      <section className="card p-5 text-sm grid gap-1"><h2 className="display text-lg">{t.billingInfo}</h2><p className="text-slate-500 text-xs">{t.billingInfoNote}</p>
        {c ? <><p>{c.companyName}</p><p>{t.tax}: {c.taxNumber}</p><p>{c.billingAddress}</p></> : <p>{orders[0]?.billingAddress || "—"}</p>}
      </section>
    </div>
  );
}
