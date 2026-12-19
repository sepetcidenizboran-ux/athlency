import Link from "next/link";
import { getCtx } from "@/lib/ctx";
import { isApprovedCorporate } from "@/lib/auth";
import { CatalogView } from "@/components/CatalogView";
import { PageCover } from "@/components/PageCover";

export default async function Corporate({ params, searchParams }: { params: Promise<{ locale: string }>; searchParams: Promise<Record<string, string | undefined>> }) {
  const { locale, t, user } = await getCtx((await params).locale);
  if (!isApprovedCorporate(user)) {
    return (
      <>
      <PageCover img="corporate.jpg" title={t.b2bListingT} sub={t.b2bListingP} />
      <div className="max-w-xl mx-auto px-4 py-14 text-center">
        <p className="text-slate-600">{user?.role === "CORPORATE" ? t.b2bPending : t.b2bDenied}</p>
        {!user && <div className="mt-6 flex justify-center gap-3">
          <Link className="btn" href={`/${locale}/login?next=/${locale}/corporate`}>{t.signIn}</Link>
          <Link className="btn btn-ghost" href={`/${locale}/register/corporate`}>{t.registerCorp}</Link></div>}
      </div>
      </>
    );
  }
  return (
    <>
      <PageCover img="corporate.jpg" title={t.b2bListingT} sub={t.b2bListingP} />
      <CatalogView locale={locale} sp={await searchParams} b2bOnly base={`/${locale}/corporate`} />
    </>
  );
}
