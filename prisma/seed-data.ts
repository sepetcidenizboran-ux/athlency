/*
  The demo catalogue — service templates, athletes and clubs, sports — shared by prisma/seed.ts (a fresh database)
  and prisma/sync-data.ts (brings an existing database up to date on every `npm run dev`).
  Edit athletes and services HERE; both scripts pick the change up.
*/
import { athletePlaceholder } from "../src/lib/covers";
import { titleCaseJSON } from "../src/lib/titlecase";
import { CVS } from "./seed-cv";

export const J = (tr: string, en: string, ar: string) => JSON.stringify({ tr, en, ar });

export type Tpl = { cat: string; tr: string; en: string; ar: string; try: number; model: "FIXED" | "DEPOSIT" | "SPECIAL"; dep?: number; days?: number; date?: boolean };
export const T: Record<string, Tpl> = {
  "signed-jersey": { cat: "PRODUCTS", tr: "Dijital imzalı forma görseli", en: "Digitally signed jersey artwork", ar: "صورة قميص موقّعة رقمياً", try: 6000, model: "FIXED", days: 14 },
  "signed-ball": { cat: "PRODUCTS", tr: "Dijital imzalı fotoğraf", en: "Digitally signed photo", ar: "صورة موقّعة رقمياً", try: 3500, model: "FIXED", days: 14 },
  "match-worn-jersey": { cat: "PRODUCTS", tr: "Sınırlı seri dijital koleksiyon kartı", en: "Limited digital collector card", ar: "بطاقة مقتنيات رقمية (إصدار محدود)", try: 25000, model: "FIXED", days: 21 },
  "collector-bundle": { cat: "PRODUCTS", tr: "Dijital koleksiyoner paketi", en: "Digital collector bundle", ar: "باقة مقتنيات رقمية", try: 12000, model: "FIXED", days: 21 },
  "greeting-video": { cat: "DIGITAL", tr: "Kişiye özel selam videosu", en: "Personalized greeting video", ar: "فيديو تحية مخصّص", try: 2500, model: "FIXED", days: 5 },
  "ig-story": { cat: "DIGITAL", tr: "Instagram Story (15 sn)", en: "Instagram Story (15s)", ar: "ستوري إنستغرام (15 ثانية)", try: 12000, model: "FIXED", days: 5, date: true },
  "ig-post": { cat: "DIGITAL", tr: "Instagram gönderisi (foto/video)", en: "Instagram post (photo/video)", ar: "منشور إنستغرام (صورة/فيديو)", try: 20000, model: "FIXED", days: 7, date: true },
  "reels": { cat: "DIGITAL", tr: "Reels / TikTok videosu", en: "Reels / TikTok video", ar: "فيديو ريلز / تيك توك", try: 30000, model: "FIXED", days: 10, date: true },
  "live-stream": { cat: "DIGITAL", tr: "Canlı yayın katılımı", en: "Live stream appearance", ar: "ظهور في بث مباشر", try: 60000, model: "FIXED", days: 14, date: true },
  "qa-video": { cat: "DIGITAL", tr: "Sporcu soru-cevap videosu", en: "Athlete Q&A video", ar: "فيديو أسئلة وأجوبة", try: 15000, model: "FIXED", days: 10 },
  "meet-greet": { cat: "APPEARANCES", tr: "Hayran buluşması (Meet & Greet)", en: "Fan Meet & Greet", ar: "لقاء المعجبين", try: 0, model: "SPECIAL", date: true },
  "talk-panel": { cat: "APPEARANCES", tr: "Konuşma / panel katılımı", en: "Talk / panel appearance", ar: "حضور محاضرة / ندوة", try: 0, model: "SPECIAL", date: true },
  "private-training": { cat: "APPEARANCES", tr: "Özel antrenman seansı", en: "Private training session", ar: "جلسة تدريب خاصة", try: 0, model: "SPECIAL", date: true },
  "launch-attendance": { cat: "APPEARANCES", tr: "Lansman / açılış katılımı", en: "Launch / opening attendance", ar: "حضور حفل إطلاق / افتتاح", try: 0, model: "SPECIAL", date: true },
  "team-promo-video": { cat: "CLUB", tr: "Takım tanıtım videosu", en: "Team promo video", ar: "فيديو ترويجي للفريق", try: 90000, model: "FIXED", days: 21 },
  "vip-matchday": { cat: "CLUB", tr: "VIP maç günü deneyimi", en: "VIP matchday experience", ar: "تجربة VIP ليوم المباراة", try: 35000, model: "FIXED", days: 30, date: true },
  "academy-camp": { cat: "CLUB", tr: "Akademi antrenman kampı", en: "Academy training camp", ar: "معسكر تدريب الأكاديمية", try: 80000, model: "FIXED", days: 45, date: true },
  "corp-vip": { cat: "CLUB", tr: "Kurumsal VIP & networking paketi", en: "Corporate VIP & networking package", ar: "باقة VIP وتواصل للشركات", try: 200000, model: "FIXED", days: 30, date: true },
  "ambassadorship": { cat: "PROJECTS", tr: "Süreli marka elçiliği", en: "Fixed-term brand ambassadorship", ar: "سفارة علامة لمدة محددة", try: 0, model: "SPECIAL" },
  "csr-project": { cat: "PROJECTS", tr: "Sosyal sorumluluk projesi", en: "CSR project", ar: "مشروع مسؤولية مجتمعية", try: 0, model: "SPECIAL" },
  "motivational-speaking": { cat: "PROJECTS", tr: "Kurumsal motivasyon konuşması", en: "Corporate motivational speaking", ar: "محاضرة تحفيزية للشركات", try: 100000, model: "FIXED", days: 30, date: true },
  "giveaway": { cat: "PROJECTS", tr: "Çekiliş / yarışma", en: "Giveaway / contest", ar: "سحب / مسابقة", try: 40000, model: "FIXED", days: 14 },
};
export const DESC: Record<string, [string, string, string]> = {
  PRODUCTS: ["Sporcu tarafından dijital olarak imzalanır; orijinallik sertifikası e-posta ile iletilir. Kargo yoktur.", "Digitally signed by the athlete; a certificate of authenticity is delivered by email. Nothing is shipped.", "موقّع رقمياً من اللاعب مع شهادة أصالة تُرسل بالبريد الإلكتروني. لا يوجد شحن."],
  DIGITAL: ["Sporcunun kendi hesabından, markanıza veya sevdiklerinize özel içerik.", "Custom content published or recorded by the athlete for you, your brand or someone you love.", "محتوى مخصّص من اللاعب لك أو لعلامتك أو لمن تحب."],
  APPEARANCES: ["Sporcu ile birebir deneyim; tarih ve detaylar onay sonrası netleşir.", "A one-of-a-kind experience with the athlete; date and logistics are confirmed after approval.", "تجربة فريدة مع اللاعب؛ يُحدَّد الموعد والتفاصيل بعد الموافقة."],
  CLUB: ["Kulüp ve sporcu iş birliğiyle hazırlanan hizmet.", "A service delivered jointly by the club and its athletes.", "خدمة تُقدَّم بالتعاون بين النادي ولاعبيه."],
  PROJECTS: ["Kapsamı birlikte belirlenen uzun soluklu iş birliği.", "A tailored, longer-term collaboration scoped together.", "تعاون مخصّص طويل الأمد يُحدَّد نطاقه معاً."],
};

export type VSpec = [string, number?, { market?: string; audience?: string }?];
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export const vendors: any[] = [
  { slug: "gizem-orge", name: "Gizem Örge", kind: "ATHLETE", sports: ["volleyball"], featured: true, rank: 100, aud: "BOTH", accent: ["#4310bd", "#0f1117"], photo: "/img/athletes/gizem-orge.jpg",
    short: J("Milli voleybolcu, libero.", "National team volleyball player, libero.", "لاعبة كرة طائرة في المنتخب الوطني، ليبرو."),
    long: J("Savunmadaki güveni ve sosyal medyadaki samimi dili ile geniş bir kitleye ulaşan milli libero. Marka iş birlikleri, selam videoları ve dijital imzalı içerikler için resmi kanal.", "A national-team libero known for her steady defence and a warm, engaged social following. The official channel for brand collaborations, personalised videos and digitally signed content.", "ليبرو المنتخب الوطني، معروفة بثباتها الدفاعي وحضورها الدافئ على مواقع التواصل. القناة الرسمية للتعاون مع العلامات التجارية والفيديوهات المخصصة والمحتوى الموقّع رقميًا."),
    v: [["signed-jersey"], ["signed-ball"], ["greeting-video"], ["ig-story"], ["ig-post"], ["reels"], ["live-stream"], ["meet-greet"], ["qa-video"], ["motivational-speaking", 1, { audience: "BOTH" }], ["talk-panel"], ["ambassadorship", 1, { audience: "B2B" }]] },
  { slug: "baris-alper", name: "Barış Alper Yılmaz", kind: "ATHLETE", sports: ["football"], featured: true, rank: 96, aud: "BOTH", accent: ["#6d3df0", "#1a0a52"], photo: "/img/athletes/baris-alper.jpg",
    short: J("Süper Lig forveti, güçlü ve hızlı.", "Top-flight forward — fast and powerful.", "مهاجم في الدوري الممتاز — سريع وقوي."),
    long: J("Taraftarın sevdiği enerjik oyun tarzıyla öne çıkan forvet. İmzalı ürünler, sosyal medya içerikleri ve özel buluşmalar.", "A crowd-favourite forward known for relentless energy. Signed items, social content and private meet-ups.", "مهاجم محبوب لدى الجماهير بأسلوبه الحيوي. قطع موقّعة ومحتوى اجتماعي ولقاءات خاصة."),
    v: [["signed-jersey", 1.6], ["match-worn-jersey", 1.8], ["signed-ball", 1.4], ["greeting-video", 1.6], ["ig-story", 2], ["reels", 2], ["meet-greet", 1.5], ["private-training"], ["launch-attendance"], ["giveaway", 1.2]] },
  { slug: "eda-erdem", name: "Eda Erdem", kind: "ATHLETE", sports: ["volleyball"], featured: true, rank: 88, aud: "B2C", accent: ["#3b5bdb", "#14213d"], photo: "/img/athletes/eda-erdem.jpg",
    short: J("Milli voleybolcu, orta oyuncu.", "National team volleyball player, middle blocker.", "لاعبة كرة طائرة في المنتخب الوطني، لاعبة وسط."),
    long: J("Filenin Sultanları'nın deneyimli orta oyuncusu. Selam videoları, dijital imzalı içerikler, gençlere yönelik antrenmanlar ve içerik hizmetleri.", "The experienced middle blocker of Türkiye's national team. Personal videos, digitally signed content, youth coaching sessions and content services.", "لاعبة الوسط المخضرمة في منتخب تركيا. فيديوهات شخصية ومحتوى موقّع رقميًا وتدريبات للشباب وخدمات محتوى."),
    v: [["signed-jersey", 0.8], ["signed-ball", 0.8], ["greeting-video", 0.8], ["ig-story", 0.7], ["reels", 0.8], ["private-training", 0.7], ["qa-video", 0.7]] },
  { slug: "alperen-sengun", name: "Alperen Şengün", kind: "ATHLETE", sports: ["basketball"], featured: true, rank: 80, aud: "BOTH", accent: ["#7c3aed", "#2e1065"], photo: "/img/athletes/alperen-sengun.jpg",
    short: J("NBA'de oynayan milli basketbolcu, pivot.", "National team basketball player in the NBA, center.", "لاعب كرة سلة في المنتخب الوطني ودوري NBA، لاعب ارتكاز."),
    long: J("Pas görüşü ve pota altındaki yaratıcılığıyla NBA'de öne çıkan milli pivot. Selam videoları, dijital imzalı içerikler, kurumsal konuşmalar ve atölyeler.", "A national-team center who stands out in the NBA for his passing vision and creativity in the post. Personal videos, digitally signed content, corporate talks and clinics.", "لاعب ارتكاز في المنتخب الوطني يتألق في NBA برؤيته للتمرير وإبداعه تحت السلة. فيديوهات شخصية ومحتوى موقّع رقميًا ومحاضرات وورش للشركات."),
    v: [["signed-jersey", 0.9], ["greeting-video", 0.7], ["ig-post", 0.8], ["private-training", 0.8], ["motivational-speaking", 0.9, { audience: "BOTH" }], ["talk-panel"]] },
  { slug: "kenan-yildiz", name: "Kenan Yıldız", kind: "ATHLETE", sports: ["football"], featured: true, rank: 75, aud: "B2C", accent: ["#2f4bd0", "#0f1117"], photo: "/img/athletes/kenan-yildiz.jpg",
    short: J("Milli futbolcu, kanat oyuncusu.", "National team footballer, winger.", "لاعب كرة قدم في المنتخب الوطني، جناح."),
    long: J("Avrupa'nın üst düzey liglerinde forma giyen genç milli yıldız. Selam videoları, dijital imzalı içerikler ve sosyal medya paylaşımları.", "A young national-team star playing in one of Europe's top leagues. Personal videos, digitally signed content and social media posts.", "نجم شاب في المنتخب الوطني يلعب في أحد أقوى الدوريات الأوروبية. فيديوهات شخصية ومحتوى موقّع رقميًا ومنشورات على مواقع التواصل."),
    v: [["signed-jersey", 1, { market: "GLOBAL" }], ["greeting-video", 1, { market: "GLOBAL" }], ["ig-story", 1, { market: "GLOBAL" }], ["reels", 1, { market: "GLOBAL" }], ["live-stream", 1, { market: "GLOBAL" }], ["meet-greet", 1, { market: "GLOBAL" }]] },
  { slug: "zeynep-sonmez", name: "Zeynep Sönmez", kind: "ATHLETE", sports: ["tennis"], featured: false, rank: 60, aud: "B2C", accent: ["#a24df0", "#3b0a7a"], photo: "/img/athletes/zeynep-sonmez.jpg",
    short: J("WTA'da oynayan milli tenisçi.", "National team tennis player on the WTA tour.", "لاعبة تنس في المنتخب الوطني وجولة WTA."),
    long: J("WTA turnuvalarında Türkiye'yi temsil eden milli tenisçi. Selam videoları, dijital imzalı içerikler ve özel dersler.", "A national-team player representing Türkiye on the WTA tour. Personal videos, digitally signed content and private lessons.", "لاعبة تمثّل تركيا في بطولات WTA. فيديوهات شخصية ومحتوى موقّع رقميًا ودروس خاصة."),
    v: [["signed-ball", 0.9], ["greeting-video", 0.9], ["ig-story", 0.8], ["private-training", 1, { market: "GLOBAL" }]] },
  { slug: "anatolia-fc", name: "Anatolia FC", kind: "CLUB", sports: ["football"], featured: true, rank: 85, aud: "BOTH", accent: ["#340a93", "#0f1117"],
    short: J("Anadolu merkezli profesyonel futbol kulübü.", "Anatolia-based professional football club.", "نادي كرة قدم محترف مقره الأناضول."),
    long: J("VIP maç günü, akademi kampları ve marka ortaklıkları sunan kulüp.", "A club offering VIP matchdays, academy camps and brand partnerships.", "نادٍ يقدّم ضيافة يوم المباراة ومعسكرات الأكاديمية وشراكات العلامات."),
    v: [["vip-matchday"], ["academy-camp"], ["team-promo-video"], ["corp-vip", 1, { audience: "B2B" }], ["signed-jersey", 1.2], ["csr-project", 1, { audience: "BOTH" }]] },
  { slug: "bosphorus-vc", name: "Bosphorus Volleyball Club", kind: "CLUB", sports: ["volleyball"], featured: false, rank: 65, aud: "BOTH", accent: ["#5b7cfa", "#1e1b6b"],
    short: J("İstanbul voleybol kulübü.", "Istanbul volleyball club.", "نادي كرة طائرة في إسطنبول."),
    long: J("Kulüp tanıtım içerikleri, maç günü deneyimleri ve gençlik kampları.", "Club promo content, matchday experiences and youth camps.", "محتوى ترويجي للنادي وتجارب يوم المباراة ومعسكرات الشباب."),
    v: [["vip-matchday", 0.5], ["team-promo-video", 0.7], ["academy-camp", 0.6], ["giveaway", 0.8]] },
  { slug: "ece-yildiz", name: "Ece Yıldız", kind: "ATHLETE", sports: ["swimming"], featured: false, rank: 58, aud: "BOTH", accent: ["#3b5bdb", "#14213d"],
    short: J("Milli yüzücü, serbest stil.", "National freestyle swimmer.", "سبّاحة منتخب، أسلوب حر."),
    long: J("Uluslararası yarışlarda ülkesini temsil eden yüzücü. Dijital içerikler ve antrenman seansları.", "A swimmer who represents her country in international meets. Digital content and training sessions.", "سبّاحة تمثّل بلدها في البطولات الدولية. محتوى رقمي وجلسات تدريب."),
    v: [["signed-ball", 0.8], ["greeting-video", 0.8], ["ig-story", 0.7], ["qa-video", 0.7], ["private-training", 0.8]] },
  { slug: "kerem-aydin", name: "Kerem Aydın", kind: "ATHLETE", sports: ["boxing"], featured: false, rank: 56, aud: "BOTH", accent: ["#6d3df0", "#1a0a52"],
    short: J("Profesyonel boksör, hafif sıklet.", "Professional boxer, lightweight.", "ملاكم محترف، وزن خفيف."),
    long: J("Ringde disiplini ve sosyal medyadaki motivasyon içerikleriyle tanınan boksör. Selam videoları ve özel antrenmanlar.", "A boxer known for ring discipline and motivational content. Greeting videos and private training.", "ملاكم معروف بانضباطه ومحتواه التحفيزي. فيديوهات تحية وتدريب خاص."),
    v: [["signed-jersey", 1], ["greeting-video", 1.1], ["reels", 1.2], ["meet-greet", 1], ["private-training", 1.2]] },
  { slug: "selin-tunc", name: "Selin Tunç", kind: "ATHLETE", sports: ["handball"], featured: false, rank: 54, aud: "B2C", accent: ["#7c3aed", "#2e1065"],
    short: J("Hentbol milli takım kalecisi.", "Handball national-team goalkeeper.", "حارسة مرمى منتخب كرة اليد."),
    long: J("Milli takımın kalecisi. Gençlere yönelik içerikler ve dijital imzalı ürünler.", "The national team's goalkeeper. Youth-focused content and digitally signed items.", "حارسة مرمى المنتخب. محتوى للشباب وقطع موقّعة رقمياً."),
    v: [["signed-jersey", 0.7], ["greeting-video", 0.7], ["ig-story", 0.6], ["qa-video", 0.6]] },
  { slug: "onur-kara", name: "Onur Kara", kind: "ATHLETE", sports: ["wrestling"], featured: false, rank: 52, aud: "B2C", accent: ["#4310bd", "#0f1117"],
    short: J("Dünya şampiyonası madalyalı güreşçi.", "World-championship medallist wrestler.", "مصارع حائز على ميدالية في بطولة العالم."),
    long: J("Dünya şampiyonasında madalya kazanmış güreşçi. Motivasyon konuşmaları ve dijital içerikler.", "A world-championship medallist. Motivational talks and digital content.", "مصارع حائز على ميدالية في بطولة العالم. محاضرات تحفيزية ومحتوى رقمي."),
    v: [["signed-ball", 0.8], ["greeting-video", 0.8], ["ig-post", 0.7], ["motivational-speaking", 0.8, { audience: "BOTH" }]] },
  { slug: "mert-demir", name: "Mert Demir", kind: "ATHLETE", sports: ["athletics"], featured: false, rank: 50, aud: "B2B", accent: ["#64748b", "#0f1117"],
    short: J("Milli atlet — yalnızca kurumsal paketler.", "National athlete — corporate packages only.", "عدّاء دولي — باقات للشركات فقط."),
    long: J("Kurumsal etkinlikler, motivasyon konuşmaları ve marka elçiliği için özel olarak sunulur.", "Offered exclusively for corporate events, keynotes and ambassadorships.", "يُقدَّم حصرياً للفعاليات والمحاضرات وسفارة العلامة للشركات."),
    v: [["motivational-speaking", 1.2, { audience: "B2B" }], ["launch-attendance", 1, { audience: "B2B" }], ["ambassadorship", 1, { audience: "B2B" }], ["ig-post", 1, { audience: "B2B" }]] },
];

// [slug, icon, tr, en, ar]; the order here is the order on the site
export const SPORTS = [
  ["football", "⚽", "Futbol", "Football", "كرة القدم"], ["volleyball", "🏐", "Voleybol", "Volleyball", "كرة الطائرة"],
  ["basketball", "🏀", "Basketbol", "Basketball", "كرة السلة"], ["tennis", "🎾", "Tenis", "Tennis", "التنس"],
  ["athletics", "🏃", "Atletizm", "Athletics", "ألعاب القوى"], ["swimming", "🏊", "Yüzme", "Swimming", "السباحة"],
  ["boxing", "🥊", "Boks", "Boxing", "الملاكمة"], ["motorsport", "🏎️", "Motor Sporları", "Motorsport", "رياضة المحركات"],
  ["handball", "🤾", "Hentbol", "Handball", "كرة اليد"], ["wrestling", "🤼", "Güreş", "Wrestling", "المصارعة"],
  ["taekwondo", "🥋", "Tekvando", "Taekwondo", "التايكوندو"], ["cycling", "🚴", "Bisiklet", "Cycling", "ركوب الدراجات"],
  ["gymnastics", "🤸", "Jimnastik", "Gymnastics", "الجمباز"], ["golf", "⛳", "Golf", "Golf", "الغولف"],
  ["esports", "🎮", "E-Spor", "Esports", "الرياضات الإلكترونية"], ["weightlifting", "🏋️", "Halter", "Weightlifting", "رفع الأثقال"],
  ["table-tennis", "🏓", "Masa Tenisi", "Table Tennis", "تنس الطاولة"], ["skiing", "⛷️", "Kayak", "Skiing", "التزلج"],
] as const;

// one vendor row as the seed creates it (sportId: sport slug → database id)
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export const vendorData = (v: any, sportId: Record<string, string>) => ({
  slug: v.slug, name: v.name, kind: v.kind, shortDesc: v.short, longDesc: v.long, accent: v.accent[0],
  images: JSON.stringify([v.photo ?? athletePlaceholder(v.kind, v.sports), `${v.accent[1]}|${v.accent[0]}`, `${v.accent[0]}|#0b0b0f`]),
  featured: v.featured, rankScore: v.rank, audience: v.aud,
  cv: CVS[v.slug] ? JSON.stringify(CVS[v.slug]) : null,
  sports: { create: v.sports.map((s: string) => ({ sportId: sportId[s] })) },
});

// one service row of a vendor, from its [template, price multiplier, options] entry
export const variantData = (vendorId: string, [key, mult = 1, o = {}]: VSpec) => {
  const t = T[key];
  const tryP = t.model === "SPECIAL" ? null : Math.round((t.try * mult) / 100) * 100;
  const usdP = tryP == null ? null : Math.max(5, Math.round(tryP / 38 / 5) * 5);
  const d = DESC[t.cat];
  return {
    vendorId, slug: key, category: t.cat, name: titleCaseJSON(J(t.tr, t.en, t.ar)), description: J(d[0], d[1], d[2]),
    pricingModel: t.model, priceTRY: o.market === "GLOBAL" ? null : tryP, priceUSD: o.market === "TR" ? null : usdP,
    depositPct: t.dep ?? null, market: o.market ?? "BOTH", audience: o.audience ?? "B2C",
    turnaroundDays: t.days ?? null, needsPreferredDate: !!t.date, athleteConfirmRequired: true,
    productionCostIncluded: t.cat !== "APPEARANCES",
    contractTerms: t.cat === "PRODUCTS" || t.cat === "DIGITAL" ? J("İçerik ticari kullanım hakkı içermez; ayrı lisans gerekir.", "Content is licensed for the stated use only; commercial reuse needs a separate licence.", "المحتوى مرخّص للاستخدام المذكور فقط؛ إعادة الاستخدام التجاري تتطلب ترخيصاً منفصلاً.") : null,
    salesCount: Math.floor(Math.random() * 40),
  };
};

// demo logins (password in plain text on purpose: local test accounts only). seed.ts and sync-data.ts both create them.
export type DemoLogin = {
  email: string; password: string; fullName: string; role: "ADMIN" | "CUSTOMER" | "CORPORATE" | "ATHLETE" | "CLUB";
  corpStatus?: "APPROVED" | "PENDING";
  corporate?: { companyName: string; taxNumber: string; billingAddress: string; contactPhone?: string };
  vendor?: string; // slug of the athlete/club profile this account manages
};
export const DEMO_LOGINS: DemoLogin[] = [
  { email: "admin@athlency.test", password: "Admin123!", fullName: "Athlency Admin", role: "ADMIN" },
  { email: "customer@athlency.test", password: "Customer123!", fullName: "Ayşe Demo", role: "CUSTOMER" },
  { email: "corp@athlency.test", password: "Corp12345!", fullName: "Can Kurumsal", role: "CORPORATE", corpStatus: "APPROVED",
    corporate: { companyName: "Demo Holding A.Ş.", taxNumber: "1234567890", billingAddress: "Levent, İstanbul, Türkiye", contactPhone: "+90 212 000 00 00" } },
  { email: "pending@athlency.test", password: "Corp12345!", fullName: "Pınar Bekleyen", role: "CORPORATE", corpStatus: "PENDING",
    corporate: { companyName: "Yeni Ajans Ltd.", taxNumber: "9876543210", billingAddress: "Kadıköy, İstanbul, Türkiye" } },
  { email: "athlete@athlency.test", password: "Sporcu123!", fullName: "Eda Erdem", role: "ATHLETE", vendor: "eda-erdem" },
  { email: "club@athlency.test", password: "Kulup123!", fullName: "Anatolia FC Yetkilisi", role: "CLUB", vendor: "anatolia-fc" },
];
