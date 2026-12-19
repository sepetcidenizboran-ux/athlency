/*
  Athletes ("Sporcular"): the people on Athlency. Night hero with a fan of the best-known athletes' collector cards,
  sticky sport tabs + search / offer / sort, a grid of collector cards, and an invitation for athletes to join.
  Old ?kind=CLUB links are sent to the clubs page.
*/
import Link from "next/link";
import { redirect } from "next/navigation";
import { db } from "@/lib/db";
import { getCtx } from "@/lib/ctx";
import { L } from "@/lib/i18n-core";
import { display } from "@/lib/fonts";
import { loadVendors } from "@/lib/catalog";
import { loadServices } from "@/lib/services";
import { formatMoney } from "@/lib/market";
import { CollectorCover } from "@/components/home/CollectorCover";
import { AthleteBrowser, type AthleteItem, type AthleteLabels, type Offer } from "@/components/market/AthleteBrowser";

const A = {
  tr: {
    meta: "Sporcular", kicker: "Athlency sporcuları", title: "Sevdiğin sporcu,", hi: "seni bekliyor.",
    sub: "Milli takım yıldızlarından yükselen yeteneklere. Hepsi onaylı hesaplar; videoyu, imzayı, paylaşımı sporcu kendisi hazırlar.",
    stats: { athletes: "sporcu", sports: "branş", services: "hizmet" },
    ui: {
      all: "Tümü", search: "Ara", searchPh: "Sporcu adı, branş ya da hizmet ara", offer: "Ne sunuyor", anyOffer: "Hepsi",
      offers: { video: "Kişisel video", signed: "Dijital imza", social: "Sosyal medya", event: "Etkinlik", corporate: "Kurumsal" },
      sort: "Sırala", sorts: { recommended: "Önerilen", popular: "En popüler", price_asc: "En uygun fiyat", newest: "Yeni katılanlar", az: "A'dan Z'ye" },
      results: "sporcu", clear: "Temizle", clearAll: "Filtreleri temizle", from: "Başlangıç", soon: "Yakında", services: "hizmet", prev: "Önceki", next: "Sonraki",
      empty: "Bu seçime uyan sporcu yok.", emptySport: "{sport} branşında henüz sporcu yok.",
      emptyHint: "Başka bir branşa bak ya da bu branşın ilk sporcusu sen ol.", join: "Sporcu olarak katıl", sportsLabel: "Branşlar",
    },
    join: { kicker: "Sporcu musun?", title: "Hayranlarınla yeni bir şekilde buluş.", p: "Selam videoları, dijital imzalar, marka iş birlikleri. Fiyatını ve takvimini sen belirle; ödeme, sipariş ve iletişimi biz yönetelim.",
      list: ["Başvurun ekibimizce onaylanır", "Fiyatlarını ve hizmetlerini sen seçersin", "Her siparişi kabul etmeden önce görürsün"], cta: "Sporcu başvurusu", how: "Nasıl çalışır" },
  },
  en: {
    meta: "Athletes", kicker: "Athlency athletes", title: "Your favourite athlete", hi: "is waiting.",
    sub: "From national-team stars to rising talent. Every account is verified; the athlete records the video, signs the item and makes the post personally.",
    stats: { athletes: "athletes", sports: "sports", services: "services" },
    ui: {
      all: "All", search: "Search", searchPh: "Search an athlete, sport or service", offer: "Offers", anyOffer: "Anything",
      offers: { video: "Personal video", signed: "Digital signature", social: "Social media", event: "Events", corporate: "Corporate" },
      sort: "Sort", sorts: { recommended: "Recommended", popular: "Most popular", price_asc: "Lowest price", newest: "Newly joined", az: "A to Z" },
      results: "athletes", clear: "Clear", clearAll: "Clear filters", from: "From", soon: "Coming soon", services: "services", prev: "Previous", next: "Next",
      empty: "No athletes match this selection.", emptySport: "No {sport} athletes yet.",
      emptyHint: "Try another sport, or be the first athlete in this one.", join: "Join as an athlete", sportsLabel: "Sports",
    },
    join: { kicker: "Are you an athlete?", title: "Meet your fans in a new way.", p: "Greeting videos, digital signatures, brand partnerships. You set your prices and your calendar; we handle payment, orders and communication.",
      list: ["Our team reviews and approves your application", "You choose your services and prices", "You see every order before you accept it"], cta: "Apply as an athlete", how: "How it works" },
  },
  ar: {
    meta: "الرياضيون", kicker: "رياضيو أثلنسي", title: "رياضيك المفضل", hi: "بانتظارك.",
    sub: "من نجوم المنتخبات إلى المواهب الصاعدة. كل الحسابات موثّقة؛ الرياضي يصوّر الفيديو ويوقّع وينشر بنفسه.",
    stats: { athletes: "رياضي", sports: "رياضة", services: "خدمة" },
    ui: {
      all: "الكل", search: "بحث", searchPh: "ابحث عن رياضي أو رياضة أو خدمة", offer: "ماذا يقدّم", anyOffer: "الكل",
      offers: { video: "فيديو شخصي", signed: "توقيع رقمي", social: "مواقع التواصل", event: "فعاليات", corporate: "للشركات" },
      sort: "الترتيب", sorts: { recommended: "مقترح", popular: "الأكثر شعبية", price_asc: "الأقل سعرًا", newest: "المنضمون حديثًا", az: "أبجديًا" },
      results: "رياضي", clear: "مسح", clearAll: "مسح الفلاتر", from: "ابتداءً من", soon: "قريبًا", services: "خدمة", prev: "السابق", next: "التالي",
      empty: "لا يوجد رياضيون لهذا الاختيار.", emptySport: "لا يوجد رياضيون في {sport} بعد.",
      emptyHint: "جرّب رياضة أخرى، أو كن أول رياضي فيها.", join: "انضم كرياضي", sportsLabel: "الرياضات",
    },
    join: { kicker: "هل أنت رياضي؟", title: "التقِ بجمهورك بطريقة جديدة.", p: "فيديوهات تحية، توقيعات رقمية، شراكات مع العلامات. أنت تحدد أسعارك وجدولك؛ ونحن نتولى الدفع والطلبات والتواصل.",
      list: ["يراجع فريقنا طلبك ويوافق عليه", "تختار خدماتك وأسعارك", "ترى كل طلب قبل قبوله"], cta: "قدّم كرياضي", how: "كيف يعمل" },
  },
} as const;

// which "offer" a service counts as (same four types as the homepage, plus corporate work)
const SOCIAL = new Set(["ig-post", "ig-story", "reels", "tiktok"]);
const offerOf = (category: string, slug: string): Offer =>
  category === "DIGITAL" ? (SOCIAL.has(slug) ? "social" : "video") : category === "PRODUCTS" ? "signed" : category === "APPEARANCES" ? "event" : "corporate";
const OFFER_ORDER: Offer[] = ["video", "signed", "social", "event", "corporate"];
const PLACEHOLDER = /^\/img\/athletes\/(football|volleyball|basketball|tennis|swimming|club)\.jpg$/;
const Arrow = () => <span className="rtl:-scale-x-100 inline-block" aria-hidden="true">→</span>;

type SP = Record<string, string | undefined>;

export async function generateMetadata({ params, searchParams }: { params: Promise<{ locale: string }>; searchParams: Promise<SP> }) {
  const [{ locale }, sp] = await Promise.all([params, searchParams]);
  const { t } = await getCtx(locale);
  return { title: `${sp.kind === "CLUB" ? t.clubs : (A[locale as keyof typeof A] ?? A.en).meta} · Athlency` };
}

export default async function Athletes({ params, searchParams }: { params: Promise<{ locale: string }>; searchParams: Promise<SP> }) {
  const { locale: raw } = await params;
  const sp = await searchParams;
  const { locale, t, user, market, currency } = await getCtx(raw);
  // clubs have their own page now; old links land there
  if (sp.kind === "CLUB") redirect(`/${raw}/clubs${sp.sport ? `?sport=${sp.sport}` : ""}`);

  const a = A[locale];
  const p = (s: string) => `/${locale}${s}`;
  const [vendors, services, sportRows] = await Promise.all([
    loadVendors({ user, market, locale, kind: "ATHLETE", includeEmpty: true }),
    loadServices({ user, market, locale, currency }),
    db.sport.findMany({ orderBy: { order: "asc" } }),
  ]);
  const items: AthleteItem[] = vendors.map((v) => {
    const mine = services.filter((s) => s.vendorSlug === v.slug);
    const offers = OFFER_ORDER.filter((o) => mine.some((s) => offerOf(s.category, s.slug) === o));
    return {
      id: v.id, slug: v.slug, href: p(`/athlete/${v.slug}`), name: v.name, image: v.images[0] ?? "", kind: v.kind, short: v.short,
      sports: v.sports.map((s) => ({ slug: s.slug, name: s.name })), count: v.count,
      minPrice: v.minPrice != null ? formatMoney(v.minPrice, currency, locale) : null, minNum: v.minPrice,
      sales: v.sales, rank: v.rank, createdAt: v.createdAt, offers, services: mine.map((s) => s.name).join(" "),
    };
  });
  const sports = sportRows.map((s) => ({ slug: s.slug, name: L(s.name, locale), icon: s.icon }));
  const sportCount = new Set(items.flatMap((x) => x.sports.map((s) => s.slug))).size;
  const serviceCount = services.filter((s) => s.vendorKind === "ATHLETE").length;
  // the hero fan: the three most popular athletes that have a real photo
  const fan = [...vendors].filter((v) => v.images.some((x) => x.startsWith("/") && !PLACEHOLDER.test(x)))
    .sort((x, y) => y.rank + y.sales - (x.rank + x.sales)).slice(0, 3);

  const labels: AthleteLabels = { ...a.ui, onRequest: t.onRequest };

  return (
    <div className={`home-v4 mkt ${display.variable}`}>
      <section className="mk-hero zone text-white" aria-labelledby="at-h">
        <svg className="zone-pitch" viewBox="0 0 1440 520" preserveAspectRatio="xMidYMid slice" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2">
          <rect x="40" y="40" width="1360" height="440" /><path d="M720 40v440" /><circle cx="720" cy="260" r="92" /><rect x="40" y="150" width="170" height="220" /><rect x="1230" y="150" width="170" height="220" />
        </svg>
        <div className="relative max-w-7xl mx-auto px-4 pt-12 pb-14 md:pt-16 md:pb-16 grid gap-10 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,1fr)] items-center">
          <div>
            <p className="text-xs md:text-sm font-semibold uppercase tracking-[0.18em] text-white/65 rtl:tracking-normal">{a.kicker}</p>
            <h1 id="at-h" className="h-display text-white mt-3 max-w-[16ch]">{a.title} <span className="text-[#b9a6ff]">{a.hi}</span></h1>
            <p className="mt-5 text-white/75 md:text-lg max-w-[50ch]">{a.sub}</p>
            <dl className="mk-stats mt-8 w-fit">
              <div><dt>{a.stats.athletes}</dt><dd>{items.length}</dd></div>
              <div><dt>{a.stats.sports}</dt><dd>{sportCount}</dd></div>
              <div><dt>{a.stats.services}</dt><dd>{serviceCount}</dd></div>
            </dl>
          </div>
          {fan.length === 3 && (
            <div className="camp-fan at-fan" aria-hidden="true">
              {fan.map((v) => (
                <CollectorCover key={v.id} name={v.name} image={v.images[0] ?? ""} sport={v.sports[0]?.slug ?? ""} sportLabel={v.sports[0]?.name} kind={v.kind} className="camp-fan__card" />
              ))}
            </div>
          )}
        </div>
      </section>

      <AthleteBrowser key={JSON.stringify(sp)} athletes={items} sports={sports} labels={labels} joinHref={p("/register/athlete")}
        initial={{ sport: sp.sport, q: sp.q, offer: sp.offer, sort: sp.sort }} />

      {/* invitation for athletes: the supply side of the marketplace */}
      <section className="zone zone-lilac mt-16 md:mt-24" aria-labelledby="at-join">
        <div className="max-w-7xl mx-auto px-4 py-16 md:py-20 grid gap-10 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)] lg:items-center">
          <div>
            <p className="text-sm font-semibold uppercase tracking-[0.14em] text-[var(--brand)] rtl:tracking-normal">{a.join.kicker}</p>
            <h2 id="at-join" className="h-display mt-3">{a.join.title}</h2>
            <p className="mt-5 text-[#3d3654] md:text-lg max-w-[52ch]">{a.join.p}</p>
            <div className="mt-8 flex flex-wrap items-center gap-3">
              <Link href={p("/register/athlete")} className="ink-btn">{a.join.cta}<Arrow /></Link>
              <Link href={p("/page/how-it-works")} className="corp-link">{a.join.how}</Link>
            </div>
          </div>
          <ol className="grid gap-3">
            {a.join.list.map((x, i) => (
              <li key={x} className="flex items-center gap-4 p-4 rounded-xl bg-[#f1ecff] border border-[#c9bdf5]">
                <span className="grid place-items-center w-10 h-10 shrink-0 rounded-lg bg-[var(--brand)] text-white font-extrabold tabular-nums">{i + 1}</span>
                <span className="font-semibold">{x}</span>
              </li>
            ))}
          </ol>
        </div>
      </section>
    </div>
  );
}
