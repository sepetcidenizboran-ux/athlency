import Link from "next/link";
import { getCtx } from "@/lib/ctx";
import { isApprovedCorporate } from "@/lib/auth";
import { CatalogView } from "@/components/CatalogView";

export default async function B2B({ params, searchParams }: { params: Promise<{ locale: string }>; searchParams: Promise<Record<string, string | undefined>> }) {
  const { locale, t, user } = await getCtx((await params).locale);
  if (!isApprovedCorporate(user)) {
    return (
      <div className="max-w-xl mx-auto px-4 py-20 text-center">
        <h1 className="display text-3xl">{t.b2bListingT}</h1>
        <p className="mt-3 text-slate-600">{user?.role === "CORPORATE" ? t.b2bPending : t.b2bDenied}</p>
        {!user && <div className="mt-6 flex justify-center gap-3">
          <Link className="btn" href={`/${locale}/login?next=/${locale}/b2b`}>{t.signIn}</Link>
          <Link className="btn btn-ghost" href={`/${locale}/register/corporate`}>{t.registerCorp}</Link></div>}
      </div>
    );
  }
  return (
    <>
      <div className="bg-blue-700 text-white"><div className="max-w-7xl mx-auto px-4 py-8">
        <h1 className="display text-4xl">{t.b2bListingT}</h1><p className="text-white/80 mt-1">{t.b2bListingP}</p></div></div>
      <CatalogView locale={locale} sp={await searchParams} b2bOnly base={`/${locale}/b2b`} />
    </>
  );
}
