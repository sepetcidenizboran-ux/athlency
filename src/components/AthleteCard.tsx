import Link from "next/link";
import { Portrait } from "./Portrait";
import { AudienceBadge } from "./Badges";
import type { VendorCard } from "@/lib/catalog";
import type { Dict } from "@/lib/dict";
import { formatMoney, type Currency } from "@/lib/market";

export function AthleteCard({ a, locale, t, currency }: { a: VendorCard; locale: string; t: Dict; currency: Currency; priority?: boolean }) {
  return (
    <Link href={`/${locale}/athlete/${a.slug}`}
      className="group card overflow-hidden flex flex-col transition-[transform,border-color] duration-200 active:scale-[0.98] pointer-fine:hover:border-[var(--accent)] pointer-fine:hover:-translate-y-0.5">
      <div className="relative aspect-[4/5] overflow-hidden">
        <Portrait name={a.name} image={a.images[0]} className="w-full h-full transition-transform duration-300 ease-out pointer-fine:group-hover:scale-[1.03]" />
        <div className="absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-black/75 to-transparent" />
        <div className="absolute top-2 inset-x-2 flex flex-wrap gap-1">
          {a.kind === "CLUB" && <span className="badge bg-white text-black">{t.clubs}</span>}
          {a.hasB2B && <AudienceBadge aud={a.b2bOnly ? "B2B" : "BOTH"} t={t} />}
        </div>
        <div className="absolute bottom-2 start-3 end-3">
          <h3 className="display text-lg md:text-xl leading-[1.05] text-white drop-shadow line-clamp-2 [overflow-wrap:anywhere]">{a.name}</h3>
        </div>
      </div>
      <div className="p-3 flex flex-col gap-1.5 flex-1">
        <p className="text-xs font-bold text-[var(--accent)] truncate">{a.sports.map((s) => s.name).join(" · ")}</p>
        <p className="text-sm text-slate-500 line-clamp-2 min-h-[2.5rem]">{a.short}</p>
        <div className="mt-auto pt-1 flex flex-wrap items-baseline justify-between gap-x-2 gap-y-0.5">
          <p className="text-sm font-extrabold">{a.minPrice != null ? <><span className="text-slate-500 font-medium">{t.from} </span>{formatMoney(a.minPrice, currency, locale)}</> : t.onRequest}</p>
          <p className="text-xs text-slate-500">{a.count} {t.nServices}</p>
        </div>
      </div>
    </Link>
  );
}
