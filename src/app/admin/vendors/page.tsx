import { db } from "@/lib/db";
import { saveVendor, deleteVendor } from "../actions";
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
      <div className="grid gap-2">{vendors.map((v) => (
        <details key={v.id} className="card p-4">
          <summary className="cursor-pointer flex justify-between"><span><b>{v.name}</b> <span className="text-slate-500">/{v.slug}</span></span><span className="text-sm">rank {v.rankScore} · {v.audience} {v.featured && "⭐"} {!v.active && "(inactive)"}</span></summary>
          <div className="mt-3">{form(v)}<form action={deleteVendor} className="mt-2"><input type="hidden" name="id" value={v.id} /><button className="text-red-600 text-sm underline">Delete (deactivates if it has orders)</button></form></div>
        </details>))}</div>
    </>
  );
}
