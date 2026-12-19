import { redirect } from "next/navigation";
import { getCtx } from "@/lib/ctx";
import { getAT } from "@/lib/account-i18n";
import { AccountNav } from "@/components/AccountNav";
import { getCT } from "@/lib/calendar-i18n";

/* Everything after sign-in lives here: one shell with a side menu, one page per section. */
export default async function AccountLayout({ children, params }: { children: React.ReactNode; params: Promise<{ locale: string }> }) {
  const { locale, user } = await getCtx((await params).locale);
  if (!user) redirect(`/${locale}/login?next=/${locale}/account`);
  const a = getAT(locale);
  const base = `/${locale}/account`;
  const vendorRole = user.role === "ATHLETE" || user.role === "CLUB";
  const items = [
    { href: base, label: a.nav.overview, icon: "◧" },
    ...(vendorRole ? [
      { href: `${base}/incoming`, label: a.navV.incoming, icon: "▤" },
      { href: `${base}/services`, label: a.navV.services, icon: "◈" },
      { href: `${base}/earnings`, label: a.navV.earnings, icon: "₺" },
      { href: `${base}/shop`, label: a.navV.shop, icon: "★" },
      { href: `${base}/calendar`, label: getCT(locale).nav, icon: "▦" },
    ] : [
      { href: `${base}/orders`, label: a.nav.orders, icon: "▤" },
      ...(user.role === "CORPORATE" ? [{ href: `${base}/requests`, label: a.navV.requests, icon: "✎" }] : []),
      { href: `${base}/favorites`, label: a.nav.favorites, icon: "♡" },
    ]),
    { href: `${base}/profile`, label: a.nav.profile, icon: "○" },
  ];
  return (
    <div className="max-w-6xl mx-auto px-4 py-8 grid grid-cols-[minmax(0,1fr)] lg:grid-cols-[220px_minmax(0,1fr)] gap-6 lg:gap-10 items-start">
      <aside className="min-w-0 lg:sticky lg:top-24">
        <p className="hidden lg:block px-3.5 pb-3 text-sm"><b className="block text-base truncate">{user.fullName}</b><span className="text-[var(--muted)] truncate block">{user.email}</span></p>
        <AccountNav items={items} />
      </aside>
      <div className="min-w-0">{children}</div>
    </div>
  );
}
