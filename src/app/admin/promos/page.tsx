import { db } from "@/lib/db";
import { savePromo, deletePromo } from "../actions";
import { F, Chk, H } from "@/components/AdminUi";

export default async function Promos() {
  const promos = await db.promoCode.findMany({ orderBy: { code: "asc" } });
  return (
    <>
      <H>Promo / discount codes</H>
      <form action={savePromo} className="card p-4 grid md:grid-cols-6 gap-3 items-end mb-4">
        <F label="Code" name="code" required /><F label="Percent off" name="percent" type="number" /><F label="Amount TRY" name="amountTRY" type="number" /><F label="Amount USD" name="amountUSD" type="number" /><F label="Max uses" name="maxUses" type="number" />
        <div className="grid gap-2"><Chk name="active" label="Active" checked /><button className="btn">Save</button></div></form>
      <p className="text-xs text-slate-500 mb-2">Saving an existing code updates it. Use either percent or fixed amounts.</p>
      <div className="grid gap-2">{promos.map((p) => (
        <div key={p.id} className="card p-3 flex justify-between text-sm items-center"><span><b>{p.code}</b> — {p.percent ? `${p.percent}%` : `₺${p.amountTRY ?? "—"} / $${p.amountUSD ?? "—"}`} · used {p.usedCount}{p.maxUses ? `/${p.maxUses}` : ""} {!p.active && "(inactive)"}</span>
          <form action={deletePromo}><input type="hidden" name="id" value={p.id} /><button className="text-red-600 underline">Delete</button></form></div>))}</div>
    </>
  );
}
