import Link from "next/link";
import { db } from "@/lib/db";
import { getCtx } from "@/lib/ctx";
import { L } from "@/lib/i18n-core";
import { getAT } from "@/lib/account-i18n";
import { Portrait } from "@/components/Portrait";
import { EmptyState } from "@/components/EmptyState";
import { toggleFavoriteAction } from "@/app/actions/account";

export default async function Favorites({ params }: { params: Promise<{ locale: string }> }) {
  const { locale, user } = await getCtx((await params).locale);
  const a = getAT(locale);
  const favs = await db.favorite.findMany({ where: { userId: user!.id, vendor: { active: true } }, orderBy: { createdAt: "desc" }, include: { vendor: true } });
  return (
    <div className="grid gap-5">
      <h1 className="display text-3xl">{a.favT}</h1>
      {favs.length ? (
        <ul className="grid grid-cols-2 md:grid-cols-3 gap-4">
          {favs.map(({ vendor: v }) => (
            <li key={v.id} className="card overflow-hidden flex flex-col">
              <Link href={`/${locale}/athlete/${v.slug}`} className="block">
                <div className="aspect-[4/5] relative"><Portrait name={v.name} image={(JSON.parse(v.images) as string[])[0]} className="w-full h-full" /></div>
                <div className="p-3"><b className="block truncate">{v.name}</b><span className="text-sm text-[var(--muted)] line-clamp-2">{L(v.shortDesc, locale)}</span></div>
              </Link>
              <form action={toggleFavoriteAction} className="mt-auto p-3 pt-0">
                <input type="hidden" name="vendorId" value={v.id} />
                <button className="btn btn-ghost w-full text-sm">♥ {a.delFav}</button>
              </form>
            </li>
          ))}
        </ul>
      ) : <EmptyState art="shelf">{a.favEmpty}</EmptyState>}
    </div>
  );
}
