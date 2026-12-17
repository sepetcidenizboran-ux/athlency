import Link from "next/link";
import { L, type Locale } from "@/lib/i18n-core";
import { formatMoney } from "@/lib/market";
import type { Dict } from "@/lib/dict";

type O = { number: string; status: string; total: number; currency: string; createdAt: Date; vendor: { name: string }; variant: { name: string } };
const TONE: Record<string, string> = { DELIVERED: "bg-emerald-100 text-emerald-800", CANCELLED: "bg-red-100 text-red-800", REFUNDED: "bg-red-100 text-red-800", AWAITING_PAYMENT: "bg-amber-100 text-amber-800" };

/** One order as a card; the whole card opens the order page (detail + live tracking). */
export function OrderCard({ o, locale, t }: { o: O; locale: Locale; t: Dict }) {
  return (
    <Link href={`/${locale}/order/${o.number}`} className="card p-4 flex flex-wrap items-center justify-between gap-3 hover:border-[var(--brand)] transition-colors">
      <span className="min-w-0">
        <b className="block truncate">{L(o.variant.name, locale)}</b>
        <span className="text-sm text-[var(--muted)]">{o.vendor.name} · {o.number} · {o.createdAt.toLocaleDateString(locale)}</span>
      </span>
      <span className="flex items-center gap-3">
        <b>{formatMoney(o.total, o.currency as "TRY" | "USD", locale)}</b>
        <span className={`badge ${TONE[o.status] ?? "bg-[var(--brand-soft)] text-[var(--brand)]"}`}>{t.st[o.status as keyof typeof t.st]}</span>
      </span>
    </Link>
  );
}
