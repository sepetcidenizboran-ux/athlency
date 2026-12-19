/*
  Clubs ("Kulüpler"): what clubs sell is experiences and partnerships, so the page leads with those.
  Night hero with the stadium photo · the club experiences as photo tiles · wide club sheets with their price lists ·
  a band for brands (corporate VIP, CSR, promo films) · an invitation for clubs to join.
*/
import Link from "next/link";
import { db } from "@/lib/db";
import { getCtx } from "@/lib/ctx";
import { L } from "@/lib/i18n-core";
import { display } from "@/lib/fonts";
import { loadVendors } from "@/lib/catalog";
import { loadServices } from "@/lib/services";
import { formatMoney } from "@/lib/market";
import { isApprovedCorporate } from "@/lib/auth";
import { ClubBrowser, type ClubItem, type ClubLabels } from "@/components/market/ClubBrowser";

const C = {
  tr: {
    meta: "Kulüpler", kicker: "Athlency kulüpleri", title: "Tribünden öteye,", hi: "kulübünle.",
    sub: "VIP maç günleri, akademi kampları, takım filmleri ve marka ortaklıkları. Resmi kulüplerin taraftara ve markalara açtığı kapılar, tek yerde.",
    stats: { clubs: "kulüp", sports: "branş", services: "hizmet" }, cta: "Kulüpleri gör", ctaExp: "Deneyimler",
    expH: "Kulüp deneyimleri", expP: "Bir maç gününü, bir kampı ya da bir filmi kulübün kendisinden al.", expClubs: "{n} kulüp", from: "Başlangıç",
    listH: "Kulüpler", listP: "Her kulübün sunduğu hizmetler ve fiyatları. Bir hizmete basınca doğrudan sipariş sayfası açılır.",
    ui: { all: "Tümü", search: "Ara", searchPh: "Kulüp ya da hizmet ara", results: "kulüp", clear: "Temizle", from: "Başlangıç", soon: "Yakında", services: "hizmet",
      view: "Kulübü incele", corp: "Kurumsal", more: "+{n} hizmet daha", empty: "Bu seçime uyan kulüp yok.", join: "Kulübünü ekle" },
    brand: { kicker: "Markalar için", title: "Kulüple aynı formayı giy.", p: "Kurumsal VIP misafirliğinden sosyal sorumluluk projelerine, takım filmlerinden ortak lansmanlara. Onaylı kurumsal hesaplar kulüplerin kurumsal hizmetlerini ve fiyatlarını görür.",
      list: ["Kurumsal VIP ve networking paketleri", "Sosyal sorumluluk projeleri", "Takım tanıtım filmleri", "Talebine göre hazırlanan özel teklifler"], cta: "Kurumsal hesap aç", ctaCorp: "Kurumsal hizmetler" },
    join: { kicker: "Kulüp yöneticisi misin?", title: "Taraftarına yeni bir kapı aç.", p: "Maç günü deneyimlerini, kamplarını ve iş birliklerini dünyanın her yerinden taraftara sun. Fiyatı sen belirle; ödeme, sipariş ve iletişimi biz yönetelim.", cta: "Kulüp başvurusu", how: "Nasıl çalışır" },
  },
  en: {
    meta: "Clubs", kicker: "Athlency clubs", title: "Beyond the stands,", hi: "with your club.",
    sub: "VIP matchdays, academy camps, team films and brand partnerships. The doors official clubs open to fans and brands, in one place.",
    stats: { clubs: "clubs", sports: "sports", services: "services" }, cta: "See the clubs", ctaExp: "Experiences",
    expH: "Club experiences", expP: "Get a matchday, a camp or a film straight from the club.", expClubs: "{n} clubs", from: "From",
    listH: "Clubs", listP: "Every club's services and prices. Tap a service to go straight to its order page.",
    ui: { all: "All", search: "Search", searchPh: "Search a club or service", results: "clubs", clear: "Clear", from: "From", soon: "Coming soon", services: "services",
      view: "View club", corp: "Corporate", more: "+{n} more services", empty: "No clubs match this selection.", join: "Add your club" },
    brand: { kicker: "For brands", title: "Wear the same shirt as the club.", p: "From corporate VIP hospitality to CSR projects, team films to joint launches. Approved corporate accounts see clubs' corporate services and prices.",
      list: ["Corporate VIP and networking packages", "CSR projects", "Team promo films", "Custom proposals built around your brief"], cta: "Open a corporate account", ctaCorp: "Corporate services" },
    join: { kicker: "Do you run a club?", title: "Open a new door to your fans.", p: "Offer matchday experiences, camps and partnerships to fans anywhere in the world. You set the price; we handle payment, orders and communication.", cta: "Apply as a club", how: "How it works" },
  },
  ar: {
    meta: "الأندية", kicker: "أندية أثلنسي", title: "أبعد من المدرجات،", hi: "مع ناديك.",
    sub: "أيام مباريات VIP، معسكرات الأكاديمية، أفلام الفريق وشراكات العلامات. الأبواب التي تفتحها الأندية الرسمية للجماهير والعلامات، في مكان واحد.",
    stats: { clubs: "نادٍ", sports: "رياضة", services: "خدمة" }, cta: "شاهد الأندية", ctaExp: "التجارب",
    expH: "تجارب الأندية", expP: "احصل على يوم مباراة أو معسكر أو فيلم من النادي نفسه.", expClubs: "{n} نادٍ", from: "ابتداءً من",
    listH: "الأندية", listP: "خدمات كل نادٍ وأسعارها. اضغط على خدمة لتنتقل مباشرة إلى صفحة الطلب.",
    ui: { all: "الكل", search: "بحث", searchPh: "ابحث عن نادٍ أو خدمة", results: "نادٍ", clear: "مسح", from: "ابتداءً من", soon: "قريبًا", services: "خدمة",
      view: "عرض النادي", corp: "للشركات", more: "+{n} خدمات أخرى", empty: "لا توجد أندية لهذا الاختيار.", join: "أضف ناديك" },
    brand: { kicker: "للعلامات التجارية", title: "ارتدِ قميص النادي نفسه.", p: "من ضيافة VIP للشركات إلى مشاريع المسؤولية الاجتماعية، ومن أفلام الفريق إلى الإطلاقات المشتركة. الحسابات المؤسسية المعتمدة ترى خدمات الأندية للشركات وأسعارها.",
      list: ["باقات VIP وتواصل للشركات", "مشاريع المسؤولية الاجتماعية", "أفلام ترويجية للفريق", "عروض مخصّصة حسب طلبك"], cta: "افتح حسابًا مؤسسيًا", ctaCorp: "خدمات الشركات" },
    join: { kicker: "هل تدير ناديًا؟", title: "افتح بابًا جديدًا لجماهيرك.", p: "قدّم تجارب يوم المباراة والمعسكرات والشراكات لجماهيرك في كل مكان. أنت تحدد السعر؛ ونحن نتولى الدفع والطلبات والتواصل.", cta: "قدّم كنادٍ", how: "كيف يعمل" },
  },
} as const;

// photo for each club experience (by service slug); the order is the order on the page
const EXP_IMG: Record<string, string> = {
  "vip-matchday": "/img/covers/vip.jpg", "academy-camp": "/img/covers/training.jpg", "team-promo-video": "/img/covers/video.jpg",
  "corp-vip": "/img/covers/partnership.jpg", "csr-project": "/img/covers/partnership.jpg", giveaway: "/img/covers/reels.jpg",
};
const Arrow = () => <span className="rtl:-scale-x-100 inline-block" aria-hidden="true">→</span>;
const Check = () => <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="m5 12.5 4.5 4.5L19 7.5" /></svg>;

type SP = Record<string, string | undefined>;

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  return { title: `${(C[locale as keyof typeof C] ?? C.en).meta} · Athlency` };
}

export default async function Clubs({ params, searchParams }: { params: Promise<{ locale: string }>; searchParams: Promise<SP> }) {
  const { locale, t, user, market, currency } = await getCtx((await params).locale);
  const sp = await searchParams;
  const c = C[locale];
  const p = (s: string) => `/${locale}${s}`;
  const corp = isApprovedCorporate(user);
  const [vendors, services, rows] = await Promise.all([
    loadVendors({ user, market, locale, kind: "CLUB", includeEmpty: true }),
    loadServices({ user, market, locale, currency }),
    db.vendor.findMany({ where: { kind: "CLUB" }, select: { slug: true, longDesc: true } }),
  ]);
  const clubServices = services.filter((s) => s.vendorKind === "CLUB");
  const longOf = new Map(rows.map((r) => [r.slug, L(r.longDesc, locale)]));
  const clubs: ClubItem[] = vendors.map((v) => ({
    id: v.id, slug: v.slug, href: p(`/athlete/${v.slug}`), name: v.name, image: v.images[0] ?? "", short: v.short, long: longOf.get(v.slug) ?? "",
    sports: v.sports.map((s) => ({ slug: s.slug, name: s.name })), count: v.count,
    minPrice: v.minPrice != null ? formatMoney(v.minPrice, currency, locale) : null,
    // the price list: club-only experiences first, cheapest first, quotes last
    services: clubServices.filter((s) => s.vendorSlug === v.slug)
      .sort((a, b) => Number(b.category === "CLUB") - Number(a.category === "CLUB") || (a.priceNum ?? Infinity) - (b.priceNum ?? Infinity))
      .map((s) => ({ id: s.id, name: s.name, href: s.href, price: s.price, b2b: s.b2b })),
  }));
  const sports = [...new Map(clubs.flatMap((x) => x.sports).map((s) => [s.slug, s])).values()];

  // experiences: one tile per club service type that clubs actually offer
  const experiences = Object.keys(EXP_IMG).flatMap((slug) => {
    const all = clubServices.filter((s) => s.slug === slug);
    if (!all.length) return [];
    const priced = all.filter((s) => s.priceNum != null).sort((a, b) => a.priceNum! - b.priceNum!);
    return [{ slug, name: all[0].name, img: EXP_IMG[slug], clubs: new Set(all.map((s) => s.vendorSlug)).size,
      from: priced[0]?.price ?? null, href: all.length === 1 ? all[0].href : p(`/services?q=${encodeURIComponent(all[0].name)}`) }];
  }).slice(0, 4);

  const labels: ClubLabels = { ...c.ui, onRequest: t.onRequest };

  return (
    <div className={`home-v4 mkt ${display.variable}`}>
      {/* hero: stadium photo on the right half, fading into the night */}
      <section className="mk-hero cl-hero zone text-white" aria-labelledby="cl-h">
        <div className="cl-hero__img" aria-hidden="true">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/img/pages/clubs.jpg" alt="" fetchPriority="high" decoding="async" />
        </div>
        <div className="relative max-w-7xl mx-auto px-4 pt-14 pb-16 md:pt-20 md:pb-24">
          <p className="text-xs md:text-sm font-semibold uppercase tracking-[0.18em] text-white/65 rtl:tracking-normal">{c.kicker}</p>
          <h1 id="cl-h" className="h-display text-white mt-3 max-w-[14ch]">{c.title} <span className="text-[#b9a6ff]">{c.hi}</span></h1>
          <p className="mt-5 text-white/80 md:text-lg max-w-[48ch]">{c.sub}</p>
          <div className="mt-8 flex flex-wrap items-center gap-6">
            <dl className="mk-stats">
              <div><dt>{c.stats.clubs}</dt><dd>{clubs.length}</dd></div>
              <div><dt>{c.stats.sports}</dt><dd>{sports.length}</dd></div>
              <div><dt>{c.stats.services}</dt><dd>{clubServices.length}</dd></div>
            </dl>
            <div className="flex flex-wrap gap-3">
              <a href="#cl-list" className="hero-btn hero-btn--primary">{c.cta}<Arrow /></a>
              <a href="#cl-exp" className="hero-btn hero-btn--ghost">{c.ctaExp}</a>
            </div>
          </div>
        </div>
      </section>

      {/* experiences */}
      {experiences.length > 0 && (
        <section id="cl-exp" className="max-w-7xl mx-auto px-4 pt-16 md:pt-24 scroll-mt-20" aria-labelledby="cl-exp-h">
          <div className="mb-8 max-w-2xl">
            <h2 id="cl-exp-h" className="h-display">{c.expH}</h2>
            <p className="mt-4 text-[var(--muted)] md:text-lg">{c.expP}</p>
          </div>
          <ul className="cl-exps">
            {experiences.map((x, i) => (
              <li key={x.slug} className={i === 0 ? "cl-exps__lead" : ""}>
                <Link href={x.href} className="mk-cat cl-exp group">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={x.img} alt="" loading="lazy" decoding="async" className="mk-cat__img" />
                  <span className="mk-cat__shade" />
                  <span className="relative mt-auto">
                    <span className="block font-extrabold text-xl md:text-2xl leading-tight">{x.name}</span>
                    <span className="mt-3 flex flex-wrap items-center gap-2">
                      {x.from && <span className="mk-cat__n !mt-0">{c.from} {x.from}</span>}
                      <span className="mk-cat__n !mt-0">{c.expClubs.replace("{n}", String(x.clubs))}</span>
                    </span>
                  </span>
                  <span className="cl-exp__go" aria-hidden="true"><Arrow /></span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}

      {/* the clubs, as sheets with their price lists */}
      <section id="cl-list" className="pt-16 md:pt-24 scroll-mt-20" aria-labelledby="cl-list-h">
        <div className="max-w-7xl mx-auto px-4 mb-8"><div className="max-w-2xl">
          <h2 id="cl-list-h" className="h-display">{c.listH}</h2>
          <p className="mt-4 text-[var(--muted)] md:text-lg">{c.listP}</p></div>
        </div>
        <ClubBrowser key={JSON.stringify(sp)} clubs={clubs} sports={sports} labels={labels} joinHref={p("/register/club")} initial={{ sport: sp.sport, q: sp.q }} />
      </section>

      {/* brands */}
      <section className="zone zone-violet mt-16 md:mt-24" aria-labelledby="cl-brand">
        <svg className="zone-pitch" viewBox="0 0 1440 520" preserveAspectRatio="xMidYMid slice" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2">
          <rect x="40" y="40" width="1360" height="440" /><path d="M720 40v440" /><circle cx="720" cy="260" r="92" /><rect x="40" y="150" width="170" height="220" /><rect x="1230" y="150" width="170" height="220" />
        </svg>
        <div className="relative max-w-7xl mx-auto px-4 py-16 md:py-24 grid gap-10 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)] lg:items-center">
          <div>
            <p className="text-sm font-semibold uppercase tracking-[0.14em] text-[#b9a6ff] rtl:tracking-normal">{c.brand.kicker}</p>
            <h2 id="cl-brand" className="h-display text-white mt-3">{c.brand.title}</h2>
            <p className="mt-5 text-white/80 md:text-lg max-w-[52ch]">{c.brand.p}</p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href={corp ? p("/corporate") : p("/register/corporate")} className="zone-btn">{corp ? c.brand.ctaCorp : c.brand.cta}<Arrow /></Link>
            </div>
          </div>
          <ul className="grid sm:grid-cols-2 gap-3">
            {c.brand.list.map((x) => (
              <li key={x} className="flex items-start gap-3 p-4 rounded-xl bg-white/[0.06] border border-white/15 font-medium">
                <span className="text-[#b9a6ff] shrink-0"><Check /></span>{x}
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* clubs joining */}
      <section className="zone zone-lilac" aria-labelledby="cl-join">
        <div className="max-w-7xl mx-auto px-4 py-16 md:py-20 grid gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)] lg:items-center">
          <div className="corp-photo order-last lg:order-first">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/img/register/club.jpg" alt="" width={720} height={540} loading="lazy" decoding="async" />
          </div>
          <div>
            <p className="text-sm font-semibold uppercase tracking-[0.14em] text-[var(--brand)] rtl:tracking-normal">{c.join.kicker}</p>
            <h2 id="cl-join" className="h-display mt-3">{c.join.title}</h2>
            <p className="mt-5 text-[#3d3654] md:text-lg max-w-[52ch]">{c.join.p}</p>
            <div className="mt-8 flex flex-wrap items-center gap-3">
              <Link href={p("/register/club")} className="ink-btn">{c.join.cta}<Arrow /></Link>
              <Link href={p("/page/how-it-works")} className="corp-link">{c.join.how}</Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
