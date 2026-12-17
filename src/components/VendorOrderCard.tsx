import { L, type Locale } from "@/lib/i18n-core";
import { formatMoney } from "@/lib/market";
import { getAT } from "@/lib/account-i18n";
import { Timeline } from "@/components/Timeline";
import { Form } from "@/components/Forms";
import { orderStepAction } from "@/app/actions/panel";
import type { Dict } from "@/lib/dict";

type O = { id: string; number: string; status: string; total: number; currency: string; createdAt: Date; fullName: string; notes: string | null; preferredDate: string | null; variant: { name: string } };

/** An order from the athlete's / club's point of view. Shows only what they need to deliver: no email, phone or address. */
export function VendorOrderCard({ o, locale, t }: { o: O; locale: Locale; t: Dict }) {
  const a = getAT(locale);
  const act = o.status === "SENT_TO_ATHLETE" || o.status === "ATHLETE_APPROVED";
  const hidden = (step: string) => <><input type="hidden" name="locale" value={locale} /><input type="hidden" name="orderId" value={o.id} /><input type="hidden" name="step" value={step} /></>;
  return (
    <details className={`card p-4 ${act ? "border-[var(--brand)]" : ""}`} open={act}>
      <summary className="cursor-pointer flex flex-wrap items-center justify-between gap-2">
        <span className="min-w-0"><b className="block truncate">{L(o.variant.name, locale)}</b><span className="text-sm text-[var(--muted)]">{o.number} · {o.createdAt.toLocaleDateString(locale)}</span></span>
        <span className="flex items-center gap-3"><b>{formatMoney(o.total, o.currency as "TRY" | "USD", locale)}</b><span className={`badge ${act ? "bg-[var(--brand)] text-white" : "bg-slate-900 text-white"}`}>{t.st[o.status as keyof typeof t.st]}</span></span>
      </summary>
      <div className="mt-4 grid gap-4 text-sm">
        <dl className="grid sm:grid-cols-3 gap-3">
          <div><dt className="text-[var(--muted)]">{a.customerL}</dt><dd className="font-semibold">{o.fullName}</dd></div>
          {o.preferredDate && <div><dt className="text-[var(--muted)]">{a.prefDateL}</dt><dd className="font-semibold">{o.preferredDate}</dd></div>}
          {o.notes && <div className="sm:col-span-3"><dt className="text-[var(--muted)]">{a.notesL}</dt><dd className="whitespace-pre-line">{o.notes}</dd></div>}
        </dl>
        {o.status === "SENT_TO_ATHLETE" && (
          <div className="grid sm:grid-cols-2 gap-4">
            <Form action={orderStepAction} className="grid gap-2">{hidden("accept")}<textarea name="note" rows={2} className="input" placeholder={a.acceptNote} /><button className="btn btn-brand w-fit">{a.accept}</button></Form>
            <Form action={orderStepAction} className="grid gap-2">{hidden("decline")}<textarea name="note" rows={2} required className="input" placeholder={a.declineReason} /><button className="btn btn-ghost w-fit">{a.decline}</button></Form>
          </div>
        )}
        {o.status === "ATHLETE_APPROVED" && (
          <Form action={orderStepAction} className="grid gap-2 max-w-lg">{hidden("deliver")}<textarea name="note" rows={2} className="input" placeholder={a.deliverNote} /><button className="btn btn-brand w-fit">{a.markDelivered}</button></Form>
        )}
        {(o.status === "PENDING_APPROVAL" || o.status === "PAYMENT_RECEIVED") && <p className="text-[var(--muted)]">{a.waitingTeam}</p>}
        <Timeline status={o.status} t={t} />
      </div>
    </details>
  );
}
