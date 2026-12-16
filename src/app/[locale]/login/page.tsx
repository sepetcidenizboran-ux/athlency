import Link from "next/link";
import { getCtx } from "@/lib/ctx";
import { Form, Field } from "@/components/Forms";
import { loginAction } from "@/app/actions/auth";

export default async function Login({ params, searchParams }: { params: Promise<{ locale: string }>; searchParams: Promise<{ next?: string }> }) {
  const { locale, t } = await getCtx((await params).locale);
  const { next } = await searchParams;
  return (
    <div className="max-w-md mx-auto px-4 py-12">
      <h1 className="display text-3xl mb-4">{t.login}</h1>
      <Form action={loginAction} className="card p-5 grid gap-4">
        <input type="hidden" name="locale" value={locale} /><input type="hidden" name="next" value={next ?? ""} />
        <Field label={t.email} name="email" type="email" required /><Field label={t.password} name="password" type="password" required />
        <button className="btn btn-brand">{t.login}</button>
        <Link href={`/${locale}/forgot`} className="text-sm underline">{t.forgot}</Link>
      </Form>
      <p className="text-sm mt-4 text-center">{t.noAccount} <Link className="font-bold underline" href={`/${locale}/register`}>{t.register}</Link> · <Link className="font-bold underline" href={`/${locale}/register/corporate`}>{t.registerCorp}</Link></p>
    </div>
  );
}
