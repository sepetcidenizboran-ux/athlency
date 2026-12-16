import { getCtx } from "@/lib/ctx";
import { Form, Field } from "@/components/Forms";
import { registerAction } from "@/app/actions/auth";

export default async function RegisterCorp({ params }: { params: Promise<{ locale: string }> }) {
  const { locale, t } = await getCtx((await params).locale);
  return (
    <div className="max-w-lg mx-auto px-4 py-12">
      <h1 className="display text-3xl">{t.registerCorp}</h1><p className="text-sm text-slate-600 mb-4">{t.corpNote}</p>
      <Form action={registerAction} className="card p-5 grid gap-4">
        <input type="hidden" name="locale" value={locale} /><input type="hidden" name="corporate" value="1" />
        <Field label={t.company} name="company" required /><Field label={t.tax} name="tax" required />
        <Field label={t.billing} name="address" textarea required />
        <Field label={t.fullName} name="fullName" required />
        <div className="grid sm:grid-cols-2 gap-4"><Field label={t.email} name="email" type="email" required /><Field label={t.phone} name="phone" type="tel" required /></div>
        <Field label={t.password} name="password" type="password" required />
        <button className="btn btn-brand">{t.registerCorp}</button>
      </Form>
    </div>
  );
}
