import Link from "next/link";
import { db } from "@/lib/db";
import { getCtx } from "@/lib/ctx";
import { getAT } from "@/lib/account-i18n";
import { needRole, vendorOf, VENDOR_ROLES } from "@/lib/panel";
import { VendorOrderCard } from "@/components/VendorOrderCard";
import { EmptyState } from "@/components/EmptyState";

export default async function Incoming({ params, searchParams }: { params: Promise<{ locale: string }>; searchParams: Promise<{ s?: string }> }) {
  const { locale, t, user } = await getCtx((await params).locale);
  const u = needRole(user, ...VENDOR_ROLES);
  const a = getAT(locale);
  const vendor = await vendorOf(u.id);
  const all = (await searchParams).s === "all";
  const orders = vendor ? await db.order.findMany({
    where: { vendorId: vendor.id, status: all ? { not: "AWAITING_PAYMENT" } : { in: ["SENT_TO_ATHLETE", "ATHLETE_APPROVED"] } },
    orderBy: { createdAt: "desc" }, include: { variant: true },
  }) : [];
  const tabs: [string, string, string][] = [["", a.needAction, ""], ["all", a.allOrdersT, "all"]];
  return (
    <div className="grid gap-5">
      <h1 className="display text-3xl">{a.incomingT}</h1>
      <div className="flex gap-2" role="tablist">
        {tabs.map(([k, label]) => (
          <Link key={k} role="tab" aria-selected={all === (k === "all")} href={`/${locale}/account/incoming${k ? `?s=${k}` : ""}`}
            className={`rounded-full border px-4 py-1.5 text-sm font-semibold ${all === (k === "all") ? "bg-[var(--brand)] border-[var(--brand)] text-white" : "border-[var(--line)] bg-[var(--surface)] text-[var(--muted)]"}`}>{label}</Link>
        ))}
      </div>
      {orders.length ? <div className="grid gap-3">{orders.map((o) => <VendorOrderCard key={o.id} o={o} locale={locale} t={t} />)}</div>
        : <EmptyState art="cart">{all ? a.noIncoming : a.nothingToDo}</EmptyState>}
    </div>
  );
}
