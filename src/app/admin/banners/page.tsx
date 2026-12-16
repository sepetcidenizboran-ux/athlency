import { db } from "@/lib/db";
import { saveBanner, deleteBanner } from "../actions";
import { F, Tri, Chk, H } from "@/components/AdminUi";
import { L } from "@/lib/i18n-core";

export default async function Banners() {
  const banners = await db.banner.findMany({ orderBy: { order: "asc" } });
  const form = (b?: (typeof banners)[number]) => (
    <form action={saveBanner} className="grid gap-3">{b && <input type="hidden" name="id" value={b.id} />}
      <Tri name="title" label="Title" defaults={b?.title} /><Tri name="subtitle" label="Subtitle" defaults={b?.subtitle} /><Tri name="cta" label="Button text" defaults={b?.cta} />
      <div className="grid md:grid-cols-4 gap-3"><F label="Link (path, e.g. /athletes)" name="href" defaultValue={b?.href} /><F label="Image URL or 'colorA|colorB'" name="image" defaultValue={b?.image} /><F label="Order" name="order" type="number" defaultValue={b?.order ?? 0} /><div className="self-end"><Chk name="active" label="Active" checked={b ? b.active : true} /></div></div>
      <button className="btn w-fit">{b ? "Save" : "Create"}</button></form>);
  return (
    <>
      <H>Homepage banners</H>
      <details className="card p-4 mb-4"><summary className="font-bold cursor-pointer">+ New banner</summary><div className="mt-3">{form()}</div></details>
      <div className="grid gap-2">{banners.map((b) => (
        <details key={b.id} className="card p-4"><summary className="cursor-pointer"><b>{L(b.title, "en")}</b> <span className="text-slate-500 text-sm">#{b.order} {!b.active && "(inactive)"}</span></summary>
          <div className="mt-3">{form(b)}<form action={deleteBanner} className="mt-2"><input type="hidden" name="id" value={b.id} /><button className="text-red-600 text-sm underline">Delete</button></form></div></details>))}</div>
    </>
  );
}
