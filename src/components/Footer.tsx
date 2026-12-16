import Link from "next/link";
import type { Ctx } from "@/lib/ctx";
import { NewsletterForm } from "./Widgets";

export function Footer({ ctx }: { ctx: Ctx }) {
  const { locale, t } = ctx;
  const links: [string, string][] = [
    [`/${locale}/athletes`, t.athletes], [`/${locale}/page/how-it-works`, t.how], [`/${locale}/page/about`, t.about], [`/${locale}/track`, t.trackOrder],
    [`/${locale}/account`, t.myAccount], [`/${locale}/register/corporate`, t.registerCorp], [`/${locale}/page/privacy`, t.privacy], [`/${locale}/page/terms`, t.terms], [`/${locale}/page/kvkk`, t.kvkk],
  ];
  return (
    <footer className="bg-black text-white mt-20 border-t border-white/10">
      <div className="max-w-7xl mx-auto px-4 py-12 grid gap-10 md:grid-cols-[1.2fr_1fr_1.2fr]">
        <div>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/logo-white.png" alt="Athlency" width={163} height={44} className="h-9 w-auto" />
          <p className="text-sm text-white/60 mt-3 max-w-xs">{t.footerAbout}</p>
          <p className="hud mt-4 flex items-center gap-2"><span className="dot-live" /> {t.availableWW}</p>
        </div>
        <nav className="flex flex-wrap gap-2 content-start" aria-label="Footer">
          {links.map(([h, l]) => <Link key={h} href={h} className="pill">#{l.replace(/\s+/g, "").toLowerCase()}</Link>)}
        </nav>
        <div>
          <p className="font-extrabold mb-1">{t.newsletterT}</p><p className="text-sm text-white/60 mb-3">{t.newsletterP}</p>
          <NewsletterForm locale={locale} ph={t.emailPh} cta={t.subscribe} thanks={t.subscribed} />
        </div>
      </div>
      <div className="border-t border-white/10">
        <div className="max-w-7xl mx-auto px-4 py-5 flex flex-wrap items-center justify-between gap-3 text-xs text-white/50">
          <p>© {new Date().getFullYear()} Athlency. {t.rights}</p>
          <p className="mono font-bold text-white/70">{t.stayTag}</p>
          <p className="flex items-center gap-2">{t.securePay}: <span className="pill !py-0.5">PayTR</span><span className="pill !py-0.5">Stripe</span><span className="pill !py-0.5">Visa</span><span className="pill !py-0.5">Mastercard</span></p>
        </div>
      </div>
    </footer>
  );
}
