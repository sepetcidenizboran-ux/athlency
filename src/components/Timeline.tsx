import { ORDER_FLOW } from "@/lib/categories";
import type { Dict } from "@/lib/dict";

export function Timeline({ status, t }: { status: string; t: Dict }) {
  if (status === "CANCELLED" || status === "REFUNDED") return <p className="badge bg-red-100 text-red-800">{t.st[status]}</p>;
  const idx = ORDER_FLOW.indexOf(status as (typeof ORDER_FLOW)[number]);
  return (
    <ol className="grid gap-2">
      {ORDER_FLOW.map((s, i) => (
        <li key={s} className={`flex items-center gap-3 text-sm ${i <= idx ? "font-bold" : "text-slate-400"}`}>
          <span className={`w-5 h-5 rounded-full grid place-items-center text-[10px] text-white ${i <= idx ? "bg-emerald-600" : "bg-slate-300"}`}>{i <= idx ? "✓" : ""}</span>{t.st[s]}
        </li>
      ))}
    </ol>
  );
}
