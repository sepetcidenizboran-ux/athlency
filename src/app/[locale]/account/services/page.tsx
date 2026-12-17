import { getCtx } from "@/lib/ctx";
import { L } from "@/lib/i18n-core";
import { formatMoney } from "@/lib/market";
import { getAT } from "@/lib/account-i18n";
import { needRole, vendorOf, VENDOR_ROLES } from "@/lib/panel";
import { EmptyState } from "@/components/EmptyState";
import { toggleServiceAction } from "@/app/actions/panel";

export default async function Services({ params }: { params: Promise<{ locale: string }> }) {
  const { locale, t, user } = await getCtx((await params).locale);
  const u = needRole(user, ...VENDOR_ROLES);
  const a = getAT(locale);
  const vendor = await vendorOf(u.id);
  return (
    <div className="grid gap-5">
      <h1 className="display text-3xl">{a.servicesT}</h1>
      <p className="text-sm text-[var(--muted)]">{a.servicesNote}</p>
      {vendor?.variants.length ? (
        <ul className="grid gap-3">
          {vendor.variants.map((v) => (
            <li key={v.id} className="card p-4 flex flex-wrap items-center justify-between gap-3">
              <span className="min-w-0"><b className="block">{L(v.name, locale)}</b>
                <span className="text-sm text-[var(--muted)]">{t.cat[v.category as keyof typeof t.cat]} · {v.pricingModel === "SPECIAL" ? t.special : [v.priceTRY != null ? formatMoney(v.priceTRY, "TRY", locale) : null, v.priceUSD != null ? formatMoney(v.priceUSD, "USD", locale) : null].filter(Boolean).join(" · ")}</span></span>
              <form action={toggleServiceAction} className="flex items-center gap-3">
                <input type="hidden" name="variantId" value={v.id} />
                <span className={`badge ${v.active ? "bg-emerald-100 text-emerald-800" : "bg-slate-100 text-slate-700"}`}>{v.active ? a.showOnSite : a.hiddenOnSite}</span>
                <button className="btn btn-ghost text-sm">{v.active ? a.hideBtn : a.showBtn}</button>
              </form>
            </li>
          ))}
        </ul>
      ) : <EmptyState art="shelf">{a.noServices}</EmptyState>}
    </div>
  );
}
