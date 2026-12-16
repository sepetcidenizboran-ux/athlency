import Link from "next/link";
import { Suspense } from "react";
import { isApprovedCorporate } from "@/lib/auth";
import { CATEGORIES } from "@/lib/categories";
import { LangSwitch } from "./LangSwitch";
import { HeaderNav, MobileMenu, SearchToggle, type NavItem } from "./header/HeaderNav";
import { signOutAction } from "@/app/actions/auth";
import type { Ctx } from "@/lib/ctx";

const N = {
  tr: { home: "Ana Sayfa", market: "Pazar Yeri", allServices: "Tüm hizmetler", corporate: "Kurumsal", contact: "İletişim", signUp: "Üye Ol", menu: "Menü", close: "Kapat", special: "Özel talep gönder" },
  en: { home: "Home", market: "Marketplace", allServices: "All services", corporate: "Corporate", contact: "Contact", signUp: "Sign up", menu: "Menu", close: "Close", special: "Send a special request" },
  ar: { home: "الرئيسية", market: "السوق", allServices: "كل الخدمات", corporate: "الشركات", contact: "اتصل بنا", signUp: "اشترك", menu: "القائمة", close: "إغلاق", special: "أرسل طلبًا خاصًا" },
} as const;

export async function Header({ ctx }: { ctx: Ctx }) {
  const { locale, t, user, market } = ctx;
  const n = N[locale];
  const corp = isApprovedCorporate(user);
  const p = (s: string) => `/${locale}${s}`;
  const items: NavItem[] = [
    { href: p(""), label: n.home },
    { href: p("/services"), label: n.market, children: [...CATEGORIES.map((c) => ({ href: p(`/athletes?category=${c}`), label: t.cat[c] })), { href: p("/services"), label: n.allServices }] },
    { href: p("/athletes?kind=ATHLETE"), label: t.athletes },
    { href: p("/athletes?kind=CLUB"), label: t.clubs },
    { href: p("/b2b"), label: n.corporate, children: [
      corp ? { href: p("/b2b"), label: t.b2b } : { href: p("/register/corporate"), label: t.registerCorp },
      { href: p("/services"), label: n.special },
      { href: p("/page/how-it-works"), label: t.how },
    ] },
    { href: p("/page/contact"), label: n.contact },
  ];
  const account = user ? (
    <>
      <Link href={p("/account")} className="btn btn-ghost min-h-11">{t.myAccount}</Link>
      {user.role === "ADMIN" && <Link href="/admin" className="text-sm font-semibold underline underline-offset-4">Admin</Link>}
      <form action={signOutAction}><input type="hidden" name="locale" value={locale} /><button className="text-sm font-semibold hover:underline">{t.signOut}</button></form>
    </>
  ) : (
    <>
      <Link href={p("/login")} className="inline-flex items-center gap-2 min-h-11 px-2 text-sm font-semibold">
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true"><circle cx="12" cy="8" r="4" /><path d="M4 21c1.5-4 4.5-6 8-6s6.5 2 8 6" /></svg>
        {t.signIn}
      </Link>
      <Link href={p("/register")} className="btn btn-brand min-h-11 rounded-lg! normal-case! tracking-normal! text-sm!">{n.signUp}</Link>
    </>
  );
  return (
    <header className="site-header sticky top-0 z-40 bg-white border-b border-slate-200 pt-[env(safe-area-inset-top)]">
      <div className="relative max-w-7xl mx-auto px-4 h-16 flex items-center gap-4 xl:gap-8">
        <Link href={p("")} className="shrink-0" aria-label="Athlency">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/logo-white.png" alt="Athlency" width={163} height={44} className="logo-on-dark h-8 md:h-9 w-auto" />
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/logo.png" alt="" aria-hidden="true" width={163} height={44} className="logo-on-light h-8 md:h-9 w-auto hidden" />
        </Link>
        <HeaderNav items={items} home={p("")} />
        <div className="ms-auto flex items-center gap-1 md:gap-2">
          <SearchToggle action={p("/athletes")} placeholder={t.searchPh} label={t.search} close={n.close} />
          <div className="hidden md:block"><Suspense fallback={null}><LangSwitch locale={locale} /></Suspense></div>
          <span className="hidden xl:block w-px h-6 bg-[var(--line)] mx-1" aria-hidden="true" />
          <div className="hidden xl:flex items-center gap-2">{account}</div>
          <MobileMenu items={items} label={n.menu} close={n.close}>
            <div className="flex flex-wrap items-center gap-3">{account}</div>
            <Link href={p("/track")} className="text-sm font-semibold underline underline-offset-4 w-fit">{t.trackOrder}</Link>
            <div className="flex items-center justify-between gap-3 pt-2">
              <span className="hud">{market === "TR" ? t.marketTR : t.marketGLOBAL}</span>
              <Suspense fallback={null}><LangSwitch locale={locale} /></Suspense>
            </div>
          </MobileMenu>
        </div>
      </div>
    </header>
  );
}
