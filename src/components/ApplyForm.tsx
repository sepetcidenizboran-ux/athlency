import { getAT } from "@/lib/account-i18n";
import { Form, Field } from "@/components/Forms";
import { applyAction } from "@/app/actions/auth";

export function ApplyForm({ locale, kind }: { locale: string; kind: "ATHLETE" | "CLUB" }) {
  const a = getAT(locale);
  const club = kind === "CLUB";
  return (
    <div className="max-w-lg mx-auto px-4 py-12">
      <h1 className="display text-3xl">{club ? a.applyClub : a.applyAth}</h1><p className="text-sm text-slate-600 mb-4">{a.applyNote}</p>
      <Form action={applyAction} className="card p-5 grid gap-4">
        <input type="hidden" name="locale" value={locale} /><input type="hidden" name="kind" value={kind} />
        <Field label={club ? a.displayClub : a.displayAth} name="displayName" required />
        <Field label={a.sports} name="sports" required placeholder={a.sportsHint} />
        <Field label={a.social} name="socialUrl" />
        <Field label={club ? a.aboutClub : a.about} name="note" textarea />
        <Field label={a.fullName} name="fullName" required />
        <div className="grid sm:grid-cols-2 gap-4"><Field label={a.email} name="email" type="email" required /><Field label={a.phone} name="phone" type="tel" required /></div>
        <Field label={a.password} name="password" type="password" required />
        <button className="btn btn-brand">{a.submit}</button>
      </Form>
    </div>
  );
}
