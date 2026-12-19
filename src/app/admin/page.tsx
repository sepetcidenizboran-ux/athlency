import Link from "next/link";
import { db } from "@/lib/db";
import { H } from "@/components/AdminUi";

export default async function Dash() {
  const [orders, awaiting, pending, corp, reqs, subs, vendors] = await Promise.all([
    db.order.count(), db.order.count({ where: { status: "PENDING_APPROVAL" } }), db.order.count({ where: { status: "AWAITING_PAYMENT" } }),
    db.user.count({ where: { role: "CORPORATE", corpStatus: "PENDING" } }), db.specialRequest.count({ where: { status: "NEW" } }), db.subscriber.count(), db.vendor.count(),
  ]);
  const cards = [["Orders", orders, "orders"], ["Pending approval", awaiting, "orders"], ["Awaiting payment", pending, "orders"], ["Corporate applications", corp, "corporate"], ["New special requests", reqs, "requests"], ["Subscribers", subs, "subscribers"], ["Athletes & clubs", vendors, "vendors"]] as const;
  return <><H>Dashboard</H><div className="grid grid-cols-2 lg:grid-cols-4 gap-4">{cards.map(([l, v, h]) => <Link key={l} href={`/admin/${h}`} className="card p-4 hover:border-black"><p className="text-xs text-slate-500">{l}</p><p className="display text-3xl">{v}</p></Link>)}</div></>;
}
