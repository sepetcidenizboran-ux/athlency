/*
  ATHLENCY homepage v4 (trial copy), laid out after the user's reference mock-up:
  light page · dark hero (text left, real athlete cards right) · five service-type cards overlapping the hero ·
  "digital athlete marketplace" grid with sport filters + corporate card · featured athletes · campaigns · how it works.
  No cart: the spec sells one athlete + one service per order, so every card goes straight to checkout.
*/
import Link from "next/link";
import { db } from "@/lib/db";
import { getCtx } from "@/lib/ctx";
import { L } from "@/lib/i18n-core";
import { loadVendors } from "@/lib/catalog";
import { CATEGORIES, type Category } from "@/lib/categories";
import { isApprovedCorporate } from "@/lib/auth";
import { canSee, effectiveAudience, inMarket, priceFor } from "@/lib/visibility";
import { formatMoney } from "@/lib/market";
import { Portrait } from "@/components/Portrait";
import { coverFor } from "@/lib/covers";
import { AthleteCard } from "@/components/AthleteCard";
import { Rail } from "@/components/home/Rail";
import { MarketGrid, type Product } from "@/components/home/MarketGrid";

const H = {
  tr: {
    kicker: "Sporun dijital pazaryeri", how: "Nasıl çalışır",
    marketH: "Dijital sporcu pazaryeri", all: "Tümü", seeAll: "Tüm hizmetleri gör", buy: "Satın al", ask: "Teklif iste", empty: "Bu branşta henüz hizmet yok.", video: "Video",
    corpH: "Kulüpler ve markalar için kurumsal çözümler", corpP: "Sporcu iş birlikleri, dijital kampanyalar ve özel projeler tek yerden.",
    corpList: ["Marka elçiliği ve kampanyalar", "Etkinlik ve konuşma katılımı", "Onaylı hesaplara özel fiyatlar"], corpCta: "İş birliği talebi", corpCtaCorp: "Kurumsal hizmetler",
    featH: "Öne çıkan sporcular", seeAthletes: "Tüm sporcular", prev: "Önceki", next: "Sonraki",
    campH: "Kampanyalar", howH: "Nasıl çalışır",
    trust: ["Resmi sporcular ve kulüpler", "PayTR ve Stripe ile güvenli ödeme", "Kapora öde, kalanını EFT ile", "Sipariş numarasıyla takip"],
    from: "başlayan",
  },
  en: {
    kicker: "The digital marketplace of sport", how: "How it works",
    marketH: "Digital athlete marketplace", all: "All", seeAll: "See all services", buy: "Buy", ask: "Ask for a quote", empty: "No services in this sport yet.", video: "Video",
    corpH: "Corporate solutions for clubs and brands", corpP: "Athlete partnerships, digital campaigns and special projects in one place.",
    corpList: ["Ambassadorships and campaigns", "Event and keynote appearances", "Prices for approved accounts"], corpCta: "Request a partnership", corpCtaCorp: "Corporate services",
    featH: "Featured athletes", seeAthletes: "All athletes", prev: "Previous", next: "Next",
    campH: "Campaigns", howH: "How it works",
    trust: ["Official athletes and clubs", "Secure payment with PayTR and Stripe", "Pay a deposit, the rest by transfer", "Track with your order number"],
    from: "from",
  },
  ar: {
    kicker: "السوق الرقمي للرياضة", how: "كيف يعمل",
    marketH: "سوق الرياضيين الرقمي", all: "الكل", seeAll: "عرض كل الخدمات", buy: "اشترِ", ask: "اطلب عرضًا", empty: "لا توجد خدمات في هذه الرياضة بعد.", video: "فيديو",
    corpH: "حلول للأندية والعلامات التجارية", corpP: "شراكات الرياضيين والحملات الرقمية والمشاريع الخاصة في مكان واحد.",
    corpList: ["سفراء العلامات والحملات", "حضور الفعاليات والمحاضرات", "أسعار للحسابات المعتمدة"], corpCta: "اطلب شراكة", corpCtaCorp: "خدمات الشركات",
    featH: "رياضيون مميزون", seeAthletes: "كل الرياضيين", prev: "السابق", next: "التالي",
    campH: "العروض", howH: "كيف يعمل",
    trust: ["رياضيون وأندية رسميون", "دفع آمن عبر PayTR وStripe", "ادفع عربونًا والباقي بالتحويل", "تتبّع برقم الطلب"],
    from: "ابتداءً من",
  },
} as const;

/* line icons for the five service types (24px grid, 1.8 stroke) */
const CAT_ICON: Record<Category, React.ReactNode> = {
  PRODUCTS: <><path d="M8 3 4 5.5V10l2 1v10h12V11l2-1V5.5L16 3c-.6 1.6-2.2 2.6-4 2.6S8.6 4.6 8 3Z" /><path d="M9.5 15.5c1 .8 2.2.8 3.2 0s2.2-.8 3 .2" /></>,
  DIGITAL: <><rect x="3" y="5" width="18" height="14" rx="3" /><path d="m10.5 9.5 4 2.5-4 2.5z" /></>,
  APPEARANCES: <><rect x="9" y="3" width="6" height="11" rx="3" /><path d="M5.5 11a6.5 6.5 0 0 0 13 0M12 17.5V21M8.5 21h7" /></>,
  CLUB: <><path d="M12 3 4.5 6v5.5c0 4.4 3.1 8 7.5 9.5 4.4-1.5 7.5-5.1 7.5-9.5V6z" /><path d="m9 12 2 2 4-4" /></>,
  PROJECTS: <><path d="m3 12 4-4 3 1 3-2 4 1 4 4" /><path d="m7 13 3 3c.6.6 1.4.6 2 0l1-1M11 11l3 3c.6.6 1.4.6 2 0l2-2M3 12l3 3M21 12l-3 3" /></>,
};
const TRUST_ICONS = [
  <path key="a" d="M12 3 4 6v6c0 4.5 3.4 8.3 8 9 4.6-.7 8-4.5 8-9V6l-8-3Z M9 12l2 2 4-4" />,
  <path key="b" d="M3 7h18v10H3z M3 11h18 M7 15h3" />,
  <path key="c" d="M12 3v18 M16 7.5c0-1.9-1.8-3-4-3s-4 1.1-4 3 1.8 2.6 4 3 4 1.1 4 3-1.8 3-4 3-4-1.1-4-3" />,
  <path key="d" d="M4 7h16v13H4z M8 7V5a4 4 0 0 1 8 0v2 M9 13l2 2 4-4" />,
];
function Icon({ children, size = 24 }: { children: React.ReactNode; size?: number }) {
  return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{children}</svg>;
}
const Arrow = () => <span className="rtl:-scale-x-100 inline-block" aria-hidden="true">→</span>;

export default async function Home({ params }: { params: Promise<{ locale: string }> }) {
  const { locale, t, user, market, currency } = await getCtx((await params).locale);
  const h = H[locale];
  const p = (s: string) => `/${locale}${s}`;
  const [banners, sports, all, variants] = await Promise.all([
    db.banner.findMany({ where: { active: true }, orderBy: { order: "asc" } }),
    db.sport.findMany({ orderBy: { order: "asc" } }),
    loadVendors({ user, market, locale }),
    db.serviceVariant.findMany({
      where: { active: true, vendor: { active: true } },
      include: { vendor: { include: { sports: { include: { sport: true } } } } },
      orderBy: [{ salesCount: "desc" }, { createdAt: "desc" }],
    }),
  ]);
  const corp = isApprovedCorporate(user);
  const [lead, ...campaigns] = banners;

  // Buyable services this visitor can see in this market, best sellers first.
  const products: Product[] = variants
    .filter((x) => inMarket(x.market, market) && canSee(effectiveAudience(x.vendor.audience, x.audience), user))
    .filter((x) => x.pricingModel === "SPECIAL" || priceFor(x, market) != null)
    .map((x) => {
      const price = priceFor(x, market);
      const special = x.pricingModel === "SPECIAL";
      return {
        id: x.id, name: L(x.name, locale), vendor: x.vendor.name, category: x.category, model: x.pricingModel,
        href: p(`/athlete/${x.vendor.slug}/${x.slug}`),
        buyHref: special ? p(`/request/${x.vendor.slug}/${x.slug}`) : p(`/checkout/${x.vendor.slug}/${x.slug}`),
        image: x.image ?? coverFor(x.category, L(x.name, locale)) ?? (JSON.parse(x.vendor.images) as string[])[0] ?? "#4310bd|#0f1117",
        sports: x.vendor.sports.map((s) => s.sport.slug),
        price: special || price == null ? null : formatMoney(price, currency, locale),
        tag: special ? t.special : x.pricingModel === "DEPOSIT" ? `${t.deposit}${x.depositPct ? ` %${x.depositPct}` : ""}` : null,
      };
    });
  const sportsWithProducts = sports.filter((s) => products.some((x) => x.sports.includes(s.slug))).map((s) => ({ slug: s.slug, name: L(s.name, locale) }));
  const catCount = Object.fromEntries(CATEGORIES.map((c) => [c, products.filter((x) => x.category === c).length]));
  const featured = [...all].sort((a, b) => b.sales + b.rank - (a.sales + a.rank));
  // swap this file for the final hero photograph (~2000px wide, subject on the right)
  const heroImg = "/img/hero/hero-1400.jpg";
  const heroSrcSet = "/img/hero/hero-900.jpg 900w, /img/hero/hero-1400.jpg 1400w, /img/hero/hero-1900.jpg 1900w";
  const heroMobSrcSet = "/img/hero/hero-m-700.jpg 700w, /img/hero/hero-m-1000.jpg 1000w";

  const title = lead ? L(lead.title, locale) : h.marketH;
  const lastSpace = title.lastIndexOf(" ");
  const [titleHead, titleTail] = lastSpace > 0 ? [title.slice(0, lastSpace), title.slice(lastSpace + 1)] : ["", title];

  return (
    <div className="home-v4">
      {/* 1 · Hero (banner #1 from the admin panel) */}
      <section className="hero-v4 relative overflow-hidden text-white" aria-labelledby="hero-h">
        <svg className="absolute inset-0 w-full h-full opacity-[0.07] pointer-events-none" viewBox="0 0 1440 520" preserveAspectRatio="xMidYMid slice" aria-hidden="true" fill="none" stroke="#fff" strokeWidth="2">
          <rect x="40" y="40" width="1360" height="440" /><path d="M720 40v440" /><circle cx="720" cy="260" r="92" /><rect x="40" y="150" width="170" height="220" /><rect x="1230" y="150" width="170" height="220" />
        </svg>
        <div className="hero-art" aria-hidden="true">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <picture>
            <source media="(max-width: 767px)" srcSet={heroMobSrcSet} sizes="100vw" />
            <img src={heroImg} srcSet={heroSrcSet} sizes="100vw" alt="" fetchPriority="high" decoding="async" />
          </picture>
          <video className="hero-video" src="/img/hero/hero-loop.mp4" poster="/img/hero/hero-loop-poster.jpg" autoPlay muted loop playsInline preload="auto" />
        </div>
        <div className="relative max-w-7xl mx-auto px-4 pt-12 pb-20 md:pt-16 md:pb-28 lg:pb-32 lg:min-h-[32rem] flex items-center">
          <div className="max-w-xl">
            <p className="text-xs md:text-sm font-semibold uppercase tracking-[0.18em] text-white/70 rtl:tracking-normal">{h.kicker}</p>
            <h1 id="hero-h" className="mt-3 text-[clamp(2.25rem,5.2vw,4rem)] font-extrabold leading-[1.04] tracking-tight max-w-[16ch] text-balance">
              {titleHead && <>{titleHead} </>}<span className="text-[#b9a6ff]">{titleTail}</span>
            </h1>
            <p className="mt-5 text-base md:text-lg text-white/80 max-w-[46ch]">{lead ? L(lead.subtitle, locale) : ""}</p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href={lead ? p(lead.href) : p("/athletes")} className="hero-btn hero-btn--primary">{lead ? L(lead.cta, locale) : h.seeAll}<Arrow /></Link>
              <Link href={p("/page/how-it-works")} className="hero-btn hero-btn--ghost">{h.how}</Link>
            </div>
          </div>
        </div>
      </section>

      {/* 2 · Service types, overlapping the hero's foot */}
      <section className="relative z-10 max-w-7xl mx-auto px-4 -mt-12 md:-mt-14" aria-label={t.browseCats}>
        <ul className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-3">
          {CATEGORIES.map((c, i) => (
            <li key={c} className={i === 4 ? "sm:col-span-2 md:col-span-1" : undefined}>
              <Link href={p(`/athletes?category=${c}`)} className="cat-card">
                <span className="cat-card__icon"><Icon>{CAT_ICON[c]}</Icon></span>
                <span className="min-w-0">
                  <span className="block font-semibold leading-tight">{t.cat[c]}</span>
                  <span className="block text-xs text-[var(--muted)] mt-1 line-clamp-1">{t.catDesc[c]}</span>
                </span>
                <span className="sr-only">, {catCount[c]} {t.nServices}</span>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      {/* 3 · Marketplace grid + corporate card */}
      <section className="max-w-7xl mx-auto px-4 mt-12 md:mt-16 grid gap-6 lg:grid-cols-[minmax(0,1fr)_300px] items-start" aria-labelledby="market-h">
        <MarketGrid products={products} sports={sportsWithProducts} title={h.marketH} seeAllHref={p("/services")}
          labels={{ all: h.all, seeAll: h.seeAll, buy: h.buy, ask: h.ask, onRequest: t.onRequest, empty: h.empty, video: h.video }} />
        <aside className="corp-card lg:mt-[3.75rem]" aria-labelledby="corp-h">
          <h2 id="corp-h" className="text-xl font-bold leading-snug">{h.corpH}</h2>
          <p className="text-sm text-[var(--muted)] mt-2">{h.corpP}</p>
          <ul className="mt-5 space-y-2.5 text-sm font-medium">
            {h.corpList.map((x) => (
              <li key={x} className="flex items-start gap-2.5"><span className="text-[var(--brand)] mt-px"><Icon size={18}><path d="m5 12.5 4.5 4.5L19 7.5" /></Icon></span>{x}</li>
            ))}
          </ul>
          <Link href={corp ? p("/b2b") : p("/register/corporate")} className="mt-6 inline-flex items-center gap-2 min-h-11 px-4 rounded-lg border-2 border-[var(--brand)] text-[var(--brand)] font-semibold text-sm transition-colors pointer-fine:hover:bg-[var(--brand)] pointer-fine:hover:text-white">
            {corp ? h.corpCtaCorp : h.corpCta}<Arrow />
          </Link>
        </aside>
      </section>

      {/* 4 · Featured athletes */}
      <section className="max-w-7xl mx-auto px-4 mt-14 md:mt-20" aria-labelledby="feat-h">
        <div className="flex items-end justify-between gap-4 mb-5">
          <h2 id="feat-h" className="h-sec">{h.featH}</h2>
          <Link href={p("/athletes")} className="inline-flex items-center gap-1.5 text-sm font-semibold text-[var(--brand)] min-h-10">{h.seeAthletes}<Arrow /></Link>
        </div>
        <Rail label={h.featH} prev={h.prev} next={h.next}>
          {featured.slice(0, 10).map((a) => (
            <li key={a.id} className="w-[46%] sm:w-[31%] md:w-[23%] lg:w-[calc((100%-4rem)/5)]"><AthleteCard a={a} locale={locale} t={t} currency={currency} /></li>
          ))}
        </Rail>
      </section>

      {/* 5 · Campaigns (admin banners after the first) */}
      {campaigns.length > 0 && (
        <section className="max-w-7xl mx-auto px-4 mt-14 md:mt-20" aria-labelledby="camp-h">
          <h2 id="camp-h" className="h-sec mb-5">{h.campH}</h2>
          <ul className="grid gap-3 md:gap-4 md:grid-cols-2">
            {campaigns.map((b) => (
              <li key={b.id}>
                <Link href={p(b.href)} className="group relative flex min-h-56 rounded-xl overflow-hidden text-white">
                  <div className="absolute inset-0"><Portrait name={L(b.title, locale)} image={b.image} plain className="w-full h-full transition-transform duration-500 ease-out pointer-fine:group-hover:scale-[1.02]" /></div>
                  <div className="absolute inset-0 bg-gradient-to-t from-black/70 to-black/10" />
                  <div className="relative mt-auto p-6">
                    <h3 className="text-2xl font-bold leading-tight max-w-md">{L(b.title, locale)}</h3>
                    <p className="text-white/80 mt-1.5 max-w-md text-sm">{L(b.subtitle, locale)}</p>
                    <span className="mt-4 inline-flex items-center gap-1.5 font-semibold text-sm">{L(b.cta, locale)}<Arrow /></span>
                  </div>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}

      {/* 6 · How it works + assurance */}
      <section className="max-w-7xl mx-auto px-4 mt-14 md:mt-20" aria-labelledby="how-h">
        <h2 id="how-h" className="h-sec mb-5">{h.howH}</h2>
        <ol className="grid md:grid-cols-3 gap-3 md:gap-4">
          {[[t.step1T, t.step1], [t.step2T, t.step2], [t.step3T, t.step3]].map(([title, body], i) => (
            <li key={i} className="rounded-xl border border-[var(--line)] bg-[var(--surface)] overflow-hidden flex flex-col">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={`/img/steps/step${i + 1}.jpg`} alt="" width={360} height={270} loading="lazy" decoding="async" className="w-full h-auto aspect-[4/3] object-cover bg-white" />
              <div className="p-5 flex gap-4">
                <span className="grid place-items-center shrink-0 w-9 h-9 rounded-full bg-[var(--brand-soft)] text-[var(--brand)] font-bold">{i + 1}</span>
                <div><h3 className="font-semibold">{title}</h3><p className="text-[var(--muted)] text-sm mt-1">{body}</p></div>
              </div>
            </li>
          ))}
        </ol>
        <ul className="mt-4 grid grid-cols-2 lg:grid-cols-4 gap-px rounded-xl overflow-hidden border border-[var(--line)] bg-[var(--line)]" aria-label={t.securePay}>
          {h.trust.map((w, i) => (
            <li key={w} className="flex items-center gap-3 p-4 bg-[var(--surface)] text-sm font-medium">
              <span className="text-[var(--brand)] shrink-0"><Icon size={22}>{TRUST_ICONS[i]}</Icon></span>{w}
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
