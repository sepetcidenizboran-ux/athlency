import { notFound, redirect } from "next/navigation";
import { db } from "@/lib/db";
import { getCtx } from "@/lib/ctx";
import { L } from "@/lib/i18n-core";
import { formatMoney } from "@/lib/market";
import { mockPayAction, completeBillingAction } from "@/app/actions/orders";
import { Form, Field, Check } from "@/components/Forms";

export default async function Pay({ params }: { params: Promise<{ locale: string; number: string }> }) {
  const p = await params;
  const { locale, t } = await getCtx(p.locale);
  const o = await db.order.findUnique({ where: { number: p.number }, include: { vendor: true, variant: true } });
  if (!o) notFound();
  if (o.status !== "AWAITING_PAYMENT") redirect(`/${locale}/order/${o.number}`);
  const money = formatMoney(o.dueNow, o.currency as "TRY" | "USD", locale);
  if (!o.billingAddress) return (
    <div className="max-w-xl mx-auto px-4 py-8">
      <h1 className="display text-2xl mb-1">{t.checkout}</h1>
      <p className="text-slate-600 mb-4">{o.vendor.name} — {L(o.variant.name, locale)} · <b>{money}</b></p>
      <Form action={completeBillingAction} className="card p-5 grid gap-4">
        <input type="hidden" name="locale" value={locale} /><input type="hidden" name="number" value={o.number} />
        {o.customerType === "B2B" && <><Field label={t.company} name="company" required defaultValue={o.companyName} /><Field label={t.tax} name="tax" required defaultValue={o.taxNumber} /></>}
        <Field label={t.phone} name="phone" required defaultValue={o.phone} />
        <Field label={t.billing} name="billing" required textarea />
        <Check name="kvkk" label={t.consentKvkk} /><Check name="terms" label={t.consentTerms} />
        <button className="btn btn-brand">{t.payNow}</button>
      </Form>
    </div>
  );
  const live = o.gateway === "PAYTR" ? "PayTR" : "Stripe";
  return (
    <div className="max-w-md mx-auto px-4 py-12">
      <div className="card p-6 grid gap-4 text-center">
        <p className="badge bg-amber-100 text-amber-900 mx-auto">TEST MODE · {live} (mock)</p>
        <h1 className="display text-2xl">{live}</h1>
        <p className="text-slate-600 text-sm">{o.vendor.name} — {L(o.variant.name, locale)}</p>
        <p className="display text-4xl">{money}</p>
        <form action={mockPayAction} className="grid gap-2">
          <input type="hidden" name="locale" value={locale} /><input type="hidden" name="number" value={o.number} />
          <button name="result" value="ok" className="btn btn-brand">Simulate successful payment</button>
          <button name="result" value="fail" className="btn btn-ghost">Simulate failed payment</button>
        </form>
        <p className="text-xs text-slate-500">No real charge is made. Set live gateway keys to enable real payments.</p>
      </div>
    </div>
  );
}
