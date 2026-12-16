import Link from "next/link";
import { getCtx } from "@/lib/ctx";
import { Form, Field } from "@/components/Forms";
import { registerAction } from "@/app/actions/auth";

export default async function Register({ params }: { params: Promise<{ locale: string }> }) {
  const { locale, t } = await getCtx((await params).locale);
  return (
    <div className="max-w-md mx-auto px-4 py-12">
      <h1 className="display text-3xl mb-4">{t.register}</h1>
      <Form action={registerAction} className="card p-5 grid gap-4">
        <input type="hidden" name="locale" value={locale} />
        <Field label={t.fullName} name="fullName" required /><Field label={t.email} name="email" type="email" required />
        <Field label={t.phone} name="phone" type="tel" /><Field label={t.password} name="password" type="password" required />
        <button className="btn btn-brand">{t.register}</button>
      </Form>
      <p className="text-sm mt-4 text-center">{t.haveAccount} <Link className="font-bold underline" href={`/${locale}/login`}>{t.login}</Link> · <Link className="font-bold underline" href={`/${locale}/register/corporate`}>{t.registerCorp}</Link></p>
    </div>
  );
}
