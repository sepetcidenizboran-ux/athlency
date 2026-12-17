import Link from "next/link";
import { getCtx } from "@/lib/ctx";
import { L } from "@/lib/i18n-core";
import { getAT } from "@/lib/account-i18n";
import { needRole, vendorOf, VENDOR_ROLES } from "@/lib/panel";
import { Form, Field } from "@/components/Forms";
import { EmptyState } from "@/components/EmptyState";
import { updateShopAction } from "@/app/actions/panel";

export default async function Shop({ params }: { params: Promise<{ locale: string }> }) {
  const { locale, t, user } = await getCtx((await params).locale);
  const u = needRole(user, ...VENDOR_ROLES);
  const a = getAT(locale);
  const vendor = await vendorOf(u.id);
  return (
    <div className="grid gap-5 max-w-xl">
      <h1 className="display text-3xl">{a.shopT}</h1>
      {vendor ? <>
        <p className="text-sm text-[var(--muted)]">{a.shopNote}</p>
        <section className="card p-5">
          <Form action={updateShopAction}>
            <input type="hidden" name="locale" value={locale} />
            <div><span className="label">{a.displayAth}</span><p className="input bg-[var(--surface-2)]">{vendor.name}</p></div>
            <Field label={a.shortDescL} name="short" required defaultValue={L(vendor.shortDesc, locale)} />
            <Field label={a.longDescL} name="long" textarea defaultValue={L(vendor.longDesc, locale)} />
            <button className="btn btn-brand w-fit">{t.save}</button>
          </Form>
        </section>
        <Link className="btn btn-ghost w-fit" href={`/${locale}/athlete/${vendor.slug}`}>{a.viewProfile}</Link>
      </> : <EmptyState art="shelf">{a.pendingMsg}</EmptyState>}
    </div>
  );
}
