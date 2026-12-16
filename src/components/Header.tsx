import Link from "next/link";
import { Suspense } from "react";
import { db } from "@/lib/db";
import { L } from "@/lib/i18n-core";
import { isApprovedCorporate } from "@/lib/auth";
import { LangSwitch } from "./LangSwitch";
import { signOutAction } from "@/app/actions/auth";
import type { Ctx } from "@/lib/ctx";

export async function Header({ ctx }: { ctx: Ctx }) {
  const { locale, t, user, market } = ctx;
  const sports = await db.sport.findMany({ orderBy: { order: "asc" } });
  const corp = isApprovedCorporate(user);
  const nav: [string, string][] = [
    [`/${locale}/athletes`, t.athletes], [`/${locale}/services`, t.services], [`/${locale}/athletes?kind=CLUB`, t.clubs],
    ...(corp ? ([[`/${locale}/b2b`, t.b2b]] as [string, string][]) : []),
    [`/${locale}/page/how-it-works`, t.how], [`/${locale}/page/about`, t.about],
  ];
  const msg = `${t.promo}  •  ${t.promo2}`;
  return (
    <header className="sticky top-0 z-40 bg-white border-b border-slate-200">
      <div className="marquee bg-[var(--brand)] text-white text-xs font-semibold py-1.5" aria-label={t.promo}>
        <div className="marquee-track" aria-hidden="true">{[0, 1, 2, 3].map((i) => <span key={i}>{msg}  •</span>)}</div>
      </div>
      <div className="max-w-7xl mx-auto px-4 py-3 flex items-center gap-4">
        <Link href={`/${locale}`} className="shrink-0" aria-label="Athlency">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/logo-white.png" alt="Athlency" width={163} height={44} className="h-9 w-auto" />
        </Link>
        <nav className="hidden lg:flex items-center gap-1 ms-4 text-sm font-bold" aria-label="Main">
          {nav.map(([h, l]) => <Link key={h} href={h} className="px-3 py-1.5 rounded-full hover:bg-white/10 transition-colors">{l}</Link>)}
        </nav>
        <form action={`/${locale}/athletes`} className="flex-1 min-w-0 max-w-md ms-auto flex" role="search">
          <input name="q" placeholder={t.searchPh} aria-label={t.search} className="input rounded-e-none rounded-s-full ps-4 min-w-0" />
          <button className="btn btn-brand rounded-s-none rounded-e-full" aria-label={t.search}>⌕</button>
        </form>
        <div className="hidden md:flex items-center gap-3 text-xs">
          <span className="hud hidden xl:inline-flex items-center gap-1.5"><span className="dot-live" /> {market === "TR" ? t.marketTR : t.marketGLOBAL}</span>
          <Suspense fallback={null}><LangSwitch locale={locale} /></Suspense>
        </div>
        <div className="flex items-center gap-2 text-xs font-bold shrink-0">
          <Link href={`/${locale}/track`} className="hidden sm:inline hover:underline">{t.trackOrder}</Link>
          {user ? (
            <>
              <Link href={`/${locale}/account`} className="pill">{t.myAccount}</Link>
              {user.role === "ADMIN" && <Link href="/admin" className="underline">Admin</Link>}
              <form action={signOutAction}><input type="hidden" name="locale" value={locale} /><button className="hover:underline">{t.signOut}</button></form>
            </>
          ) : <Link href={`/${locale}/login`} className="pill pill-solid">{t.signIn}</Link>}
        </div>
      </div>
      <div className="border-t border-slate-200">
        <div className="max-w-7xl mx-auto px-4 flex gap-2 overflow-x-auto scrollbar-none py-2 items-center">
          <div className="lg:hidden contents">{nav.map(([h, l]) => <Link key={h} href={h} className="pill shrink-0 bg-white/5">{l}</Link>)}<span className="w-px h-5 bg-white/20 shrink-0" /></div>
          <div className="md:hidden contents"><Suspense fallback={null}><LangSwitch locale={locale} /></Suspense><span className="w-px h-5 bg-white/20 shrink-0" /></div>
          {sports.map((s) => (
            <Link key={s.id} href={`/${locale}/athletes?sport=${s.slug}`} className="text-xs font-bold text-slate-500 hover:text-white whitespace-nowrap px-2 py-1">#{L(s.name, locale).toLowerCase()}</Link>
          ))}
        </div>
      </div>
    </header>
  );
}
