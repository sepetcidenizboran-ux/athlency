import Link from "next/link";
import { db } from "@/lib/db";
import { getCtx } from "@/lib/ctx";
import { getAT } from "@/lib/account-i18n";
import { OrderCard } from "@/components/OrderCard";
import { EmptyState } from "@/components/EmptyState";

const OPEN = ["AWAITING_PAYMENT", "PAYMENT_RECEIVED", "PENDING_APPROVAL", "SENT_TO_ATHLETE", "ATHLETE_APPROVED"];
export default async function Orders({ params, searchParams }: { params: Promise<{ locale: string }>; searchParams: Promise<{ s?: string }> }) {
  const { locale, t, user } = await getCtx((await params).locale);
  const a = getAT(locale);
  const s = (await searchParams).s ?? "all";
  const status = s === "active" ? { in: OPEN } : s === "done" ? { equals: "DELIVERED" } : s === "closed" ? { in: ["CANCELLED", "REFUNDED"] } : undefined;
  const orders = await db.order.findMany({ where: { OR: [{ userId: user!.id }, { email: user!.email }], ...(status ? { status } : {}) }, orderBy: { createdAt: "desc" }, include: { vendor: true, variant: true } });
  const tabs = [["all", a.fAll], ["active", a.fActive], ["done", a.fDone], ["closed", a.fClosed]];
  return (
    <div className="grid gap-5">
      <h1 className="display text-3xl">{a.nav.orders}</h1>
      <div className="flex flex-wrap gap-2" role="tablist">
        {tabs.map(([k, label]) => (
          <Link key={k} role="tab" aria-selected={s === k} href={`/${locale}/account/orders${k === "all" ? "" : `?s=${k}`}`}
            className={`rounded-full border px-4 py-1.5 text-sm font-semibold ${s === k ? "bg-[var(--brand)] border-[var(--brand)] text-white" : "border-[var(--line)] bg-[var(--surface)] text-[var(--muted)]"}`}>{label}</Link>
        ))}
      </div>
      {orders.length ? <div className="grid gap-3">{orders.map((o) => <OrderCard key={o.id} o={o} locale={locale} t={t} />)}</div>
        : <EmptyState art="cart">{s === "all" ? t.noOrders : a.ordersEmpty}</EmptyState>}
    </div>
  );
}
