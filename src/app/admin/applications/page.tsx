import { db } from "@/lib/db";
import { applicationDecision, setVendorActive } from "../actions";
import { H } from "@/components/AdminUi";
import { honoursOf, parseCV, roleOf } from "@/lib/cv";

export default async function Applications() {
  const apps = await db.vendorApplication.findMany({ include: { user: { include: { vendor: { select: { id: true, slug: true, active: true } } } } }, orderBy: [{ status: "asc" }, { createdAt: "desc" }] });
  return (
    <>
      <H>Athlete &amp; club applications</H>
      <p className="text-sm text-slate-600 mb-3">
        Approving creates the profile from what the applicant wrote and uploaded, <b>hidden</b>. Check it, then press <b>Publish</b> to show it
        on the Athletes / Clubs pages (also possible later under Athletes &amp; clubs). Services are added under Services.
      </p>
      <div className="grid gap-3">{apps.map((a) => {
        const photos = (() => { try { return JSON.parse(a.images ?? "[]") as string[]; } catch { return []; } })();
        const profile = (() => { try { return JSON.parse(a.profile ?? "{}") as { tagline?: string; cv?: string }; } catch { return {}; } })();
        const cv = parseCV(profile.cv ? JSON.stringify(profile.cv) : null);
        const v = a.user.vendor;
        return (
          <div key={a.id} className="card p-4 grid md:grid-cols-[1fr_auto] gap-4 text-sm">
            <div className="grid gap-2">
              <p><b className="text-base">{a.displayName}</b> <span className="badge bg-slate-100 text-slate-700">{a.kind}</span>{" "}
                <span className={`badge ${a.status === "APPROVED" ? "bg-emerald-100 text-emerald-800" : a.status === "REJECTED" ? "bg-red-100 text-red-800" : "bg-amber-100 text-amber-800"}`}>{a.status}</span>
                {v && <span className={`badge ms-1 ${v.active ? "bg-emerald-600 text-white" : "bg-slate-200 text-slate-700"}`}>{v.active ? "LIVE" : "HIDDEN"}</span>}</p>
              <p>Sports: {a.sports} · {a.user.fullName} · {a.user.email} · {a.user.phone}</p>
              {a.socialUrl && <p className="text-slate-600">{a.socialUrl}</p>}
              {profile.tagline && <p className="font-semibold">“{profile.tagline}”</p>}
              {a.note && <p className="text-slate-600 whitespace-pre-line">{a.note}</p>}
              {(cv.born || cv.founded || cv.city || cv.venue || roleOf(cv, "tr")) && (
                <p className="text-slate-600">{[roleOf(cv, "tr"), cv.born && `b. ${cv.born}`, cv.founded && `est. ${cv.founded}`, cv.city, cv.venue].filter(Boolean).join(" · ")}</p>
              )}
              {!!cv.career?.length && <p className="text-slate-600">Career: {cv.career.map((r) => `${r.years} ${r.team}`.trim()).join(" → ")}</p>}
              {honoursOf(cv, "tr").length > 0 && <ul className="list-disc ps-5 text-slate-600">{honoursOf(cv, "tr").map((h, i) => <li key={i}>{h.year && `${h.year} · `}{h.title}</li>)}</ul>}
              {photos.length > 0 && (
                <div className="flex flex-wrap gap-2 pt-1">{photos.map((ph, i) => (
                  // eslint-disable-next-line @next/next/no-img-element
                  <a key={ph} href={ph} target="_blank" rel="noreferrer"><img src={ph} alt={`Photo ${i + 1}`} className={`h-24 rounded-md object-cover border ${i === 0 ? "w-20 border-[var(--brand)] border-2" : "w-24"}`} /></a>
                ))}</div>
              )}
              {a.rejectReason && <p className="text-red-700">Reason: {a.rejectReason}</p>}
            </div>
            <div className="flex flex-col gap-2 items-stretch md:w-56">
              {a.status !== "APPROVED" && <form action={applicationDecision} className="grid gap-2"><input type="hidden" name="id" value={a.id} />
                <button name="decision" value="approve" className="btn bg-emerald-700">Approve</button>
                <input name="reason" placeholder="Reject reason" className="input" />
                <button name="decision" value="reject" className="btn btn-ghost">Reject</button></form>}
              {v && <>
                <form action={setVendorActive}><input type="hidden" name="id" value={v.id} /><input type="hidden" name="active" value={v.active ? "0" : "1"} />
                  <button className={`btn w-full ${v.active ? "btn-ghost" : "bg-emerald-700"}`}>{v.active ? "Hide from site" : "Publish on site"}</button></form>
                <a className="text-center text-sm underline" href={`/tr/athlete/${v.slug}`} target="_blank" rel="noreferrer">{v.active ? "View profile" : "Profile (visible once published)"}</a>
              </>}
            </div>
          </div>
        );
      })}{!apps.length && <p>No applications.</p>}</div>
    </>
  );
}
