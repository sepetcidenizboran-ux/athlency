import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { updateOrder } from "../../actions";
import { F, Sel, Chk, H } from "@/components/AdminUi";
import { ALL_STATUSES } from "@/lib/categories";
import { L } from "@/lib/i18n-core";

export default async function OrderAdmin({ params }: { params: Promise<{ id: string }> }) {
  const o = await db.order.findUnique({ where: { id: (await params).id }, include: { vendor: true, variant: true, events: { orderBy: { createdAt: "asc" } }, payments: true } });
  if (!o) notFound();
  return (
    <>
      <H>Order {o.number}</H>
      <p className="mb-4 text-sm">{o.vendor.name} — {L(o.variant.name, "en")} · {o.pricingModel} · {o.gateway} · total <b>{o.total} {o.currency}</b> (due now {o.dueNow}, balance {o.balanceDue}) {o.promoCode && `· promo ${o.promoCode}`}</p>
      <div className="grid lg:grid-cols-[1fr_320px] gap-6">
        <form action={updateOrder} className="card p-4 grid gap-3"><input type="hidden" name="id" value={o.id} />
          <div className="grid md:grid-cols-2 gap-3">
            <Sel label="Status" name="status" value={o.status} options={ALL_STATUSES.map((s) => [s, s])} /><F label="Status note (optional)" name="note" />
            <F label="Estimated delivery (e.g. 3 days)" name="estimatedDelivery" defaultValue={o.estimatedDelivery} />
            <div className="self-end">{o.balanceDue > 0 && <Chk name="balancePaid" label={`Remaining balance (${o.balanceDue} ${o.currency}) received by EFT`} checked={o.balancePaid} />}</div>
            <F label="Full name" name="fullName" defaultValue={o.fullName} required /><F label="Email" name="email" defaultValue={o.email} required />
            <F label="Phone" name="phone" defaultValue={o.phone} /><F label="Company" name="companyName" defaultValue={o.companyName} /><F label="Tax / VAT no" name="taxNumber" defaultValue={o.taxNumber} />
          </div>
          <F label="Billing address" name="billingAddress" textarea defaultValue={o.billingAddress} /><F label="Notes / brief" name="notes" textarea defaultValue={o.notes} />
          {o.preferredDate && <p className="text-sm">Preferred date: {o.preferredDate}</p>}
          <button className="btn w-fit">Save order</button></form>
        <aside className="card p-4 text-sm grid gap-2 h-fit"><h2 className="display">History</h2>
          {o.events.map((e) => <p key={e.id}><b>{e.status}</b> <span className="text-slate-500">{e.createdAt.toLocaleString("en-GB")}</span>{e.note && <><br />{e.note}</>}</p>)}
          {o.payments.length > 0 && <><h2 className="display mt-2">Payments</h2>{o.payments.map((p) => <p key={p.id}>{p.gateway} {p.amount} {p.currency} — {p.status}</p>)}</>}</aside>
      </div>
    </>
  );
}
