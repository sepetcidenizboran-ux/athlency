import { db } from "@/lib/db";
import { saveVariant, deleteVariant } from "../actions";
import { F, Tri, Sel, Chk, H } from "@/components/AdminUi";
import { CATEGORIES } from "@/lib/categories";
import { L } from "@/lib/i18n-core";

export default async function Services({ searchParams }: { searchParams: Promise<{ vendor?: string }> }) {
  const { vendor } = await searchParams;
  const [vendors, variants] = await Promise.all([
    db.vendor.findMany({ orderBy: { name: "asc" } }),
    db.serviceVariant.findMany({ where: vendor ? { vendorId: vendor } : {}, orderBy: [{ vendorId: "asc" }, { category: "asc" }], include: { vendor: true } }),
  ]);
  const form = (v?: (typeof variants)[number]) => (
    <form action={saveVariant} className="grid gap-3">
      {v && <input type="hidden" name="id" value={v.id} />}
      <div className="grid md:grid-cols-4 gap-3">
        <Sel label="Athlete / club" name="vendorId" value={v?.vendorId ?? vendor} options={vendors.map((x) => [x.id, x.name])} />
        <Sel label="Category" name="category" value={v?.category} options={CATEGORIES.map((c) => [c, c])} />
        <F label="Slug (URL, optional)" name="slug" defaultValue={v?.slug} />
        <Sel label="Pricing model" name="pricingModel" value={v?.pricingModel} options={[["FIXED", "Fixed price"], ["DEPOSIT", "Deposit (partial)"], ["SPECIAL", "Special order (quote)"]]} />
        <F label="Price TRY" name="priceTRY" type="number" defaultValue={v?.priceTRY} /><F label="Price USD" name="priceUSD" type="number" defaultValue={v?.priceUSD} />
        <F label="Deposit % (5,10,15,20,30 or custom)" name="depositPct" type="number" defaultValue={v?.depositPct} />
        <Sel label="Active market" name="market" value={v?.market} options={[["BOTH", "Both"], ["TR", "Turkey only"], ["GLOBAL", "Global only"]]} />
        <Sel label="Audience" name="audience" value={v?.audience} options={[["B2C", "B2C"], ["BOTH", "B2C + B2B"], ["B2B", "B2B only"]]} />
        <F label="Turnaround (days)" name="turnaroundDays" type="number" defaultValue={v?.turnaroundDays} />
      </div>
      <Tri name="name" label="Name" defaults={v?.name} /><Tri name="desc" label="Description" defaults={v?.description} textarea />
      <Tri name="contract" label="Licensing / contract terms (optional)" defaults={v?.contractTerms} textarea />
      <div className="flex flex-wrap gap-6">
        <Chk name="needsPreferredDate" label="Ask for preferred date" checked={v?.needsPreferredDate} /><Chk name="productionCostIncluded" label="Production cost included" checked={v ? v.productionCostIncluded : true} />
        <Chk name="athleteConfirmRequired" label="Athlete confirmation required" checked={v ? v.athleteConfirmRequired : true} /><Chk name="active" label="Active" checked={v ? v.active : true} />
      </div>
      <button className="btn w-fit">{v ? "Save" : "Create"}</button>
    </form>
  );
  return (
    <>
      <H>Services & variants</H>
      <form className="mb-4 flex gap-2 items-end"><div><label className="label">Filter by athlete</label>
        <select name="vendor" defaultValue={vendor ?? ""} className="input"><option value="">All</option>{vendors.map((x) => <option key={x.id} value={x.id}>{x.name}</option>)}</select></div><button className="btn">Filter</button></form>
      <details className="card p-4 mb-4"><summary className="font-bold cursor-pointer">+ New service variant</summary><div className="mt-3">{form()}</div></details>
      <div className="grid gap-2">{variants.map((v) => (
        <details key={v.id} className="card p-4">
          <summary className="cursor-pointer flex flex-wrap justify-between gap-2"><span><b>{v.vendor.name}</b> — {L(v.name, "en")}</span>
            <span className="text-sm text-slate-600">{v.category} · {v.pricingModel}{v.depositPct ? ` ${v.depositPct}%` : ""} · ₺{v.priceTRY ?? "—"} / ${v.priceUSD ?? "—"} · {v.market} · {v.audience}{!v.active && " (inactive)"}</span></summary>
          <div className="mt-3">{form(v)}<form action={deleteVariant} className="mt-2"><input type="hidden" name="id" value={v.id} /><button className="text-red-600 text-sm underline">Delete</button></form></div>
        </details>))}</div>
    </>
  );
}
