import { db } from "@/lib/db";
import { saveVendor, deleteVendor, setVendorActive } from "../actions";
import { F, Tri, Sel, Chk, H } from "@/components/AdminUi";
import { L } from "@/lib/i18n-core";

export default async function Vendors() {
  const [vendors, sports] = await Promise.all([db.vendor.findMany({ orderBy: { rankScore: "desc" }, include: { sports: true } }), db.sport.findMany({ orderBy: { order: "asc" } })]);
  const form = (v?: (typeof vendors)[number]) => (
    <form action={saveVendor} className="grid gap-3">
      {v && <input type="hidden" name="id" value={v.id} />}
      <div className="grid md:grid-cols-4 gap-3">
        <F label="Name" name="name" defaultValue={v?.name} required /><F label="Slug (URL)" name="slug" defaultValue={v?.slug} />
        <Sel label="Type" name="kind" value={v?.kind} options={[["ATHLETE", "Athlete"], ["CLUB", "Club"]]} />
        <Sel label="Audience" name="audience" value={v?.audience} options={[["B2C", "Individual"], ["BOTH", "Individual + Corporate"], ["B2B", "Corporate only"]]} />
        <F label="Ranking score (higher = first)" name="rankScore" type="number" defaultValue={v?.rankScore ?? 0} /><F label="Accent color" name="accent" defaultValue={v?.accent ?? "#4310bd"} />
      </div>
      <Tri name="short" label="Short description" defaults={v?.shortDesc} /><Tri name="long" label="Detailed description" defaults={v?.longDesc} textarea />
      <F label="Images (one per line: URL, or 'colorA|colorB' placeholder)" name="images" textarea defaultValue={v ? (JSON.parse(v.images) as string[]).join("\n") : ""} />
      <div className="flex flex-wrap gap-4">{sports.map((sp) => <label key={sp.id} className="flex items-center gap-2 text-sm"><input type="checkbox" name="sports" value={sp.id} defaultChecked={v?.sports.some((x) => x.sportId === sp.id)} />{sp.icon} {L(sp.name, "en")}</label>)}</div>
      <div className="flex gap-6"><Chk name="featured" label="Featured on homepage" checked={v?.featured} /><Chk name="active" label="Active" checked={v ? v.active : true} /></div>
      <button className="btn w-fit">{v ? "Save" : "Create"}</button>
    </form>
  );
  return (
    <>
      <H>Athletes & clubs</H>
      <details className="card p-4 mb-4"><summary className="font-bold cursor-pointer">+ New athlete / club</summary><div className="mt-3">{form()}</div></details>
      <p className="text-sm text-slate-600 mb-3">LIVE profiles show on the site; HIDDEN ones (e.g. just approved) don&apos;t. One click switches.</p>
      <div className="grid gap-2">{vendors.map((v) => (
        <div key={v.id} className="card p-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <span><b>{v.name}</b> <span className="text-slate-500">/{v.slug}</span>{" "}
              <span className={`badge ${v.active ? "bg-emerald-600 text-white" : "bg-slate-200 text-slate-700"}`}>{v.active ? "LIVE" : "HIDDEN"}</span></span>
            <span className="flex items-center gap-3 text-sm">rank {v.rankScore} · {v.audience} {v.featured && "⭐"}
              <form action={setVendorActive}><input type="hidden" name="id" value={v.id} /><input type="hidden" name="active" value={v.active ? "0" : "1"} />
                <button className={`btn min-h-9 px-3 text-xs ${v.active ? "btn-ghost" : "bg-emerald-700"}`}>{v.active ? "Hide" : "Publish"}</button></form></span>
          </div>
          <details className="mt-2">
            <summary className="cursor-pointer text-sm font-semibold text-slate-600">Edit</summary>
            <div className="mt-3">{form(v)}<form action={deleteVendor} className="mt-2"><input type="hidden" name="id" value={v.id} /><button className="text-red-600 text-sm underline">Delete (deactivates if it has orders)</button></form></div>
          </details>
        </div>))}</div>
    </>
  );
}
