import Link from "next/link";
import { db } from "@/lib/db";
import { getCtx } from "@/lib/ctx";
import { getAT } from "@/lib/account-i18n";
import { VendorOrderCard } from "@/components/VendorOrderCard";
import { vendorOf, VENDOR_ROLES, OPEN_STATUSES, PAID_STATUSES } from "@/lib/panel";
import { EmptyState } from "@/components/EmptyState";
import { OrderCard } from "@/components/OrderCard";
import { formatMoney } from "@/lib/market";
import type { Locale } from "@/lib/i18n-core";
import type { Dict } from "@/lib/dict";
import type { SessionUser } from "@/lib/auth";

const OPEN = OPEN_STATUSES;

export default async function Account({ params }: { params: Promise<{ locale: string }> }) {
  const { locale, t, user } = await getCtx((await params).locale);
  const a = getAT(locale);
  const u = user!;
  if (VENDOR_ROLES.includes(u.role)) return <VendorOverview locale={locale} t={t} u={u} />;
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

/** Overview for athlete / club accounts: application status, what needs action, and the numbers. */
async function VendorOverview({ locale, t, u }: { locale: Locale; t: Dict; u: SessionUser }) {
  const a = getAT(locale);
  const [app, vendor] = await Promise.all([db.vendorApplication.findUnique({ where: { userId: u.id } }), vendorOf(u.id)]);
  const orders = vendor ? await db.order.findMany({ where: { vendorId: vendor.id, status: { in: PAID_STATUSES } }, orderBy: { createdAt: "desc" }, include: { variant: true } }) : [];
  const todo = orders.filter((o) => o.status === "SENT_TO_ATHLETE" || o.status === "ATHLETE_APPROVED");
  const inProgress = orders.filter((o) => o.status !== "DELIVERED").length;
  const done = orders.filter((o) => o.status === "DELIVERED").length;
  const gross = (c: string) => orders.filter((o) => o.currency === c).reduce((n, o) => n + o.total, 0);
  const cur = gross("TRY") >= gross("USD") ? "TRY" : "USD";
  const st = (app?.status ?? "PENDING") as "PENDING" | "APPROVED" | "REJECTED";
  const tone = st === "APPROVED" ? "bg-emerald-100 text-emerald-800" : st === "REJECTED" ? "bg-red-100 text-red-800" : "bg-amber-100 text-amber-900";
  const stats: [string, string | number][] = [[a.needAction, todo.length], [a.inProgressL, inProgress], [a.deliveredL, done], [a.grossL, formatMoney(gross(cur), cur as "TRY" | "USD", locale)]];
  return (
    <div className="grid gap-7">
      <div>
        <h1 className="display text-3xl">{u.role === "CLUB" ? a.panelClub : a.panelAth}</h1>
        <p className="text-[var(--muted)] text-sm mt-1">{vendor?.name ?? app?.displayName} · {u.email}</p>
      </div>
      <section className="card p-5 grid gap-2">
        <p className="text-sm">{a.status}: <span className={`badge ${tone}`}>{a[st]}</span></p>
        {st === "PENDING" && <p className="text-sm text-slate-600">{a.pendingMsg}</p>}
        {st === "REJECTED" && <p className="text-sm text-red-700">{a.rejectedMsg}{app?.rejectReason ? ` ${a.reason}: ${app.rejectReason}` : ""}</p>}
        {vendor && <Link className="text-sm font-semibold text-[var(--brand)] w-fit" href={`/${locale}/athlete/${vendor.slug}`}>{a.viewProfile} →</Link>}
      </section>
      {vendor && <>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
          {stats.map(([label, n]) => <div key={label} className="card p-4"><b className="display text-2xl block break-words">{n}</b><span className="text-sm text-[var(--muted)]">{label}</span></div>)}
        </div>
        <section>
          <div className="flex items-baseline justify-between mb-3"><h2 className="display text-xl">{a.needAction}</h2>
            <Link className="text-sm font-semibold text-[var(--brand)]" href={`/${locale}/account/incoming`}>{a.viewAll} →</Link></div>
          {todo.length ? <div className="grid gap-3">{todo.slice(0, 3).map((o) => <VendorOrderCard key={o.id} o={o} locale={locale} t={t} />)}</div>
            : <EmptyState art="cart">{a.nothingToDo}</EmptyState>}
        </section>
      </>}
    </div>
  );
}
