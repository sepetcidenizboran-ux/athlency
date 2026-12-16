import Link from "next/link";
import { db } from "@/lib/db";
import { H } from "@/components/AdminUi";
import { ALL_STATUSES } from "@/lib/categories";
import { L } from "@/lib/i18n-core";

export default async function Orders({ searchParams }: { searchParams: Promise<{ status?: string; q?: string }> }) {
  const { status, q } = await searchParams;
  const orders = await db.order.findMany({
    where: { ...(status ? { status } : {}), ...(q ? { OR: [{ number: { contains: q.toUpperCase() } }, { email: { contains: q.toLowerCase() } }] } : {}) },
    orderBy: { createdAt: "desc" }, include: { vendor: true, variant: true }, take: 200,
  });
  return (
    <>
      <H>Orders</H>
      <form className="flex gap-2 mb-4"><input name="q" defaultValue={q} placeholder="Order no or email" className="input w-64" />
        <select name="status" defaultValue={status ?? ""} className="input w-52"><option value="">All statuses</option>{ALL_STATUSES.map((s) => <option key={s}>{s}</option>)}</select><button className="btn">Filter</button></form>
      <table className="card w-full text-sm"><thead className="text-start bg-slate-50"><tr>{["Order", "Athlete / service", "Customer", "Total", "Balance", "Status"].map((h) => <th key={h} className="p-2 text-start">{h}</th>)}</tr></thead>
        <tbody>{orders.map((o) => (
          <tr key={o.id} className="border-t"><td className="p-2"><Link className="underline font-bold" href={`/admin/orders/${o.id}`}>{o.number}</Link></td>
            <td className="p-2">{o.vendor.name} — {L(o.variant.name, "en")}</td><td className="p-2">{o.fullName}<br /><span className="text-slate-500">{o.email}</span></td>
            <td className="p-2">{o.total} {o.currency}</td><td className="p-2">{o.balanceDue ? `${o.balanceDue} ${o.balancePaid ? "✓ paid" : "due"}` : "—"}</td><td className="p-2"><span className="badge bg-slate-900 text-white">{o.status}</span></td></tr>))}</tbody></table>
    </>
  );
}
