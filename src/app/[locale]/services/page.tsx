import Link from "next/link";
import { getCtx } from "@/lib/ctx";
import { CATEGORIES, CATEGORY_ICON } from "@/lib/categories";

export default async function Services({ params }: { params: Promise<{ locale: string }> }) {
  const { locale, t } = await getCtx((await params).locale);
  return (
    <div className="max-w-5xl mx-auto px-4 py-10">
      <h1 className="display text-3xl mb-6">{t.services}</h1>
      <div className="grid gap-4">
        {CATEGORIES.map((c) => (
          <Link key={c} href={`/${locale}/athletes?category=${c}`} className="card p-5 flex items-center gap-4 hover:border-black">
            <span className="text-4xl">{CATEGORY_ICON[c]}</span>
            <div><h2 className="display text-xl">{t.cat[c]}</h2><p className="text-slate-600 text-sm">{t.catDesc[c]}</p></div>
          </Link>
        ))}
      </div>
    </div>
  );
}
