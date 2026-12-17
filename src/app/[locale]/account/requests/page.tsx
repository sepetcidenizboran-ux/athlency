import { db } from "@/lib/db";
import { getCtx } from "@/lib/ctx";
import { L } from "@/lib/i18n-core";
import { getAT } from "@/lib/account-i18n";
import { needRole } from "@/lib/panel";
import { EmptyState } from "@/components/EmptyState";

export default async function Requests({ params }: { params: Promise<{ locale: string }> }) {
  const { locale, user } = await getCtx((await params).locale);
  const u = needRole(user, "CORPORATE");
  const a = getAT(locale);
  const reqs = await db.specialRequest.findMany({ where: { OR: [{ userId: u.id }, { email: u.email }] }, orderBy: { createdAt: "desc" }, include: { vendor: true, variant: true } });
  const tone: Record<string, string> = { NEW: "bg-amber-100 text-amber-900", QUOTED: "bg-emerald-100 text-emerald-800", CLOSED: "bg-slate-100 text-slate-700" };
  const label: Record<string, string> = { NEW: a.reqNEW, QUOTED: a.reqQUOTED, CLOSED: a.reqCLOSED };
  return (
    <div className="grid gap-5">
      <h1 className="display text-3xl">{a.requestsT}</h1>
      {reqs.length ? (
        <ul className="grid gap-3">
          {reqs.map((r) => (
            <li key={r.id} className="card p-4 grid gap-2">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span><b>{L(r.variant.name, locale)}</b> <span className="text-[var(--muted)]">· {r.vendor.name}</span></span>
                <span className={`badge ${tone[r.status] ?? tone.NEW}`}>{label[r.status] ?? r.status}</span>
              </div>
              <p className="text-sm"><span className="text-[var(--muted)]">{a.reqBriefL}: </span>{r.brief}</p>
              <p className="text-xs text-[var(--muted)]">{r.createdAt.toLocaleDateString(locale)}{r.preferredDate ? ` · ${a.prefDateL}: ${r.preferredDate}` : ""}</p>
            </li>
          ))}
        </ul>
      ) : <EmptyState art="search">{a.reqEmpty}</EmptyState>}
    </div>
  );
}
