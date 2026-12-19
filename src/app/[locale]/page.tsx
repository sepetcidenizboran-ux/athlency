/*
  ATHLENCY homepage: dark hero with the "try an order" demo · the same four service types as filters over a fan storefront ·
  featured athletes · campaign · corporate band for clubs and brands · FAQ + assurance · closing band.
  No cart: one athlete + one service per order, so every card goes straight to checkout.
*/
import Link from "next/link";
import { db } from "@/lib/db";
import { getCtx } from "@/lib/ctx";
import { L } from "@/lib/i18n-core";
import { loadVendors } from "@/lib/catalog";
import { isApprovedCorporate } from "@/lib/auth";
import { canSee, effectiveAudience, inMarket, priceFor } from "@/lib/visibility";
import { formatMoney } from "@/lib/market";
import { Portrait } from "@/components/Portrait";
import { coverFor } from "@/lib/covers";
import { CollectorCover } from "@/components/home/CollectorCover";
import { display } from "@/lib/fonts";
import type { Product } from "@/components/home/MarketGrid";
import { Storefront, type StoreProduct, type StoreLabels } from "@/components/home/Storefront";
import { HeroIntro } from "@/components/home/HeroIntro";
import { HeroField } from "@/components/home/HeroField";
import { TryOrderHero, type TryLabels, type DemoAthlete, type DemoType } from "@/components/home/TryOrderHero";
import { getHT } from "@/lib/home-i18n";
import { GreetingStrip, CustomerPicks, CorporatePicks } from "@/components/home/personal/PersonalPicks";


// services used by the "try an order" demo, per deliverable type, in priority order (phase 1 ships nothing: all digital)
const DEMO_SLUGS: Record<DemoType, string[]> = {
  video: ["greeting-video", "qa-video"],
  signed: ["signed-ball", "match-worn-jersey", "collector-bundle"],
  social: ["ig-post", "ig-story", "reels"],
  event: ["meet-greet", "launch-attendance", "private-training"],
};
const DEMO_KEYS = Object.keys(DEMO_SLUGS) as DemoType[];
// the athlete the phone demo opens with, and athletes kept out of the demo
const DEMO_LEAD = "zeynep-sonmez";
const DEMO_SKIP = ["gizem-orge"];

/* copy for the "try an order" hero */
const TRY: Record<"tr" | "en" | "ar", TryLabels> = {
  tr: {
    kicker: "Sporun dijital pazaryeri", title: "Sevdiğin sporcu, senin için.", titleHi: "3 adımda.",
    sub: "Kişisel video, dijital imzalı içerik, sosyal medya paylaşımı ya da etkinlik katılımı. Nasıl çalıştığını görmek için dene.",
    s1: "Ne istiyorsun?", s2: "Sporcunu seç",
    types: {
      video: { label: "Kişisel video", s3: "Kime, hangi gün için?", ph: "Ali", sample: "Ayşe", line: "{to} için · {occ}", t2: "{name} videonu çekiyor", t3: "Teslim edildi", ready: "{name} sana özel videonu gönderdi." },
      signed: { label: "Dijital imzalı", s3: "Kimin adına imzalansın?", ph: "Ali", sample: "Mert", line: "{to} adına imzalı", t2: "{name} imzalıyor", t3: "Teslim edildi", ready: "{name} imzalı fotoğrafını gönderdi." },
      social: { label: "Sosyal medya", s3: "Hangi marka için?", ph: "Markan", sample: "Kahve Durağı", line: "İş birliği: {to}", t2: "{name} paylaşımı hazırlıyor", t3: "Yayında", ready: "{name}, {to} paylaşımını yayınladı." },
      event: { label: "Etkinlik", s3: "Hangi etkinlik?", ph: "Bahar Turnuvası", sample: "Okul Spor Şenliği", line: "{to}", t2: "{name} takvimine bakıyor", t3: "Katılım onaylandı", ready: "{name} etkinliğine katılımı onayladı." },
    },
    occasions: [
      { id: "bday", label: "Doğum günü", msg: "Selam {to}! Doğum günün kutlu olsun, nice mutlu yıllara. Sahada da hayatta da hep kazanan ol!" },
      { id: "congrats", label: "Tebrik", msg: "Selam {to}! Başarını duydum, çok tebrik ederim. Seninle gurur duyuyorum, böyle devam!" },
      { id: "motivate", label: "Motivasyon", msg: "Selam {to}! Sakın vazgeçme. Her antrenman seni hedefine biraz daha yaklaştırıyor. Hadi!" },
    ],
    go: "Siparişi dene", again: "Baştan dene", buy: "Gerçek siparişi ver · {price}", demo: "DEMO", t1: "Sipariş alındı",
    services: "Hizmet", order: "Sipariş no", forTo: "{to} için",
    partner: "{brand} ile ücretli iş birliği", likes: "beğeni", caption: "{brand} ile yeni bir yolculuğa başlıyoruz. Çok heyecanlıyım!",
    confirmed: "Onaylandı", addCal: "Takvime ekle",
    auto: "Otomatik demo · denemek için bir seçeneğe dokun", days: "Ortalama {n} günde teslim", pay: "Güvenli ödeme", verified: "Onaylı sporcu hesapları",
  },
  en: {
    kicker: "The digital marketplace of sport", title: "Your favourite athlete, for you.", titleHi: "In 3 steps.",
    sub: "Personal videos, digitally signed items, social media posts or event appearances. Try an order to see how it works.",
    s1: "What would you like?", s2: "Pick your athlete",
    types: {
      video: { label: "Personal video", s3: "Who is it for, and why?", ph: "Alex", sample: "Emma", line: "For {to} · {occ}", t2: "{name} is recording", t3: "Delivered", ready: "{name} sent your personal video." },
      signed: { label: "Digitally signed", s3: "Whose name should it carry?", ph: "Alex", sample: "Leo", line: "Signed for {to}", t2: "{name} is signing", t3: "Delivered", ready: "{name} sent your signed photo." },
      social: { label: "Social media", s3: "Which brand is it for?", ph: "Your brand", sample: "Daily Grind", line: "Partnership: {to}", t2: "{name} is preparing the post", t3: "Live", ready: "{name} published the {to} post." },
      event: { label: "Event", s3: "Which event?", ph: "Spring Cup", sample: "School Sports Day", line: "{to}", t2: "{name} is checking the calendar", t3: "Attendance confirmed", ready: "{name} confirmed your event." },
    },
    occasions: [
      { id: "bday", label: "Birthday", msg: "Hey {to}! Happy birthday, have a great one. Keep winning on the pitch and in life!" },
      { id: "congrats", label: "Congrats", msg: "Hey {to}! I heard about your success, congratulations. Really proud of you, keep going!" },
      { id: "motivate", label: "Motivation", msg: "Hey {to}! Never give up. Every training session brings you closer to your goal. Let's go!" },
    ],
    go: "Try an order", again: "Try again", buy: "Place the real order · {price}", demo: "DEMO", t1: "Order received",
    services: "Service", order: "Order no.", forTo: "For {to}",
    partner: "Paid partnership with {brand}", likes: "likes", caption: "Starting a new journey with {brand}. So excited!",
    confirmed: "Confirmed", addCal: "Add to calendar",
    auto: "Auto demo · tap any option to try it yourself", days: "Delivered in ~{n} days", pay: "Secure payment", verified: "Verified athlete accounts",
  },
  ar: {
    kicker: "السوق الرقمي للرياضة", title: "رياضيك المفضل، من أجلك.", titleHi: "في 3 خطوات.",
    sub: "فيديو شخصي، محتوى موقّع رقميًا، منشور على مواقع التواصل أو حضور فعالية. جرّب طلبًا لترى كيف يعمل.",
    s1: "ماذا تريد؟", s2: "اختر رياضيك",
    types: {
      video: { label: "فيديو شخصي", s3: "لمن، وبأي مناسبة؟", ph: "علي", sample: "سارة", line: "إلى {to} · {occ}", t2: "{name} يصوّر الفيديو", t3: "تم التسليم", ready: "أرسل {name} فيديوك الخاص." },
      signed: { label: "موقّع رقميًا", s3: "باسم من يُوقَّع؟", ph: "علي", sample: "عمر", line: "موقّع باسم {to}", t2: "{name} يوقّع", t3: "تم التسليم", ready: "أرسل {name} صورتك الموقّعة." },
      social: { label: "مواقع التواصل", s3: "لأي علامة تجارية؟", ph: "علامتك", sample: "مقهى الصباح", line: "شراكة: {to}", t2: "{name} يجهّز المنشور", t3: "منشور", ready: "نشر {name} منشور {to}." },
      event: { label: "فعالية", s3: "أي فعالية؟", ph: "بطولة الربيع", sample: "يوم الرياضة المدرسي", line: "{to}", t2: "{name} يراجع جدوله", t3: "تم تأكيد الحضور", ready: "أكّد {name} حضور فعاليتك." },
    },
    occasions: [
      { id: "bday", label: "عيد ميلاد", msg: "مرحبًا {to}! عيد ميلاد سعيد، كل عام وأنت بخير. كن فائزًا دائمًا في الملعب وفي الحياة!" },
      { id: "congrats", label: "تهنئة", msg: "مرحبًا {to}! سمعت بنجاحك، تهانينا. أنا فخور بك، استمر!" },
      { id: "motivate", label: "تحفيز", msg: "مرحبًا {to}! لا تستسلم أبدًا. كل تمرين يقربك من هدفك. هيا!" },
    ],
    go: "جرّب الطلب", again: "جرّب مجددًا", buy: "اطلب فعليًا · {price}", demo: "تجريبي", t1: "تم استلام الطلب",
    services: "الخدمة", order: "رقم الطلب", forTo: "إلى {to}",
    partner: "شراكة مدفوعة مع {brand}", likes: "إعجاب", caption: "نبدأ رحلة جديدة مع {brand}. متحمس جدًا!",
    confirmed: "مؤكَّد", addCal: "أضف إلى التقويم",
    auto: "عرض تلقائي · اضغط على أي خيار لتجربته بنفسك", days: "التسليم خلال {n} أيام تقريبًا", pay: "دفع آمن", verified: "حسابات رياضيين موثّقة",
  },
};

type FanType = DemoType;
const H = {
  tr: {
    kicker: "Sporun dijital pazaryeri", how: "Nasıl çalışır",
    store: {
      title: "Popüler hizmetler", all: "Tümü", seeAll: "Tümünü gör", buy: "Satın al", ask: "Teklif iste", empty: "Bu seçimde henüz hizmet yok.",
      days: "~{n} günde teslim", count: "{n} hizmet", filterBy: "Hizmet türleri",
      desc: { video: "Doğum günü, tebrik, motivasyon mesajı", signed: "Adına imzalı dijital fotoğraf ve görsel", social: "Story, reels ve gönderi paylaşımı", event: "Buluşma, özel antrenman, etkinlik" },
    },
    featH: "Öne çıkan sporcular", featP: "Onaylı sporcu ve kulüpler. Birini seç, sana özel bir şey hazırlasın.", bySport: "Branşa göre", seeAthletes: "Tüm sporcular", prev: "Önceki", next: "Sonraki",
    campH: "Kampanya",
    corp: {
      kicker: "Kulüpler ve markalar için", title: "Kampanyanı sporcularla birlikte kuralım.",
      p: "Marka elçiliğinden lansman katılımına, kulüp hizmetlerinden sosyal sorumluluk projelerine. Talebini bırak, ekibimiz sana teklifle dönsün.",
      list: ["Marka elçiliği ve sosyal medya kampanyaları", "Lansman, konuşma ve etkinlik katılımı", "Onaylı kurumsal hesaplara özel fiyatlar", "Talebine göre hazırlanan özel teklifler"],
      cta: "İş birliği talebi", ctaCorp: "Kurumsal hizmetler", club: "Kulüp hizmetleri", projects: "Özel projeler",
    },
    faqH: "Sık sorulan sorular", faqP: "Aklına takılan başka bir şey mi var?", contact: "Bize yaz",
    faq: [
      ["Siparişim ne zaman teslim edilir?", "Her hizmetin kartında ve sayfasında tahmini teslim süresi yazar. Kişisel videolar ve sosyal medya paylaşımları genellikle 5–10 gün içinde hazırlanır. Siparişini sipariş numaranla her an takip edebilirsin."],
      ["İçeriği gerçekten sporcunun kendisi mi hazırlıyor?", "Evet. Siparişin ekibimiz tarafından kontrol edilip doğrudan sporcuya iletilir; sporcu onaylar ve içeriği kendisi hazırlar. Sitedeki sporcu ve kulüp hesaplarının hepsi onaylıdır."],
      ["“Dijital imzalı” ne demek?", "Sporcunun senin adına dijital olarak imzaladığı bir fotoğraf ya da görsel. Dosya olarak teslim edilir, kargo yoktur."],
      ["Nasıl ödeme yapıyorum?", "Kartla, PayTR ya da Stripe üzerinden kendi para biriminde güvenle ödersin. Etkinlik ve özel projelerde önce talebini alırız, fiyatı ve tarihi seninle birlikte netleştiririz."],
      ["Sporcudan özel bir şey isteyebilir miyim?", "Evet. “Teklif iste” yazan hizmetlerde ne istediğini anlatırsın; ekibimiz sporcuyla görüşüp sana fiyat ve tarih önerir."],
      ["Markam ya da kulübüm için iş birliği yapabilir miyim?", "Evet. Kurumsal hesap açtığında kurumsal hizmetleri ve fiyatları görebilir, iş birliği talebi gönderebilirsin."],
    ],
    trust: ["Onaylı sporcu ve kulüp hesapları", "PayTR ve Stripe ile güvenli ödeme", "Kendi para biriminle öde", "Sipariş numarasıyla takip"],
    end: { title: "Sevdiğin sporcu,", hi: "bir mesaj uzağında.", p: "Bir hizmet seç, gerisini biz hallederiz.", cta: "Sporcuları keşfet", corp: "Kurumsal iş birliği" },
  },
  en: {
    kicker: "The digital marketplace of sport", how: "How it works",
    store: {
      title: "Popular services", all: "All", seeAll: "See all", buy: "Buy", ask: "Ask for a quote", empty: "No services for this selection yet.",
      days: "Delivered in ~{n} days", count: "{n} services", filterBy: "Service types",
      desc: { video: "Birthday, congrats, motivation message", signed: "Digitally signed photo in your name", social: "Story, reels and post shares", event: "Meet & greet, private training, events" },
    },
    featH: "Featured athletes", featP: "Verified athletes and clubs. Pick one and they make something just for you.", bySport: "By sport", seeAthletes: "All athletes", prev: "Previous", next: "Next",
    campH: "Campaign",
    corp: {
      kicker: "For clubs and brands", title: "Build your campaign with athletes.",
      p: "From brand ambassadorships to launch appearances, club services and CSR projects. Leave a request and our team comes back with a proposal.",
      list: ["Ambassadorships and social media campaigns", "Launch, keynote and event appearances", "Prices for approved corporate accounts", "Custom proposals built around your brief"],
      cta: "Request a partnership", ctaCorp: "Corporate services", club: "Club services", projects: "Special projects",
    },
    faqH: "Frequently asked questions", faqP: "Something else on your mind?", contact: "Write to us",
    faq: [
      ["When will my order be delivered?", "Every service shows an estimated delivery time on its card and page. Personal videos and social media posts are usually ready in 5–10 days. You can track your order any time with your order number."],
      ["Does the athlete really make it themselves?", "Yes. Our team checks your order and passes it straight to the athlete, who approves it and creates the content personally. Every athlete and club account on the site is verified."],
      ["What does “digitally signed” mean?", "A photo or image the athlete signs digitally in your name. It is delivered as a file; nothing is shipped."],
      ["How do I pay?", "By card through PayTR or Stripe, securely and in your own currency. For events and special projects we take your request first and agree the price and date with you."],
      ["Can I ask an athlete for something special?", "Yes. On services marked “Ask for a quote” you describe what you want; our team talks to the athlete and suggests a price and date."],
      ["Can my brand or club partner with athletes?", "Yes. With a corporate account you can see corporate services and prices and send partnership requests."],
    ],
    trust: ["Verified athlete and club accounts", "Secure payment with PayTR and Stripe", "Pay in your own currency", "Track with your order number"],
    end: { title: "Your favourite athlete,", hi: "one message away.", p: "Pick a service, we take care of the rest.", cta: "Explore athletes", corp: "Corporate partnership" },
  },
  ar: {
    kicker: "السوق الرقمي للرياضة", how: "كيف يعمل",
    store: {
      title: "خدمات رائجة", all: "الكل", seeAll: "عرض الكل", buy: "اشترِ", ask: "اطلب عرضًا", empty: "لا توجد خدمات لهذا الاختيار بعد.",
      days: "التسليم خلال {n} أيام تقريبًا", count: "{n} خدمات", filterBy: "أنواع الخدمات",
      desc: { video: "عيد ميلاد، تهنئة، رسالة تحفيز", signed: "صورة موقّعة رقميًا باسمك", social: "ستوري وريلز ومنشورات", event: "لقاء، تدريب خاص، فعاليات" },
    },
    featH: "رياضيون مميزون", featP: "رياضيون وأندية موثّقون. اختر أحدهم ليُعدّ لك شيئًا خاصًا.", bySport: "حسب الرياضة", seeAthletes: "كل الرياضيين", prev: "السابق", next: "التالي",
    campH: "عرض",
    corp: {
      kicker: "للأندية والعلامات التجارية", title: "لنبنِ حملتك مع الرياضيين.",
      p: "من سفراء العلامات إلى حضور الإطلاقات وخدمات الأندية ومشاريع المسؤولية الاجتماعية. اترك طلبك وسيعود فريقنا بعرض.",
      list: ["سفراء العلامات وحملات التواصل", "حضور الإطلاقات والمحاضرات والفعاليات", "أسعار للحسابات المؤسسية المعتمدة", "عروض مخصّصة حسب طلبك"],
      cta: "اطلب شراكة", ctaCorp: "خدمات الشركات", club: "خدمات الأندية", projects: "مشاريع خاصة",
    },
    faqH: "الأسئلة الشائعة", faqP: "هل لديك سؤال آخر؟", contact: "راسلنا",
    faq: [
      ["متى يتم تسليم طلبي؟", "تظهر مدة التسليم المتوقعة على بطاقة كل خدمة وصفحتها. عادةً تجهز الفيديوهات الشخصية ومنشورات التواصل خلال 5–10 أيام. يمكنك تتبّع طلبك في أي وقت برقم الطلب."],
      ["هل يُعدّ الرياضي المحتوى بنفسه فعلًا؟", "نعم. يراجع فريقنا طلبك ويرسله مباشرة إلى الرياضي، الذي يوافق عليه ويُعدّ المحتوى بنفسه. كل حسابات الرياضيين والأندية على الموقع موثّقة."],
      ["ماذا يعني «موقّع رقميًا»؟", "صورة يوقّعها الرياضي رقميًا باسمك. تُسلَّم كملف، ولا يوجد شحن."],
      ["كيف أدفع؟", "بالبطاقة عبر PayTR أو Stripe بأمان وبعملتك المحلية. في الفعاليات والمشاريع الخاصة نستلم طلبك أولًا ونتفق معك على السعر والموعد."],
      ["هل يمكنني طلب شيء خاص من رياضي؟", "نعم. في الخدمات المكتوب عليها «اطلب عرضًا» تصف ما تريد، ويتحدث فريقنا مع الرياضي ويقترح عليك سعرًا وموعدًا."],
      ["هل يمكن لعلامتي أو ناديي التعاون مع الرياضيين؟", "نعم. بحساب مؤسسي يمكنك رؤية خدمات الشركات وأسعارها وإرسال طلبات الشراكة."],
    ],
    trust: ["حسابات رياضيين وأندية موثّقة", "دفع آمن عبر PayTR وStripe", "ادفع بعملتك المحلية", "تتبّع برقم الطلب"],
    end: { title: "رياضيك المفضل،", hi: "على بُعد رسالة.", p: "اختر خدمة ونتولّى الباقي.", cta: "استكشف الرياضيين", corp: "شراكة مؤسسية" },
  },
} as const;

// which hero type a fan service belongs to (club and project services go to the corporate band)
const SOCIAL_SLUGS = new Set(["ig-post", "ig-story", "reels", "tiktok"]);
function fanType(category: string, slug: string): FanType | null {
  if (category === "DIGITAL") return SOCIAL_SLUGS.has(slug) ? "social" : "video";
  if (category === "PRODUCTS") return "signed";
  if (category === "APPEARANCES") return "event";
  return null;
}
// artwork for admin banners that have no photo yet
const bannerArt = (href: string) => href.startsWith("/corporate") ? "/img/banners/partnership.jpg" : /PRODUCTS|signed/.test(href) ? "/img/banners/signed-collection.jpg" : "/img/banners/promo.jpg";

const TRUST_ICONS = [
  <path key="a" d="M12 3 4 6v6c0 4.5 3.4 8.3 8 9 4.6-.7 8-4.5 8-9V6l-8-3Z M9 12l2 2 4-4" />,
  <path key="b" d="M3 7h18v10H3z M3 11h18 M7 15h3" />,
  <path key="c" d="M12 3v18 M16 7.5c0-1.9-1.8-3-4-3s-4 1.1-4 3 1.8 2.6 4 3 4 1.1 4 3-1.8 3-4 3-4-1.1-4-3" />,
  <path key="d" d="M4 7h16v13H4z M8 7V5a4 4 0 0 1 8 0v2 M9 13l2 2 4-4" />,
];
function Icon({ children, size = 24 }: { children: React.ReactNode; size?: number }) {
  return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{children}</svg>;
}
/* the hero's pitch markings, reused as the page's motif in the coloured zones */
const Pitch = () => (
  <svg className="zone-pitch" viewBox="0 0 1440 520" preserveAspectRatio="xMidYMid slice" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2">
    <rect x="40" y="40" width="1360" height="440" /><path d="M720 40v440" /><circle cx="720" cy="260" r="92" /><rect x="40" y="150" width="170" height="220" /><rect x="1230" y="150" width="170" height="220" />
  </svg>
);
const Arrow = () => <span className="rtl:-scale-x-100 inline-block" aria-hidden="true">→</span>;

export default async function Home({ params }: { params: Promise<{ locale: string }> }) {
  const { locale, t, user, market, currency } = await getCtx((await params).locale);
  const h = H[locale];
  const p = (s: string) => `/${locale}${s}`;
  // signed in: the same page for everyone, plus a greeting strip and (customers / corporate accounts) personal picks
  const ht = getHT(locale);
  const role = user?.role;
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
  const [lead, ...rest] = banners;
  // the corporate banner already has its own band below
  const campaigns = rest.filter((b) => !b.href.startsWith("/corporate"));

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
        tag: special ? t.special : null,
      };
    });
  // fan storefront: personal services for individuals, grouped by the hero's four types
  const store: StoreProduct[] = variants.flatMap((x) => {
    const base = products.find((q) => q.id === x.id);
    const type = fanType(x.category, x.slug);
    if (!base || !type || effectiveAudience(x.vendor.audience, x.audience) === "B2B") return [];
    return [{
      ...base, slug: x.slug, type, days: x.turnaroundDays,
      vendorImage: (JSON.parse(x.vendor.images) as string[])[0] ?? "", vendorKind: x.vendor.kind,
      sport: x.vendor.sports[0] ? L(x.vendor.sports[0].sport.name, locale) : "",
    }];
  });
  // every sport the site covers, so fans can browse by any branch (an empty one shows the "no services yet" state)
  const storeSports = sports.map((s) => ({ slug: s.slug, name: L(s.name, locale) }));
  // the featured-athletes band only links the sports that already have services
  const liveSports = storeSports.filter((s) => store.some((x) => x.sports.includes(s.slug)));
  const tryL = TRY[locale as "tr" | "en" | "ar"];
  // cards for the personal sections (customers: picks; corporate accounts: packages for companies)
  const cardOf = (x: (typeof variants)[number]) => {
    const base = products.find((q) => q.id === x.id);
    return base ? {
      ...base, days: x.turnaroundDays, vendorId: x.vendorId, sportsAll: x.vendor.sports.map((s) => s.sport.slug),
      vendorImage: (JSON.parse(x.vendor.images) as string[])[0] ?? "", vendorKind: x.vendor.kind,
      sport: x.vendor.sports[0] ? L(x.vendor.sports[0].sport.name, locale) : "",
    } : null;
  };
  const fanCardsAll = role === "CUSTOMER" ? variants.filter((x) => effectiveAudience(x.vendor.audience, x.audience) !== "B2B").map(cardOf).filter((c) => c !== null) : [];
  const corpCards = role === "CORPORATE" ? variants.filter((x) => effectiveAudience(x.vendor.audience, x.audience) !== "B2C").map(cardOf).filter((c) => c !== null) : [];
  const storeLabels: StoreLabels = {
    ...h.store, onRequest: t.onRequest, prev: h.prev, next: h.next,
    types: Object.fromEntries(DEMO_KEYS.map((k) => [k, { label: tryL.types[k].label, desc: h.store.desc[k] }])) as StoreLabels["types"],
  };
  // "try an order" demo: top individual athletes with the services they offer per deliverable type
  const demoAthletes: DemoAthlete[] = [...all].filter((a) => a.kind === "ATHLETE" && !DEMO_SKIP.includes(a.slug))
    .sort((a, b) => Number(b.slug === DEMO_LEAD) - Number(a.slug === DEMO_LEAD) || b.rank - a.rank)
    .map((a) => ({
      id: a.id, name: a.name, sport: a.sports[0]?.name ?? "", image: a.images.find((x) => x.startsWith("/")) ?? "/img/athletes/football.jpg",
      // per type: the athlete's first matching service (priced, or "on request" for special quotes)
      offers: Object.fromEntries(DEMO_KEYS.flatMap((type) => {
        const x = DEMO_SLUGS[type].map((slug) => products.find((p) => p.vendor === a.name && p.href.endsWith(`/${slug}`))).find(Boolean);
        return x ? [[type, { id: x.id, name: x.name, price: x.price ?? t.onRequest, buyHref: x.buyHref, days: variants.find((v) => v.id === x.id)?.turnaroundDays ?? null }]] : [];
      })) as Partial<Record<DemoType, DemoAthlete["offers"][DemoType]>>,
    }))
    .filter((a) => Object.keys(a.offers).length).slice(0, 8);
  const featured = [...all].sort((a, b) => b.sales + b.rank - (a.sales + a.rank));
  // the large spot goes to the most popular athlete with a real photo (falls back to the most popular)
  const PLACEHOLDER = /^\/img\/athletes\/(football|volleyball|basketball|tennis|swimming|club)\.jpg$/;
  const hasPhoto = (a: (typeof featured)[number]) => a.images.some((x) => /^(https?:|\/)/.test(x) && !PLACEHOLDER.test(x));
  const star = featured.find((a) => a.kind === "ATHLETE" && hasPhoto(a)) ?? featured[0];
  const others = featured.filter((a) => a !== star);
  // fan services first (cheapest-to-try personal ones), not the brand projects
  const starServices = star ? store.filter((x) => x.vendor === star.name).slice(0, 3) : [];
  const fanCards = featured.filter((a) => a.kind === "ATHLETE").slice(0, 3);
  const clubCount = products.filter((x) => x.category === "CLUB").length;
  const projCount = products.filter((x) => x.category === "PROJECTS").length;
  // swap this file for the final hero photograph (~2000px wide, subject on the right)

  const title = lead ? L(lead.title, locale) : h.store.title;
  const lastSpace = title.lastIndexOf(" ");
  const [titleHead, titleTail] = lastSpace > 0 ? [title.slice(0, lastSpace), title.slice(lastSpace + 1)] : ["", title];

  return (
    <div className={`home-v4 ${display.variable}`}>
      {/* editorial duotone for athlete photos: night-violet shadows, bone highlights (used by the collector covers) */}
      <svg width="0" height="0" className="absolute" aria-hidden="true" focusable="false">
        <filter id="cc-duo" colorInterpolationFilters="sRGB">
          <feColorMatrix type="matrix" values=".3 .59 .11 0 0  .3 .59 .11 0 0  .3 .59 .11 0 0  0 0 0 1 0" />
          <feComponentTransfer>
            <feFuncR type="table" tableValues=".114 .953" /><feFuncG type="table" tableValues=".078 .937" /><feFuncB type="table" tableValues=".212 .902" />
          </feComponentTransfer>
        </filter>
      </svg>
      {user && <GreetingStrip user={user} locale={locale} h={ht} />}
      {/* 1 · Hero (banner #1 from the admin panel) */}
      <section className="hero-v4 relative overflow-hidden text-white" aria-labelledby="hero-h" data-intro={demoAthletes.length ? "play" : undefined}>
        <div className="hero-art" aria-hidden="true">
          {/* living world map: lights up fans and athletes and draws the order between them, following the demo */}
          <HeroField />
          {/* intro: a darkness layer that fades away in three slow steps + a soft violet bloom (opacity-only, composited) */}
          <span className="hero-dark" />
          <span className="hero-bloom" />
        </div>
        {demoAthletes.length ? (
          <TryOrderHero athletes={demoAthletes} labels={tryL} locale={locale} />
        ) : <div className="relative max-w-7xl mx-auto px-4 pt-12 pb-20 md:pt-16 md:pb-28 lg:pb-32 lg:min-h-[32rem] flex items-center">
          <div className="max-w-xl">
            <p className="text-xs md:text-sm font-semibold uppercase tracking-[0.18em] text-white/70 rtl:tracking-normal">{h.kicker}</p>
            <h1 id="hero-h" className="mt-3 text-[clamp(2.25rem,5.2vw,4rem)] font-extrabold leading-[1.04] tracking-tight max-w-[16ch] text-balance">
              {titleHead && <>{titleHead} </>}<span className="text-[#b9a6ff]">{titleTail}</span>
            </h1>
            <p className="mt-5 text-base md:text-lg text-white/80 max-w-[46ch]">{lead ? L(lead.subtitle, locale) : ""}</p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href={lead ? p(lead.href) : p("/athletes")} className="hero-btn hero-btn--primary">{lead ? L(lead.cta, locale) : h.store.seeAll}<Arrow /></Link>
              <Link href={p("/page/how-it-works")} className="hero-btn hero-btn--ghost">{h.how}</Link>
            </div>
          </div>
        </div>}
        {/* logo intro: plays over the demo first, then fades into it */}
        {demoAthletes.length ? <HeroIntro src="/video/athlency-logo-intro.mp4" skip={{ tr: "Geç", en: "Skip", ar: "تخطٍّ" }[locale] ?? "Skip"} /> : null}
      </section>

      {/* 2-3 · The hero's four service types as filters + the fan storefront; signed-in picks sit right under the type cards */}
      <Storefront
        products={store}
        sports={storeSports}
        labels={storeLabels}
        base={`/${locale}`}
        afterTypes={
          user && role === "CUSTOMER" ? <CustomerPicks user={user} h={ht} cards={fanCardsAll} l={storeLabels} />
          : user && role === "CORPORATE" ? <CorporatePicks user={user} locale={locale} h={ht} cards={corpCards} l={storeLabels} />
          : null
        }
      />
      {/* 4 · Featured athletes, laid out like a magazine spread: one athlete large, the next ones as a ruled list */}
      <section className="zone zone-violet mt-20 md:mt-28" aria-labelledby="feat-h">
        <Pitch />
        <div className="relative max-w-7xl mx-auto px-4 py-16 md:py-24">
          <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_auto] lg:items-end mb-8 md:mb-10">
            <div>
              <h2 id="feat-h" className="h-display text-white">{h.featH}</h2>
              <p className="mt-4 text-white/80 md:text-lg max-w-[48ch]">{h.featP}</p>
            </div>
            <Link href={p("/athletes")} className="zone-btn justify-self-start">{h.seeAthletes}<Arrow /></Link>
          </div>
          <ul className="flex flex-wrap gap-2 mb-10" aria-label={h.bySport}>
            {liveSports.map((s) => (
              <li key={s.slug}><Link href={p(`/athletes?sport=${s.slug}`)} className="sport-pill">{s.name}</Link></li>
            ))}
          </ul>
          <div className="grid gap-10 lg:gap-14 grid-cols-[minmax(0,1fr)] lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)] items-start">
            {star && (
              <article className="feat-star">
                <Link href={p(`/athlete/${star.slug}`)} className="feat-star__cover group" aria-label={star.name}>
                  <CollectorCover name={star.name} image={star.images[0] ?? ""} sport={star.sports[0]?.slug ?? ""} sportLabel={star.sports.map((s) => s.name).join(" · ")} kind={star.kind} size="lg" className="aspect-[5/4]" />
                </Link>
                <p className="mt-5 text-white/80 max-w-[52ch]">{star.short}</p>
                {starServices.length > 0 && (
                  <ul className="feat-services mt-5">
                    {starServices.map((x) => (
                      <li key={x.id}><Link href={x.href} className="feat-services__row"><span className="min-w-0 truncate">{x.name}</span><span className="feat-num">{x.price ?? t.onRequest}</span><Arrow /></Link></li>
                    ))}
                  </ul>
                )}
              </article>
            )}
            <ul className="feat-list" aria-label={h.featH}>
              {others.slice(0, 6).map((a) => (
                <li key={a.id}>
                  <Link href={p(`/athlete/${a.slug}`)} className="feat-row">
                    <CollectorCover name={a.name} image={a.images[0] ?? ""} sport={a.sports[0]?.slug ?? ""} kind={a.kind} size="sm" className="feat-row__thumb" />
                    <span className="min-w-0 flex-1">
                      <span className="block font-bold text-lg leading-tight truncate">{a.name}</span>
                      <span className="block text-sm text-white/70 truncate">{a.sports.map((s) => s.name).join(" · ")} · {a.count} {t.nServices}</span>
                    </span>
                    <span className="feat-num shrink-0 text-end">{a.minPrice != null ? <><span className="block text-xs font-medium text-white/60">{t.from}</span>{formatMoney(a.minPrice, currency, locale)}</> : t.onRequest}</span>
                    <span className="feat-row__go" aria-hidden="true"><Arrow /></span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* 5 · Campaign: an admin photo when there is one, otherwise a fan of real athletes' collector cards */}
      {campaigns.map((b) => {
        const photo = /^(https?:|\/)/.test(b.image);
        return (
          <section key={b.id} className="zone" aria-label={L(b.title, locale)}>
            <Link href={p(b.href)} className={`camp group ${photo ? "" : "camp--cards"}`}>
              {photo && <><div className="absolute inset-0"><Portrait name={L(b.title, locale)} image={b.image} plain className="w-full h-full transition-transform duration-700 ease-out pointer-fine:group-hover:scale-[1.02]" /></div><div className="camp__shade" /></>}
              <div className="relative w-full max-w-7xl mx-auto px-4 py-14 md:py-20 grid gap-12 md:grid-cols-2 items-center">
                <div className="max-w-xl">
                  <h3 className="h-display text-white">{L(b.title, locale)}</h3>
                  <p className="text-white/80 mt-4 md:text-lg">{L(b.subtitle, locale)}</p>
                  <span className="zone-btn mt-7">{L(b.cta, locale)}<Arrow /></span>
                </div>
                {!photo && (
                  <div className="camp-fan" aria-hidden="true">
                    {fanCards.map((a) => (
                      <CollectorCover key={a.id} name={a.name} image={a.images[0] ?? ""} sport={a.sports[0]?.slug ?? ""} sportLabel={a.sports[0]?.name} kind={a.kind} stamp={tryL.types.signed.label} signed className="camp-fan__card" />
                    ))}
                  </div>
                )}
              </div>
            </Link>
          </section>
        );
      })}

      {/* 6 · Corporate: a lavender field of its own for clubs and brands (corporate accounts have it at the top) */}
      <section className="zone zone-lilac" aria-labelledby="corp-h">
        <div className="max-w-7xl mx-auto px-4 py-16 md:py-24 grid gap-10 lg:gap-14 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)] items-center">
          <div>
            <h2 id="corp-h" className="h-display">{h.corp.title}</h2>
            <p className="mt-5 text-[#3d3654] md:text-lg max-w-[52ch]">{h.corp.p}</p>
            <ul className="mt-8 grid sm:grid-cols-2 gap-px rounded-xl overflow-hidden bg-[#c9bdf5] border border-[#c9bdf5]">
              {h.corp.list.map((x) => (
                <li key={x} className="flex items-start gap-3 p-4 bg-[#f1ecff] text-sm font-medium"><span className="text-[var(--brand)] shrink-0"><Icon size={19}><path d="m5 12.5 4.5 4.5L19 7.5" /></Icon></span>{x}</li>
              ))}
            </ul>
            <div className="mt-8 flex flex-wrap items-center gap-3">
              <Link href={corp ? p("/corporate") : p("/register/corporate")} className="ink-btn">{corp ? h.corp.ctaCorp : h.corp.cta}<Arrow /></Link>
              {clubCount > 0 && <Link href={p("/services?category=CLUB")} className="corp-link">{h.corp.club} <span className="text-[#5e5872] font-normal">({clubCount})</span></Link>}
              {projCount > 0 && <Link href={p("/services?category=PROJECTS")} className="corp-link">{h.corp.projects} <span className="text-[#5e5872] font-normal">({projCount})</span></Link>}
            </div>
          </div>
          <div className="corp-photo">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/img/pages/corporate.jpg" alt="" width={720} height={540} loading="lazy" decoding="async" />
          </div>
        </div>
      </section>

      {/* 7 · FAQ + assurance (replaces "how it works": the hero already shows the three steps) */}
      <section className="max-w-7xl mx-auto px-4 py-16 md:py-24 grid gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.5fr)] lg:gap-16" aria-labelledby="faq-h">
        <div>
          <h2 id="faq-h" className="h-display">{h.faqH}</h2>
          <p className="mt-4 text-[var(--muted)]">{h.faqP} <Link href={p("/page/contact")} className="font-semibold text-[var(--brand)] underline underline-offset-4 decoration-[#c9bdf5] hover:decoration-[var(--brand)]">{h.contact}</Link></p>
          <ul className="mt-8 grid gap-3 text-sm font-medium" aria-label={t.securePay}>
            {h.trust.map((w, i) => (
              <li key={w} className="flex items-center gap-3"><span className="grid place-items-center w-10 h-10 rounded-xl bg-[var(--brand)] text-white shrink-0"><Icon size={19}>{TRUST_ICONS[i]}</Icon></span>{w}</li>
            ))}
          </ul>
        </div>
        <div className="faq">
          {h.faq.map(([q, a]) => (
            <details key={q} name="home-faq">
              <summary><span>{q}</span><span className="faq__plus" aria-hidden="true" /></summary>
              <p>{a}</p>
            </details>
          ))}
        </div>
      </section>

      {/* 8 · Closing band: back to the hero's night, the brand line at full size */}
      <section className="zone end-band" aria-labelledby="end-h">
        <Pitch />
        <div className="relative max-w-7xl mx-auto px-4 py-20 md:py-28">
          <h2 id="end-h" className="h-display h-display--xl text-white ">{h.end.title} <span className="block text-[#b9a6ff]">{h.end.hi}</span></h2>
          <div className="mt-8 flex flex-col md:flex-row md:items-center gap-6 md:justify-between">
            <p className="text-white/75 md:text-lg">{h.end.p}</p>
            <div className="flex flex-wrap gap-3">
              <Link href={p("/athletes")} className="hero-btn hero-btn--primary">{h.end.cta}<Arrow /></Link>
              <Link href={corp ? p("/corporate") : p("/register/corporate")} className="hero-btn hero-btn--ghost">{h.end.corp}</Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
