import { getCtx } from "@/lib/ctx";
import { getAT } from "@/lib/account-i18n";
import { Form, Field } from "@/components/Forms";
import { updateProfileAction, changePasswordAction } from "@/app/actions/account";
import { updateCompanyAction } from "@/app/actions/panel";

export default async function Profile({ params }: { params: Promise<{ locale: string }> }) {
  const { locale, t, user } = await getCtx((await params).locale);
  const a = getAT(locale);
  const c = user!.corporate;
  return (
    <div className="grid gap-6 max-w-xl">
      <h1 className="display text-3xl">{a.profileT}</h1>
      <section className="card p-5 grid gap-4">
        <h2 className="display text-lg">{a.personalT}</h2>
        <Form action={updateProfileAction}>
          <input type="hidden" name="locale" value={locale} />
          <Field label={a.fullName} name="fullName" required defaultValue={user!.fullName} />
          <Field label={a.phone} name="phone" type="tel" defaultValue={user!.phone} />
          <div><span className="label">{a.email}</span><p className="input bg-[var(--surface-2)] text-[var(--muted)]">{user!.email}</p><p className="text-xs text-[var(--muted)] mt-1">{a.emailLocked}</p></div>
          <button className="btn btn-brand w-fit">{t.save}</button>
        </Form>
      </section>
      {user!.role === "CORPORATE" && (
        <section className="card p-5 grid gap-4">
          <h2 className="display text-lg">{a.companyT}</h2>
          <Form action={updateCompanyAction}>
            <input type="hidden" name="locale" value={locale} />
            <Field label={a.companyL} name="company" required defaultValue={c?.companyName} />
            <Field label={a.taxL} name="tax" required defaultValue={c?.taxNumber} />
            <Field label={a.billL} name="address" required textarea defaultValue={c?.billingAddress} />
            <Field label={a.contactPhoneL} name="phone" type="tel" defaultValue={c?.contactPhone} />
            <button className="btn btn-brand w-fit">{t.save}</button>
          </Form>
        </section>
      )}
      <section className="card p-5 grid gap-4">
        <h2 className="display text-lg">{a.securityT}</h2>
        <Form action={changePasswordAction}>
          <input type="hidden" name="locale" value={locale} />
          <Field label={a.curPw} name="current" type="password" required />
          <Field label={a.newPw} name="next" type="password" required />
          <button className="btn btn-brand w-fit">{t.save}</button>
        </Form>
      </section>
    </div>
  );
}
