import type { Dict } from "@/lib/dict";
export function PricingBadge({ model, t }: { model: string; t: Dict }) {
  const m = { FIXED: ["bg-emerald-100 text-emerald-800", t.fixed], DEPOSIT: ["bg-amber-100 text-amber-900", t.deposit], SPECIAL: ["bg-violet-100 text-violet-800", t.special] }[model] ?? ["bg-slate-100", model];
  return <span className={`badge ${m[0]}`}>{m[1]}</span>;
}
export function AudienceBadge({ aud, t }: { aud: string; t: Dict }) {
  const m = { B2C: ["bg-slate-100 text-slate-700", t.b2cOnly], B2B: ["bg-blue-600 text-white", t.b2bOnly], BOTH: ["bg-blue-100 text-blue-800", t.bothAud] }[aud] ?? ["bg-slate-100", aud];
  return <span className={`badge ${m[0]}`}>{m[1]}</span>;
}
export function MarketBadge({ market, t }: { market: string; t: Dict }) {
  const label = market === "TR" ? t.mkTR : market === "GLOBAL" ? t.mkGLOBAL : `${t.mkTR} + ${t.mkGLOBAL}`;
  return <span className="badge bg-slate-900 text-white">{label}</span>;
}
