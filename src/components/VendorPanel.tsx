import Link from "next/link";
import { db } from "@/lib/db";
import { L } from "@/lib/i18n-core";
import { formatMoney } from "@/lib/market";
import { getAT } from "@/lib/account-i18n";
import { Timeline } from "@/components/Timeline";
import { EmptyState } from "@/components/EmptyState";
import type { SessionUser } from "@/lib/auth";
import type { Dict } from "@/lib/dict";
import type { Locale } from "@/lib/i18n-core";

/** Read-only athlete / club panel (Phase 1). Edits stay with the Athlency team. */
export async function VendorPanel({ user, locale, t }: { user: SessionUser; locale: Locale; t: Dict }) {
  const a = getAT(locale);
  const app = await db.vendorApplication.findUnique({ where: { userId: user.id } });
  const vendor = await db.vendor.findUnique({ where: { ownerUserId: user.id }, include: { variants: { orderBy: { createdAt: "asc" } }, sports: { include: { sport: true } } } });
  const orders = vendor ? await db.order.findMany({ where: { vendorId: vendor.id }, orderBy: { createdAt: "desc" }, include: { variant: true }, take: 50 }) : [];
  const title = user.role === "CLUB" ? a.panelClub : a.panelAth;
  const st = (app?.status ?? "PENDING") as "PENDING" | "APPROVED" | "REJECTED";
  const tone = st === "APPROVED" ? "bg-emerald-100 text-emerald-800" : st === "REJECTED" ? "bg-red-100 text-red-800" : "bg-amber-100 text-amber-900";
  return (
    <section className="grid gap-5">
      <div className="card p-5 grid gap-2">
        <h2 className="display text-xl">{title}</h2>
        <p className="text-sm">{a.status}: <span className={`badge ${tone}`}>{a[st]}</span></p>
        {st === "PENDING" && <p className="text-sm text-slate-600">{a.pendingMsg}</p>}
        {st === "REJECTED" && <p className="text-sm text-red-700">{a.rejectedMsg}{app?.rejectReason ? ` ${a.reason}: ${app.rejectReason}` : ""}</p>}
        {app && <p className="text-xs text-slate-500">{app.displayName} · {app.sports}</p>}
      </div>
      {vendor && <>
        <div className="card p-5 grid gap-2 text-sm">
          <h3 className="display text-lg">{a.profile}</h3>
          <p><b>{vendor.name}</b> {!vendor.active && <span className="badge bg-slate-100 text-slate-700">{a.inactive}</span>}</p>
          <p className="text-slate-600">{L(vendor.shortDesc, locale)}</p>
          <p className="text-xs text-slate-500">{vendor.sports.map((s) => L(s.sport.name, locale)).join(" · ")}</p>
          <Link className="btn btn-ghost w-fit" href={`/${locale}/athlete/${vendor.slug}`}>{a.viewProfile}</Link>
        </div>
        <div className="card p-5 grid gap-2 text-sm">
          <h3 className="display text-lg">{a.services}</h3>
          {!vendor.variants.length ? <EmptyState art="shelf">{a.noServices}</EmptyState> : vendor.variants.map((v) => (
            <p key={v.id} className="flex justify-between gap-3 border-b border-[var(--line)] pb-1"><span>{L(v.name, locale)} {!v.active && <span className="badge bg-slate-100 text-slate-700">{a.inactive}</span>}</span>
              <b>{v.pricingModel === "SPECIAL" ? t.special : [v.priceTRY != null ? formatMoney(v.priceTRY, "TRY", locale) : null, v.priceUSD != null ? formatMoney(v.priceUSD, "USD", locale) : null].filter(Boolean).join(" · ")}</b></p>
          ))}
        </div>
        <div className="card p-5 grid gap-2 text-sm">
          <h3 className="display text-lg">{a.incoming}</h3>
          {!orders.length ? <p className="text-slate-600">{a.noIncoming}</p> : orders.map((o) => (
            <details key={o.id} className="border-b border-[var(--line)] pb-2">
              <summary className="cursor-pointer flex flex-wrap justify-between gap-2"><span><b>{o.number}</b> · {L(o.variant.name, locale)}</span><span className="badge bg-slate-900 text-white">{t.st[o.status as keyof typeof t.st]}</span></summary>
              <div className="mt-2 grid gap-1"><p>{a.total}: <b>{formatMoney(o.total, o.currency as "TRY" | "USD", locale)}</b> · {a.date}: {o.createdAt.toLocaleDateString(locale)}</p><Timeline status={o.status} t={t} /></div>
            </details>
          ))}
        </div>
      </>}
      <p className="text-xs text-slate-500">{a.readOnly}</p>
    </section>
  );
}
