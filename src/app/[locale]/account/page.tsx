import Link from "next/link";
import { db } from "@/lib/db";
import { getCtx } from "@/lib/ctx";
import { getAT } from "@/lib/account-i18n";
import { VendorDashboard } from "@/components/account/VendorDashboard";
import { VENDOR_ROLES, OPEN_STATUSES } from "@/lib/panel";
import { EmptyState } from "@/components/EmptyState";
import { OrderCard } from "@/components/OrderCard";
import { formatMoney } from "@/lib/market";
import type { Locale } from "@/lib/i18n-core";
import type { Dict } from "@/lib/dict";

const OPEN = OPEN_STATUSES;

export default async function Account({ params }: { params: Promise<{ locale: string }> }) {
  const { locale, t, user } = await getCtx((await params).locale);
  const a = getAT(locale);
  const u = user!;
  if (VENDOR_ROLES.includes(u.role)) return <VendorDashboard user={u} locale={locale} t={t} />;
  const mine = { OR: [{ userId: u.id }, { email: u.email }] };
  const [orders, favCount] = await Promise.all([
    db.order.findMany({ where: mine, orderBy: { createdAt: "desc" }, include: { vendor: true, variant: true } }),
    db.favorite.count({ where: { userId: u.id } }),
  ]);
  const active = orders.filter((o) => OPEN.includes(o.status)).length;
  const done = orders.filter((o) => o.status === "DELIVERED").length;
  const unpaid = orders.filter((o) => o.status === "AWAITING_PAYMENT");
  const reqCount = u.role === "CORPORATE" ? await db.specialRequest.count({ where: { OR: [{ userId: u.id }, { email: u.email }] } }) : 0;
  const stats = (u.role === "CORPORATE" ? [[a.statActive, active], [a.statDone, done], [a.navV.requests, reqCount]] : [[a.statActive, active], [a.statDone, done], [a.statFav, favCount]]) as [string, number][];
  return (
    <div className="grid gap-7">
      <div>
        <h1 className="display text-3xl">{a.hello}, {u.fullName.split(" ")[0]}</h1>
        <p className="text-[var(--muted)] text-sm mt-1">{a.memberSince} {u.createdAt.toLocaleDateString(locale)}</p>
      </div>

      {u.role === "CORPORATE" && <p className={`card p-4 text-sm font-bold ${u.corpStatus === "APPROVED" ? "text-emerald-700" : "text-amber-700"}`}>{t.corpStatus}: {a[(u.corpStatus ?? "PENDING") as "PENDING" | "APPROVED" | "REJECTED"]}{u.corpStatus === "PENDING" && ` — ${t.corpPending}`}</p>}

      <div className="grid grid-cols-3 gap-3">
        {stats.map(([label, n]) => (
          <div key={label} className="card p-4"><b className="display text-3xl block">{n}</b><span className="text-sm text-[var(--muted)]">{label}</span></div>
        ))}
      </div>

      {unpaid.length > 0 && (
        <section className="rounded-xl border border-amber-300 bg-amber-50 p-4 grid gap-3">
          <h2 className="font-bold text-amber-900">{a.needPay}</h2>
          {unpaid.map((o) => (
            <div key={o.id} className="flex flex-wrap items-center justify-between gap-2 text-sm">
              <span>{o.vendor.name} · {o.number} · <b>{formatMoney(o.dueNow, o.currency as "TRY" | "USD", locale)}</b></span>
              <Link className="btn btn-brand" href={`/${locale}/pay/${o.number}`}>{t.payNow}</Link>
            </div>
          ))}
        </section>
      )}

      <section>
        <div className="flex items-baseline justify-between mb-3">
          <h2 className="display text-xl">{a.recent}</h2>
          {orders.length > 0 && <Link className="text-sm font-semibold text-[var(--brand)]" href={`/${locale}/account/orders`}>{a.viewAll} →</Link>}
        </div>
        {orders.length ? <div className="grid gap-3">{orders.slice(0, 4).map((o) => <OrderCard key={o.id} o={o} locale={locale} t={t} />)}</div>
          : <EmptyState art="cart"><span className="block mb-3">{t.noOrders}</span><Link className="btn btn-brand" href={`/${locale}/athletes`}>{a.browse}</Link></EmptyState>}
      </section>
    </div>
  );
}

