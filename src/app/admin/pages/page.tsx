import { db } from "@/lib/db";
import { saveCms } from "../actions";
import { F, Tri, H } from "@/components/AdminUi";
import { L } from "@/lib/i18n-core";

export default async function Pages() {
  const pages = await db.cmsPage.findMany({ orderBy: { slug: "asc" } });
  const form = (p?: (typeof pages)[number]) => (
    <form action={saveCms} className="grid gap-3"><F label="Slug (about, how-it-works, privacy, terms, kvkk, …)" name="slug" defaultValue={p?.slug} required />
      <Tri name="title" label="Title" defaults={p?.title} /><Tri name="body" label="Body" defaults={p?.body} textarea /><button className="btn w-fit">Save</button></form>);
  return (
    <>
      <H>CMS pages</H>
      <details className="card p-4 mb-4"><summary className="font-bold cursor-pointer">+ New page</summary><div className="mt-3">{form()}</div></details>
      <div className="grid gap-2">{pages.map((p) => <details key={p.id} className="card p-4"><summary className="cursor-pointer"><b>{L(p.title, "en")}</b> <span className="text-slate-500">/page/{p.slug}</span></summary><div className="mt-3">{form(p)}</div></details>)}</div>
    </>
  );
}
