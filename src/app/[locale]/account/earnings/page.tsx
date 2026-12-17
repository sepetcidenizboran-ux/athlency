import { db } from "@/lib/db";
import { getCtx } from "@/lib/ctx";
import { L } from "@/lib/i18n-core";
import { formatMoney } from "@/lib/market";
import { getAT } from "@/lib/account-i18n";
import { needRole, vendorOf, VENDOR_ROLES, PAID_STATUSES } from "@/lib/panel";
import { EmptyState } from "@/components/EmptyState";

export default async function Earnings({ params }: { params: Promise<{ locale: string }> }) {
  const { locale, t, user } = await getCtx((await params).locale);
  const u = needRole(user, ...VENDOR_ROLES);
  const a = getAT(locale);
  const vendor = await vendorOf(u.id);
  const orders = vendor ? await db.order.findMany({ where: { vendorId: vendor.id, status: { in: PAID_STATUSES } }, orderBy: { createdAt: "desc" }, include: { variant: true } }) : [];
  const sum = (cur: string, f: (s: string) => boolean) => orders.filter((o) => o.currency === cur && f(o.status)).reduce((n, o) => n + o.total, 0);
  const cur = (["TRY", "USD"] as const).filter((c) => orders.some((o) => o.currency === c));
  return (
    <div className="grid gap-5">
      <h1 className="display text-3xl">{a.earningsT}</h1>
      {orders.length ? <>
        {cur.map((c) => (
          <div key={c} className="grid grid-cols-3 gap-3">
            {([[a.grossL, () => true], [a.inProgressL, (s: string) => s !== "DELIVERED"], [a.deliveredL, (s: string) => s === "DELIVERED"]] as const).map(([label, fn]) => (
              <div key={label} className="card p-4"><b className="display text-2xl block break-words">{formatMoney(sum(c, fn), c, locale)}</b><span className="text-sm text-[var(--muted)]">{label}</span></div>
            ))}
          </div>
        ))}
        <div className="card overflow-x-auto">
          <table className="w-full text-sm">
            <thead><tr className="text-start text-[var(--muted)]"><th className="p-3 text-start">{a.colOrder}</th><th className="p-3 text-start">{a.colDate}</th><th className="p-3 text-start">{a.colAmount}</th><th className="p-3 text-start" /></tr></thead>
            <tbody>{orders.map((o) => (
              <tr key={o.id} className="border-t border-[var(--line)]">
                <td className="p-3"><b>{L(o.variant.name, locale)}</b><span className="block text-[var(--muted)]">{o.number}</span></td>
                <td className="p-3 whitespace-nowrap">{o.createdAt.toLocaleDateString(locale)}</td>
                <td className="p-3 whitespace-nowrap font-semibold">{formatMoney(o.total, o.currency as "TRY" | "USD", locale)}</td>
                <td className="p-3"><span className="badge bg-slate-900 text-white">{t.st[o.status as keyof typeof t.st]}</span></td>
              </tr>))}</tbody>
          </table>
        </div>
        <p className="text-xs text-[var(--muted)]">{a.earnNote}</p>
      </> : <EmptyState art="cart">{a.noIncoming}</EmptyState>}
    </div>
  );
}
