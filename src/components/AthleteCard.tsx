import Link from "next/link";
import { Portrait } from "./Portrait";
import { AudienceBadge } from "./Badges";
import type { VendorCard } from "@/lib/catalog";
import type { Dict } from "@/lib/dict";
import { formatMoney, type Currency } from "@/lib/market";

export function AthleteCard({ a, locale, t, currency, priority }: { a: VendorCard; locale: string; t: Dict; currency: Currency; priority?: boolean }) {
  return (
    <Link href={`/${locale}/athlete/${a.slug}`} className="group card overflow-hidden flex flex-col hover:border-[var(--accent)] hover:-translate-y-0.5 transition-all duration-200" data-priority={priority}>
      <div className="relative aspect-[4/5] overflow-hidden">
        <Portrait name={a.name} image={a.images[0]} className="w-full h-full group-hover:scale-105 transition-transform duration-500" />
        <div className="absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-black/70 to-transparent" />
        <div className="absolute top-2 start-2 flex gap-1">
          {a.kind === "CLUB" && <span className="badge bg-white text-black">{t.clubs}</span>}
          {a.hasB2B && <AudienceBadge aud={a.b2bOnly ? "B2B" : "BOTH"} t={t} />}
        </div>
        <span className="absolute top-2 end-2 hud !text-white/80 bg-black/50 rounded-full px-2 py-0.5">{a.count} {t.nServices}</span>
        <div className="absolute bottom-2 start-3 end-3"><h3 className="display text-xl leading-none text-white drop-shadow">{a.name}</h3></div>
      </div>
      <div className="p-3 flex flex-col gap-2 flex-1">
        <div className="flex flex-wrap gap-1.5">{a.sports.map((s) => <span key={s.slug} className="hud !tracking-wider !normal-case !text-[var(--accent)]">#{s.name.toLowerCase()}</span>)}</div>
        <p className="text-sm text-slate-500 line-clamp-2 min-h-[2.5rem]">{a.short}</p>
        <div className="mt-auto flex items-center justify-between gap-2">
          <p className="text-sm font-extrabold">{a.minPrice != null ? <><span className="text-slate-500 font-medium">{t.from} </span>{formatMoney(a.minPrice, currency, locale)}</> : t.onRequest}</p>
          <span className="pill group-hover:bg-white group-hover:text-black">{t.explore} →</span>
        </div>
      </div>
    </Link>
  );
}
