import Link from "next/link";
import { notFound } from "next/navigation";
import { getCtx } from "@/lib/ctx";
import { L } from "@/lib/i18n-core";
import { resolvePurchasable } from "@/lib/purchase";
import { Form, Field, Check } from "@/components/Forms";
import { submitRequestAction } from "@/app/actions/orders";
import { availabilityOf, usesCalendar } from "@/lib/availability";
import { getCT } from "@/lib/calendar-i18n";
import { DatePicker } from "@/components/calendar/DatePicker";

export default async function RequestPage({ params, searchParams }: { params: Promise<{ locale: string; vendor: string; variant: string }>; searchParams: Promise<{ sent?: string }> }) {
  const p = await params;
  const { locale, t, user, market } = await getCtx(p.locale);
  const r = await resolvePurchasable(p.vendor, p.variant, user, market);
  if (!r || r.variant.pricingModel !== "SPECIAL") notFound();
  if ((await searchParams).sent) return (
    <div className="max-w-md mx-auto py-20 px-4 text-center">
      <p className="text-5xl">✅</p><h1 className="display text-2xl mt-3">{t.requestSent}</h1><p className="text-slate-600 mt-2">{t.requestSentP}</p>
      <Link href={`/${locale}`} className="btn mt-6">{t.back}</Link>
    </div>
  );
  if (r.blocked) return <p className="text-center py-20 font-bold">{t.b2bPending}</p>;
  // in-person services: only the athlete's open days can be picked
  const cal = usesCalendar(r.variant) ? await availabilityOf(r.vendor.id) : null;
  const ct = getCT(locale);
  return (
    <div className="max-w-2xl mx-auto px-4 py-8">
      <h1 className="display text-3xl">{t.requestT}</h1>
      <p className="text-slate-600 mt-1 mb-6">{r.vendor.name} — {L(r.variant.name, locale)}</p>
      <Form action={submitRequestAction} className="card p-5 grid gap-4">
        <input type="hidden" name="locale" value={locale} /><input type="hidden" name="vendor" value={p.vendor} /><input type="hidden" name="variant" value={p.variant} />
        <Field label={t.fullName} name="fullName" required defaultValue={user?.fullName} />
        <div className="grid sm:grid-cols-2 gap-4">
          <Field label={t.email} name="email" type="email" required defaultValue={user?.email} />
          <Field label={t.phone} name="phone" type="tel" defaultValue={user?.phone} />
        </div>
        <Field label={t.brief} name="brief" required textarea />
        {cal ? <DatePicker open={cal.open} today={cal.today} locale={locale} c={ct}
          hint={r.vendor.kind === "CLUB" ? ct.pickHintClub : ct.pickHint.replace("{name}", r.vendor.name)} noDays={ct.noDays.replace("{name}", r.vendor.name)} />
          : <Field label={t.preferredDate} name="date" type="date" />}
        <Field label={t.notes} name="notes" textarea />
        <Check name="kvkk" label={t.consentKvkk} />
        <button className="btn btn-brand">{t.submit}</button>
      </Form>
    </div>
  );
}
