/*
  Marketplace ("Pazar Yeri"): every service on the site in one storefront. A night hero with live numbers,
  category picture tiles, a sticky filter bar and the same service cards as the homepage.
  Athletes and clubs get their own pages; here the service is the product.
*/
import Link from "next/link";
import { db } from "@/lib/db";
import { getCtx } from "@/lib/ctx";
import { L } from "@/lib/i18n-core";
import { display } from "@/lib/fonts";
import { loadServices } from "@/lib/services";
import { isApprovedCorporate } from "@/lib/auth";
import { MarketBrowser, type MarketLabels } from "@/components/market/MarketBrowser";
import { CATS, type Cat } from "@/lib/market-cats";

const CAT_IMG: Record<Cat, string> = {
  DIGITAL: "/img/covers/video.jpg", PRODUCTS: "/img/covers/signed-photo.jpg", APPEARANCES: "/img/covers/training.jpg",
  CLUB: "/img/covers/vip.jpg", PROJECTS: "/img/covers/partnership.jpg",
};

const M = {
  tr: {
    meta: "Pazar Yeri", kicker: "Athlency Pazar Yeri", title: "Sporcundan ne istersen,", hi: "hepsi burada.",
    sub: "Kişisel videodan dijital imzaya, etkinlik katılımından marka iş birliğine. Hepsi onaylı sporcu ve kulüp hesaplarından.",
    stats: { services: "hizmet", vendors: "sporcu ve kulüp", sports: "branş" },
    ui: {
      all: "Tümü", allCats: "Kategoriler", search: "Ara", searchPh: "Hizmet, sporcu ya da branş ara", sport: "Branş", allSports: "Tüm branşlar",
      price: "Fiyat", sort: "Sırala", sorts: { recommended: "Önerilen", popular: "En çok satan", price_asc: "Fiyat: düşükten yükseğe", price_desc: "Fiyat: yüksekten düşüğe", newest: "En yeni" },
      results: "hizmet", clear: "Temizle", clearAll: "Tüm filtreleri temizle", filters: "Filtreler", show: "{n} hizmeti göster", apply: "Uygula",
      min: "En az", max: "En çok", any: "Hepsi", buy: "Satın al", ask: "Teklif iste", days: "~{n} günde teslim", more: "Daha fazla göster ({n})",
      empty: "Bu seçime uyan hizmet yok.", emptyHint: "Bir filtreyi kaldırmayı ya da başka bir kelimeyle aramayı dene.", count: "{n} hizmet",
      close: "Kapat", corpOnly: "Kurumsal", prev: "Önceki", next: "Sonraki",
    },
    end: { title: "Aradığını bulamadın mı?", p: "Sporcudan özel bir şey istiyorsan ya da markan için büyük bir proje düşünüyorsan, bize yaz. Ekibimiz sporcuyla görüşüp sana dönsün.", cta: "Bize yaz", corp: "Kurumsal iş birliği" },
  },
  en: {
    meta: "Marketplace", kicker: "Athlency Marketplace", title: "Whatever you want from your athlete,", hi: "it's all here.",
    sub: "From personal videos to digital signatures, event appearances to brand partnerships. All from verified athlete and club accounts.",
    stats: { services: "services", vendors: "athletes and clubs", sports: "sports" },
    ui: {
      all: "All", allCats: "Categories", search: "Search", searchPh: "Search services, athletes or sports", sport: "Sport", allSports: "All sports",
      price: "Price", sort: "Sort", sorts: { recommended: "Recommended", popular: "Best selling", price_asc: "Price: low to high", price_desc: "Price: high to low", newest: "Newest" },
      results: "services", clear: "Clear", clearAll: "Clear all filters", filters: "Filters", show: "Show {n} services", apply: "Apply",
      min: "Min", max: "Max", any: "Any", buy: "Buy", ask: "Ask for a quote", days: "Delivered in ~{n} days", more: "Show more ({n})",
      empty: "No services match this selection.", emptyHint: "Try removing a filter or searching for another word.", count: "{n} services",
      close: "Close", corpOnly: "Corporate", prev: "Previous", next: "Next",
    },
    end: { title: "Didn't find it?", p: "If you want something special from an athlete, or you're planning a big project for your brand, write to us. Our team talks to the athlete and comes back to you.", cta: "Write to us", corp: "Corporate partnership" },
  },
  ar: {
    meta: "السوق", kicker: "سوق أثلنسي", title: "كل ما تريده من رياضيك،", hi: "تجده هنا.",
    sub: "من الفيديوهات الشخصية إلى التوقيع الرقمي، ومن حضور الفعاليات إلى شراكات العلامات. كلها من حسابات رياضيين وأندية موثّقة.",
    stats: { services: "خدمة", vendors: "رياضي ونادٍ", sports: "رياضة" },
    ui: {
      all: "الكل", allCats: "الفئات", search: "بحث", searchPh: "ابحث عن خدمة أو رياضي أو رياضة", sport: "الرياضة", allSports: "كل الرياضات",
      price: "السعر", sort: "الترتيب", sorts: { recommended: "مقترح", popular: "الأكثر مبيعًا", price_asc: "السعر: من الأقل", price_desc: "السعر: من الأعلى", newest: "الأحدث" },
      results: "خدمة", clear: "مسح", clearAll: "مسح كل الفلاتر", filters: "الفلاتر", show: "عرض {n} خدمة", apply: "تطبيق",
      min: "الأدنى", max: "الأعلى", any: "الكل", buy: "اشترِ", ask: "اطلب عرضًا", days: "التسليم خلال {n} أيام تقريبًا", more: "عرض المزيد ({n})",
      empty: "لا توجد خدمات لهذا الاختيار.", emptyHint: "جرّب إزالة فلتر أو البحث بكلمة أخرى.", count: "{n} خدمة",
      close: "إغلاق", corpOnly: "للشركات", prev: "السابق", next: "التالي",
    },
    end: { title: "لم تجد ما تبحث عنه؟", p: "إن أردت شيئًا خاصًا من رياضي أو تخطط لمشروع كبير لعلامتك، راسلنا. يتحدث فريقنا مع الرياضي ويعود إليك.", cta: "راسلنا", corp: "شراكة مؤسسية" },
  },
} as const;

type SP = Record<string, string | undefined>;
const Arrow = () => <span className="rtl:-scale-x-100 inline-block" aria-hidden="true">→</span>;

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  return { title: `${(M[locale as keyof typeof M] ?? M.en).meta} · Athlency` };
}

export default async function Marketplace({ params, searchParams }: { params: Promise<{ locale: string }>; searchParams: Promise<SP> }) {
  const { locale, t, user, market, currency } = await getCtx((await params).locale);
  const sp = await searchParams;
  const m = M[locale];
  const p = (s: string) => `/${locale}${s}`;
  const [services, sportRows] = await Promise.all([loadServices({ user, market, locale, currency }), db.sport.findMany({ orderBy: { order: "asc" } })]);
  const sports = sportRows.map((s) => ({ slug: s.slug, name: L(s.name, locale), icon: s.icon }));
  const vendorCount = new Set(services.map((s) => s.vendorSlug)).size;
  const sportCount = new Set(services.flatMap((s) => s.sports)).size;
  const corp = isApprovedCorporate(user);

  const labels: MarketLabels = {
    ...m.ui, onRequest: t.onRequest,
    cats: Object.fromEntries(CATS.map((c) => [c, { name: t.cat[c], desc: t.catDesc[c], img: CAT_IMG[c] }])) as MarketLabels["cats"],
  };

  return (
    <div className={`home-v4 mkt ${display.variable}`}>
      {/* hero: the homepage's night field, with live numbers instead of a slogan wall */}
      <section className="mk-hero zone text-white" aria-labelledby="mk-h">
        <svg className="zone-pitch" viewBox="0 0 1440 520" preserveAspectRatio="xMidYMid slice" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2">
          <rect x="40" y="40" width="1360" height="440" /><path d="M720 40v440" /><circle cx="720" cy="260" r="92" /><rect x="40" y="150" width="170" height="220" /><rect x="1230" y="150" width="170" height="220" />
        </svg>
        <div className="relative max-w-7xl mx-auto px-4 pt-12 pb-28 md:pt-16 md:pb-36 grid gap-8 lg:grid-cols-[minmax(0,1fr)_auto] lg:items-end">
          <div>
            <p className="text-xs md:text-sm font-semibold uppercase tracking-[0.18em] text-white/65 rtl:tracking-normal">{m.kicker}</p>
            <h1 id="mk-h" className="h-display text-white mt-3 max-w-[18ch]">{m.title} <span className="text-[#b9a6ff]">{m.hi}</span></h1>
            <p className="mt-5 text-white/75 md:text-lg max-w-[52ch]">{m.sub}</p>
          </div>
          <dl className="mk-stats">
            <div><dt>{m.stats.services}</dt><dd>{services.length}</dd></div>
            <div><dt>{m.stats.vendors}</dt><dd>{vendorCount}</dd></div>
            <div><dt>{m.stats.sports}</dt><dd>{sportCount}</dd></div>
          </dl>
        </div>
      </section>

      {/* re-keyed on the link that opened the page, so a menu link to another category starts fresh */}
      <MarketBrowser key={JSON.stringify(sp)} services={services} sports={sports} labels={labels} currency={currency} locale={locale}
        initial={{ category: sp.category, sport: sp.sport, q: sp.q, min: sp.min, max: sp.max, sort: sp.sort }} />

      {/* closing band: a way out when the catalogue doesn't have it */}
      <section className="zone end-band mt-16 md:mt-24" aria-labelledby="mk-end">
        <div className="relative max-w-7xl mx-auto px-4 py-16 md:py-20 grid gap-6 md:grid-cols-[minmax(0,1fr)_auto] md:items-end">
          <div>
            <h2 id="mk-end" className="h-display text-white">{m.end.title}</h2>
            <p className="mt-4 text-white/75 md:text-lg max-w-[56ch]">{m.end.p}</p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link href={p("/page/contact")} className="hero-btn hero-btn--primary">{m.end.cta}<Arrow /></Link>
            <Link href={corp ? p("/corporate") : p("/register/corporate")} className="hero-btn hero-btn--ghost">{m.end.corp}</Link>
          </div>
        </div>
      </section>
    </div>
  );
}
