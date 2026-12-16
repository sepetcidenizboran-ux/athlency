import { db } from "@/lib/db";
import { H } from "@/components/AdminUi";

export default async function Subs() {
  const subs = await db.subscriber.findMany({ orderBy: { createdAt: "desc" } });
  return <><H>Newsletter subscribers ({subs.length})</H>
    <table className="card w-full text-sm"><tbody>{subs.map((s) => <tr key={s.id} className="border-t"><td className="p-2">{s.email}</td><td className="p-2">{s.locale}</td><td className="p-2 text-slate-500">{s.createdAt.toLocaleDateString("en-GB")}</td></tr>)}</tbody></table></>;
}
