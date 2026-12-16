import { db } from "@/lib/db";
import { corpDecision } from "../actions";
import { H } from "@/components/AdminUi";

export default async function Corp() {
  const users = await db.user.findMany({ where: { role: "CORPORATE" }, include: { corporate: true }, orderBy: [{ corpStatus: "asc" }, { createdAt: "desc" }] });
  return (
    <>
      <H>Corporate (B2B) approvals</H>
      <div className="grid gap-3">{users.map((u) => (
        <div key={u.id} className="card p-4 grid md:grid-cols-[1fr_auto] gap-3 text-sm">
          <div><p><b>{u.corporate?.companyName}</b> <span className={`badge ${u.corpStatus === "APPROVED" ? "bg-emerald-100 text-emerald-800" : u.corpStatus === "REJECTED" ? "bg-red-100 text-red-800" : "bg-amber-100 text-amber-900"}`}>{u.corpStatus}</span></p>
            <p>Tax/VAT: {u.corporate?.taxNumber} · {u.fullName} · {u.email} · {u.phone ?? u.corporate?.contactPhone}</p><p className="text-slate-600">{u.corporate?.billingAddress}</p>
            {u.corporate?.rejectReason && <p className="text-red-700">Reason: {u.corporate.rejectReason}</p>}</div>
          <form action={corpDecision} className="flex flex-wrap gap-2 items-start"><input type="hidden" name="id" value={u.id} />
            <input name="reason" placeholder="Reject reason" className="input w-40" />
            <button name="decision" value="approve" className="btn bg-emerald-700">Approve</button><button name="decision" value="reject" className="btn btn-ghost">Reject</button></form>
        </div>))}{!users.length && <p>No applications.</p>}</div>
    </>
  );
}
