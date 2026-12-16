import { db } from "@/lib/db";
import { applicationDecision } from "../actions";
import { H } from "@/components/AdminUi";

export default async function Applications() {
  const apps = await db.vendorApplication.findMany({ include: { user: true }, orderBy: [{ status: "asc" }, { createdAt: "desc" }] });
  return (
    <>
      <H>Athlete &amp; club applications</H>
      <p className="text-sm text-slate-600 mb-3">Approving creates an <b>inactive</b> profile linked to the applicant. Add their services under Services, then switch the profile to Active under Athletes.</p>
      <div className="grid gap-3">{apps.map((a) => (
        <div key={a.id} className="card p-4 grid md:grid-cols-[1fr_auto] gap-3 text-sm">
          <div><p><b>{a.displayName}</b> <span className="badge bg-slate-100 text-slate-700">{a.kind}</span> <span className={`badge ${a.status === "APPROVED" ? "bg-emerald-100 text-emerald-800" : a.status === "REJECTED" ? "bg-red-100 text-red-800" : "bg-amber-100 text-amber-900"}`}>{a.status}</span></p>
            <p>Sports: {a.sports} · {a.user.fullName} · {a.user.email} · {a.user.phone}</p>
            {a.socialUrl && <p className="text-slate-600">{a.socialUrl}</p>}{a.note && <p className="text-slate-600">{a.note}</p>}
            {a.rejectReason && <p className="text-red-700">Reason: {a.rejectReason}</p>}</div>
          {a.status !== "APPROVED" && <form action={applicationDecision} className="flex flex-wrap gap-2 items-start"><input type="hidden" name="id" value={a.id} />
            <input name="reason" placeholder="Reject reason" className="input w-40" />
            <button name="decision" value="approve" className="btn bg-emerald-700">Approve</button><button name="decision" value="reject" className="btn btn-ghost">Reject</button></form>}
        </div>))}{!apps.length && <p>No applications.</p>}</div>
    </>
  );
}
