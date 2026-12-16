import { db } from "@/lib/db";
import { quoteRequest, closeRequest } from "../actions";
import { H } from "@/components/AdminUi";
import { L } from "@/lib/i18n-core";
import Link from "next/link";

export default async function Requests() {
  const reqs = await db.specialRequest.findMany({ orderBy: { createdAt: "desc" }, include: { vendor: true, variant: true, orders: true } });
  return (
    <>
      <H>Special order requests</H>
      <div className="grid gap-3">{reqs.map((r) => (
        <div key={r.id} className="card p-4 text-sm grid gap-2">
          <div className="flex flex-wrap justify-between gap-2"><p><b>{r.vendor.name}</b> — {L(r.variant.name, "en")} <span className="badge bg-slate-900 text-white">{r.market}</span></p><span className="badge bg-violet-100 text-violet-800">{r.status}</span></div>
          <p>{r.fullName} · {r.email} · {r.phone ?? "—"} {r.preferredDate && `· preferred ${r.preferredDate}`}</p>
          <p className="bg-slate-50 rounded p-2 whitespace-pre-line">{r.brief}{r.notes && `\n\n${r.notes}`}</p>
          {r.orders.map((o) => <p key={o.id}>Order <Link className="underline font-bold" href={`/admin/orders/${o.id}`}>{o.number}</Link> — {o.total} {o.currency} — customer pay link: <code>/en/pay/{o.number}</code></p>)}
          {r.status !== "CLOSED" && <form action={quoteRequest} className="flex flex-wrap items-end gap-2"><input type="hidden" name="id" value={r.id} />
            <div><label className="label">Custom price ({r.market === "TR" ? "TRY" : "USD"})</label><input name="price" type="number" min="1" required className="input w-40" /></div>
            <div><label className="label">Est. delivery</label><input name="eta" placeholder="e.g. 7 days" className="input w-40" /></div>
            <button className="btn btn-brand">Create manual order</button></form>}
          {r.status !== "CLOSED" && <form action={closeRequest}><input type="hidden" name="id" value={r.id} /><button className="text-xs underline text-slate-500">Close request</button></form>}
        </div>))}{!reqs.length && <p>No requests.</p>}</div>
    </>
  );
}
