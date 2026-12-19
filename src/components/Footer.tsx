import Link from "next/link";
import type { Ctx } from "@/lib/ctx";
import { NewsletterForm } from "./Widgets";

/*
  Athlency's social media accounts. The accounts don't exist yet: paste each profile URL into `href`
  when it is opened. Until then the icon still shows and clicks, but stays on the page ("#").
*/
const SOCIAL: { name: string; href: string; icon: React.ReactNode | null }[] = [
  { name: "Instagram", href: "", icon: <><rect x="3" y="3" width="18" height="18" rx="5" /><circle cx="12" cy="12" r="4" /><circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none" /></> },
  { name: "X (Twitter)", href: "", icon: null },
  { name: "LinkedIn", href: "", icon: <><rect x="3" y="3" width="18" height="18" rx="3" /><path d="M8 10.5V16 M8 7.5v.01 M12 16v-5.5 M12 13c0-1.7 1-2.6 2.3-2.6 1.4 0 1.7 1 1.7 2.4V16" /></> },
  { name: "TikTok", href: "", icon: <path d="M14 3v11.5a3.5 3.5 0 1 1-3.5-3.5 M14 3c.4 2.6 2.1 4.2 5 4.5" /> },
  { name: "YouTube", href: "", icon: <><rect x="2.5" y="5.5" width="19" height="13" rx="4" /><path d="m10 9.2 5 2.8-5 2.8z" fill="currentColor" /></> },
];
// X's logo is a filled mark, drawn separately
const XLogo = () => <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M17.8 3h3.1l-6.8 7.7 8 10.3h-6.3l-4.9-6.4L5.3 21H2.2l7.2-8.3L1.8 3h6.4l4.4 5.9L17.8 3Zm-1.1 16.2h1.7L7.4 4.7H5.6l11.1 14.5Z" /></svg>;

const SOCIAL_LABEL = { tr: "Athlency {name} hesabı", en: "Athlency on {name}", ar: "أثلنسي على {name}" } as const;
const FOLLOW = { tr: "Bizi takip et", en: "Follow us", ar: "تابعنا" } as const;

export function Footer({ ctx }: { ctx: Ctx }) {
  const { locale, t } = ctx;
  const links: [string, string][] = [
    [`/${locale}/athletes`, t.athletes], [`/${locale}/page/how-it-works`, t.how], [`/${locale}/page/about`, t.about], [`/${locale}/track`, t.trackOrder],
    [`/${locale}/account`, t.myAccount], [`/${locale}/register/corporate`, t.registerCorp], [`/${locale}/page/privacy`, t.privacy], [`/${locale}/page/terms`, t.terms], [`/${locale}/page/kvkk`, t.kvkk],
  ];
  return (
    <footer className="site-footer bg-white text-[var(--text)] mt-20 border-t border-[var(--line)]">
      <div className="max-w-7xl mx-auto px-4 py-12 grid gap-10 md:grid-cols-[1.2fr_1fr_1.2fr]">
        <div>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/logo.png" alt="Athlency" width={163} height={44} className="h-9 w-auto" />
          <p className="text-sm text-[var(--muted)] mt-3 max-w-xs">{t.footerAbout}</p>
          <p className="hud mt-4">{t.availableWW}</p>
          <p className="mt-6 text-sm font-extrabold">{FOLLOW[locale]}</p>
          <ul className="mt-2 flex flex-wrap gap-2" aria-label={FOLLOW[locale]}>
            {SOCIAL.map((s) => (
              <li key={s.name}>
                <a href={s.href || "#"} {...(s.href ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                  aria-label={SOCIAL_LABEL[locale].replace("{name}", s.name)} title={s.name}
                  className="grid place-items-center w-11 h-11 rounded-full border border-[var(--line)] text-[var(--text)] transition-colors duration-150 hover:bg-[var(--brand)] hover:border-[var(--brand)] hover:text-white focus-visible:bg-[var(--brand)] focus-visible:text-white">
                  {s.icon === null ? <XLogo /> : (
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{s.icon}</svg>
                  )}
                </a>
              </li>
            ))}
          </ul>
        </div>
        <nav className="flex flex-wrap gap-2 content-start" aria-label="Footer">
          {links.map(([h, l]) => <Link key={h} href={h} className="pill">{l}</Link>)}
        </nav>
        <div>
          <p className="font-extrabold mb-1">{t.newsletterT}</p><p className="text-sm text-[var(--muted)] mb-3">{t.newsletterP}</p>
          <NewsletterForm locale={locale} ph={t.emailPh} cta={t.subscribe} thanks={t.subscribed} />
        </div>
      </div>
      <div className="border-t border-[var(--line)]">
        <div className="max-w-7xl mx-auto px-4 py-5 flex flex-wrap items-center justify-between gap-3 text-xs text-[var(--muted)]">
          <p>© {new Date().getFullYear()} Athlency. {t.rights}</p>
          <p className="mono font-bold text-[var(--text)]">{t.stayTag}</p>
          <p className="flex flex-wrap items-center gap-2">{t.securePay}: <span className="pill !py-0.5">PayTR</span><span className="pill !py-0.5">Stripe</span><span className="pill !py-0.5">Visa</span><span className="pill !py-0.5">Mastercard</span></p>
        </div>
      </div>
    </footer>
  );
}
