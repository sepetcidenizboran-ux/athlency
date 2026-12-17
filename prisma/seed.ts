import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";
import { athletePlaceholder } from "../src/lib/covers";
const db = new PrismaClient();
const J = (tr: string, en: string, ar: string) => JSON.stringify({ tr, en, ar });

type Tpl = { cat: string; tr: string; en: string; ar: string; try: number; model: "FIXED" | "DEPOSIT" | "SPECIAL"; dep?: number; days?: number; date?: boolean };
const T: Record<string, Tpl> = {
  "signed-jersey": { cat: "PRODUCTS", tr: "Dijital imzalı forma görseli", en: "Digitally signed jersey artwork", ar: "صورة قميص موقّعة رقمياً", try: 6000, model: "FIXED", days: 14 },
  "signed-ball": { cat: "PRODUCTS", tr: "Dijital imzalı fotoğraf", en: "Digitally signed photo", ar: "صورة موقّعة رقمياً", try: 3500, model: "FIXED", days: 14 },
  "match-worn-jersey": { cat: "PRODUCTS", tr: "Sınırlı seri dijital koleksiyon kartı", en: "Limited digital collector card", ar: "بطاقة مقتنيات رقمية (إصدار محدود)", try: 25000, model: "DEPOSIT", dep: 20, days: 21 },
  "collector-bundle": { cat: "PRODUCTS", tr: "Dijital koleksiyoner paketi", en: "Digital collector bundle", ar: "باقة مقتنيات رقمية", try: 12000, model: "FIXED", days: 21 },
  "greeting-video": { cat: "DIGITAL", tr: "Kişiye özel selam videosu", en: "Personalized greeting video", ar: "فيديو تحية مخصّص", try: 2500, model: "FIXED", days: 5 },
  "ig-story": { cat: "DIGITAL", tr: "Instagram Story (15 sn)", en: "Instagram Story (15s)", ar: "ستوري إنستغرام (15 ثانية)", try: 12000, model: "FIXED", days: 5, date: true },
  "ig-post": { cat: "DIGITAL", tr: "Instagram gönderisi (foto/video)", en: "Instagram post (photo/video)", ar: "منشور إنستغرام (صورة/فيديو)", try: 20000, model: "FIXED", days: 7, date: true },
  "reels": { cat: "DIGITAL", tr: "Reels / TikTok videosu", en: "Reels / TikTok video", ar: "فيديو ريلز / تيك توك", try: 30000, model: "FIXED", days: 10, date: true },
  "live-stream": { cat: "DIGITAL", tr: "Canlı yayın katılımı", en: "Live stream appearance", ar: "ظهور في بث مباشر", try: 60000, model: "DEPOSIT", dep: 30, days: 14, date: true },
  "qa-video": { cat: "DIGITAL", tr: "Sporcu soru-cevap videosu", en: "Athlete Q&A video", ar: "فيديو أسئلة وأجوبة", try: 15000, model: "FIXED", days: 10 },
  "meet-greet": { cat: "APPEARANCES", tr: "Hayran buluşması (Meet & Greet)", en: "Fan Meet & Greet", ar: "لقاء المعجبين", try: 40000, model: "DEPOSIT", dep: 20, days: 30, date: true },
  "talk-panel": { cat: "APPEARANCES", tr: "Konuşma / panel katılımı", en: "Talk / panel appearance", ar: "حضور محاضرة / ندوة", try: 0, model: "SPECIAL", date: true },
  "private-training": { cat: "APPEARANCES", tr: "Özel antrenman seansı", en: "Private training session", ar: "جلسة تدريب خاصة", try: 55000, model: "DEPOSIT", dep: 15, days: 30, date: true },
  "launch-attendance": { cat: "APPEARANCES", tr: "Lansman / açılış katılımı", en: "Launch / opening attendance", ar: "حضور حفل إطلاق / افتتاح", try: 0, model: "SPECIAL", date: true },
  "team-promo-video": { cat: "CLUB", tr: "Takım tanıtım videosu", en: "Team promo video", ar: "فيديو ترويجي للفريق", try: 90000, model: "DEPOSIT", dep: 20, days: 21 },
  "vip-matchday": { cat: "CLUB", tr: "VIP maç günü deneyimi", en: "VIP matchday experience", ar: "تجربة VIP ليوم المباراة", try: 35000, model: "FIXED", days: 30, date: true },
  "academy-camp": { cat: "CLUB", tr: "Akademi antrenman kampı", en: "Academy training camp", ar: "معسكر تدريب الأكاديمية", try: 80000, model: "DEPOSIT", dep: 30, days: 45, date: true },
  "corp-vip": { cat: "CLUB", tr: "Kurumsal VIP & networking paketi", en: "Corporate VIP & networking package", ar: "باقة VIP وتواصل للشركات", try: 200000, model: "DEPOSIT", dep: 10, days: 30, date: true },
  "ambassadorship": { cat: "PROJECTS", tr: "Süreli marka elçiliği", en: "Fixed-term brand ambassadorship", ar: "سفارة علامة لمدة محددة", try: 0, model: "SPECIAL" },
  "csr-project": { cat: "PROJECTS", tr: "Sosyal sorumluluk projesi", en: "CSR project", ar: "مشروع مسؤولية مجتمعية", try: 0, model: "SPECIAL" },
  "motivational-speaking": { cat: "PROJECTS", tr: "Kurumsal motivasyon konuşması", en: "Corporate motivational speaking", ar: "محاضرة تحفيزية للشركات", try: 100000, model: "DEPOSIT", dep: 25, days: 30, date: true },
  "giveaway": { cat: "PROJECTS", tr: "Çekiliş / yarışma", en: "Giveaway / contest", ar: "سحب / مسابقة", try: 40000, model: "FIXED", days: 14 },
};
const DESC: Record<string, [string, string, string]> = {
  PRODUCTS: ["Sporcu tarafından dijital olarak imzalanır; orijinallik sertifikası e-posta ile iletilir. Kargo yoktur.", "Digitally signed by the athlete; a certificate of authenticity is delivered by email. Nothing is shipped.", "موقّع رقمياً من اللاعب مع شهادة أصالة تُرسل بالبريد الإلكتروني. لا يوجد شحن."],
  DIGITAL: ["Sporcunun kendi hesabından, markanıza veya sevdiklerinize özel içerik.", "Custom content published or recorded by the athlete for you, your brand or someone you love.", "محتوى مخصّص من اللاعب لك أو لعلامتك أو لمن تحب."],
  APPEARANCES: ["Sporcu ile birebir deneyim; tarih ve detaylar onay sonrası netleşir.", "A one-of-a-kind experience with the athlete; date and logistics are confirmed after approval.", "تجربة فريدة مع اللاعب؛ يُحدَّد الموعد والتفاصيل بعد الموافقة."],
  CLUB: ["Kulüp ve sporcu iş birliğiyle hazırlanan hizmet.", "A service delivered jointly by the club and its athletes.", "خدمة تُقدَّم بالتعاون بين النادي ولاعبيه."],
  PROJECTS: ["Kapsamı birlikte belirlenen uzun soluklu iş birliği.", "A tailored, longer-term collaboration scoped together.", "تعاون مخصّص طويل الأمد يُحدَّد نطاقه معاً."],
};

type VSpec = [string, number?, { market?: string; audience?: string }?];
const vendors: any[] = [
  { slug: "gizem-orge", name: "Gizem Örge", kind: "ATHLETE", sports: ["volleyball"], featured: true, rank: 100, aud: "BOTH", accent: ["#4310bd", "#0f1117"], photo: "/img/athletes/gizem-orge.jpg",
    short: J("Milli voleybolcu, libero.", "National team volleyball player, libero.", "لاعبة كرة طائرة في المنتخب الوطني، ليبرو."),
    long: J("Savunmadaki güveni ve sosyal medyadaki samimi dili ile geniş bir kitleye ulaşan milli libero. Marka iş birlikleri, selam videoları ve dijital imzalı içerikler için resmi kanal.", "A national-team libero known for her steady defence and a warm, engaged social following. The official channel for brand collaborations, personalised videos and digitally signed content.", "ليبرو المنتخب الوطني، معروفة بثباتها الدفاعي وحضورها الدافئ على مواقع التواصل. القناة الرسمية للتعاون مع العلامات التجارية والفيديوهات المخصصة والمحتوى الموقّع رقميًا."),
    v: [["signed-jersey"], ["signed-ball"], ["greeting-video"], ["ig-story"], ["ig-post"], ["reels"], ["live-stream"], ["meet-greet"], ["qa-video"], ["motivational-speaking", 1, { audience: "BOTH" }], ["talk-panel"], ["ambassadorship", 1, { audience: "B2B" }]] },
  { slug: "baris-alper", name: "Barış Alper", kind: "ATHLETE", sports: ["football"], featured: true, rank: 96, aud: "BOTH", accent: ["#6d3df0", "#1a0a52"], photo: "/img/athletes/baris-alper.jpg",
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

async function main() {
  for (const t of ["OrderEvent", "Payment", "Order", "SpecialRequest", "ServiceVariant", "VendorSport", "Vendor", "Sport", "PromoCode", "Banner", "CmsPage", "Subscriber", "PasswordReset", "CorporateProfile", "User"])
    await (db as any)[t[0].toLowerCase() + t.slice(1)].deleteMany();

  const sportsDef = [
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
  const sportId: Record<string, string> = {};
  for (const [i, [slug, icon, tr, en, ar]] of sportsDef.entries()) sportId[slug] = (await db.sport.create({ data: { slug, icon, name: J(tr, en, ar), order: i } })).id;

  for (const v of vendors) {
    const created = await db.vendor.create({
      data: {
        slug: v.slug, name: v.name, kind: v.kind, shortDesc: v.short, longDesc: v.long, accent: v.accent[0],
        images: JSON.stringify([v.photo ?? athletePlaceholder(v.kind, v.sports), `${v.accent[1]}|${v.accent[0]}`, `${v.accent[0]}|#0b0b0f`]),
        featured: v.featured, rankScore: v.rank, audience: v.aud,
        sports: { create: v.sports.map((s: string) => ({ sportId: sportId[s] })) },
      },
    });
    for (const [key, mult = 1, o = {}] of v.v as VSpec[]) {
      const t = T[key];
      const tryP = t.model === "SPECIAL" ? null : Math.round((t.try * mult) / 100) * 100;
      const usdP = tryP == null ? null : Math.max(5, Math.round(tryP / 38 / 5) * 5);
      const d = DESC[t.cat];
      await db.serviceVariant.create({
        data: {
          vendorId: created.id, slug: key, category: t.cat, name: J(t.tr, t.en, t.ar), description: J(d[0], d[1], d[2]),
          pricingModel: t.model, priceTRY: o.market === "GLOBAL" ? null : tryP, priceUSD: o.market === "TR" ? null : usdP,
          depositPct: t.dep ?? null, market: o.market ?? "BOTH", audience: o.audience ?? "B2C",
          turnaroundDays: t.days ?? null, needsPreferredDate: !!t.date, athleteConfirmRequired: true,
          productionCostIncluded: t.cat !== "APPEARANCES",
          contractTerms: t.cat === "PRODUCTS" || t.cat === "DIGITAL" ? J("İçerik ticari kullanım hakkı içermez; ayrı lisans gerekir.", "Content is licensed for the stated use only; commercial reuse needs a separate licence.", "المحتوى مرخّص للاستخدام المذكور فقط؛ إعادة الاستخدام التجاري تتطلب ترخيصاً منفصلاً.") : null,
          salesCount: Math.floor(Math.random() * 40),
        },
      });
    }
  }

  const pw = (p: string) => bcrypt.hashSync(p, 10);
  await db.user.create({ data: { email: "admin@athlency.test", passwordHash: pw("Admin123!"), fullName: "Athlency Admin", role: "ADMIN" } });
  await db.user.create({ data: { email: "customer@athlency.test", passwordHash: pw("Customer123!"), fullName: "Ayşe Demo", role: "CUSTOMER" } });
  await db.user.create({ data: { email: "corp@athlency.test", passwordHash: pw("Corp12345!"), fullName: "Can Kurumsal", role: "CORPORATE", corpStatus: "APPROVED",
    corporate: { create: { companyName: "Demo Holding A.Ş.", taxNumber: "1234567890", billingAddress: "Levent, İstanbul, Türkiye", contactPhone: "+90 212 000 00 00" } } } });
  await db.user.create({ data: { email: "pending@athlency.test", passwordHash: pw("Corp12345!"), fullName: "Pınar Bekleyen", role: "CORPORATE", corpStatus: "PENDING",
    corporate: { create: { companyName: "Yeni Ajans Ltd.", taxNumber: "9876543210", billingAddress: "Kadıköy, İstanbul, Türkiye" } } } });

  await db.promoCode.createMany({ data: [{ code: "WELCOME10", percent: 10 }, { code: "SAVE250", amountTRY: 250, amountUSD: 10 }] });

  await db.banner.createMany({ data: [
    { title: J("Dijital spor ve sporcu pazaryeri", "The digital marketplace for athletes", "السوق الرقمي للرياضيين"), subtitle: J("Taraftarlar, markalar ve kulüpler için sporculardan kişisel video, dijital imzalı ürün, etkinlik katılımı ve iş birliği.", "Personal videos, digitally signed items, appearances and partnerships from athletes, for fans, brands and clubs.", "فيديوهات شخصية وقطع موقّعة وحضور فعاليات وشراكات من الرياضيين، للجماهير والعلامات التجارية والأندية."), cta: J("Pazar yerini keşfet", "Explore the marketplace", "استكشف السوق"), href: "/athletes", image: "#1a1530|#0d0b16", color: "#4310bd", order: 0 },
    { title: J("Markanız İçin Sporcu İş Birliği", "Athlete Partnerships for Your Brand", "شراكات اللاعبين لعلامتك"), subtitle: J("Kurumsal paketler, marka elçiliği ve etkinlik katılımları.", "Corporate packages, ambassadorships and event appearances.", "باقات للشركات وسفارة علامة وحضور فعاليات."), cta: J("B2B özel", "B2B exclusive", "حصري للشركات"), href: "/b2b", image: "/img/banners/partnership.jpg", color: "#2a0b86", order: 1 },
    { title: J("Yeni: Dijital İmzalı Koleksiyon", "New: Digital Signed Collection", "جديد: مجموعة التوقيعات الرقمية"), subtitle: J("Orijinallik sertifikalı, e-posta ile teslim sınırlı seri.", "Limited run with certificates of authenticity, delivered by email.", "إصدار محدود مع شهادات أصالة."), cta: J("Koleksiyona git", "Shop signed items", "تسوّق القطع الموقّعة"), href: "/athletes?category=PRODUCTS", image: "/img/banners/signed-collection.jpg", color: "#6d3df0", order: 2 },
  ] });

  const cms = (slug: string, tr: [string, string], en: [string, string], ar: [string, string]) =>
    db.cmsPage.create({ data: { slug, title: J(tr[0], en[0], ar[0]), body: J(tr[1], en[1], ar[1]) } });
  await cms("about", ["Hakkımızda", "Athlency, dünyanın ilk dijital spor ve sporcu pazaryeridir. Sporcular, kulüpler, markalar ve hayranlar arasında güvenilir bir köprü kurar; kişiye özel videolar, dijital imzalı ürünler, etkinlik katılımları ve marka iş birlikleri tek yerde buluşur. Tüm hizmetler sporcu onayıyla, şeffaf fiyatlarla ve dijital olarak teslim edilir. Kargoyla gönderilen ürün satışı yoktur."], ["About Us", "Athlency is the world's first digital sports and athlete marketplace. We build a trusted bridge between athletes, clubs, brands and fans: personalised videos, digitally signed items, event appearances and brand partnerships in one place. Every service is confirmed with the athlete, priced transparently and delivered digitally. Nothing is shipped by post or courier."], ["من نحن", "أثلنسي هي أول سوق رقمي للرياضة والرياضيين في العالم. نبني جسراً موثوقاً بين اللاعبين والأندية والعلامات التجارية والجماهير: فيديوهات مخصّصة وقطع موقّعة رقمياً وحضور فعاليات وشراكات في مكان واحد. كل خدمة تُؤكَّد مع اللاعب وتُسعَّر بشفافية وتُسلَّم رقمياً. لا يوجد شحن عبر البريد أو شركات التوصيل."]);
  await cms("how-it-works", ["Nasıl Çalışır", "1) Sporcu ve hizmeti seçin. 2) Ödemeyi yapın (sabit fiyat veya kapora) ya da özel talep gönderin. 3) Ekibimiz sporcuyla onaylaşır. 4) Tahmini sürede teslim edilir."], ["How It Works", "1) Choose an athlete and a service. 2) Pay (fixed or deposit) or send a special request. 3) Our team confirms with the athlete. 4) Delivered within the estimated time."], ["كيف يعمل", "1) اختر لاعباً وخدمة. 2) ادفع (سعر ثابت أو دفعة مقدمة) أو أرسل طلباً خاصاً. 3) يؤكد فريقنا مع اللاعب. 4) التسليم خلال المدة المتوقعة."]);
  await cms("privacy", ["Gizlilik Politikası", "Kişisel verileriniz yalnızca siparişinizi yerine getirmek için işlenir. (Örnek metin — yayın öncesi hukuki inceleme gerekir.)"], ["Privacy Policy", "Your personal data is processed only to fulfil your order. (Sample text — requires legal review before launch.)"], ["سياسة الخصوصية", "تُعالج بياناتك الشخصية فقط لتنفيذ طلبك. (نص تجريبي — يتطلب مراجعة قانونية قبل الإطلاق.)"]);
  await cms("terms", ["Kullanım Koşulları", "Her sipariş tek sporcu ve tek hizmet içerir. Teslimatlar sporcu onayına tabidir. Platformda kargoyla gönderilen fiziksel ürün satışı yoktur; tüm hizmetler dijital teslim edilir. (Örnek metin.)"], ["Terms of Use", "Each order covers one athlete and one service. Delivery is subject to athlete confirmation. No physical goods are sold or shipped; all services are delivered digitally. (Sample text.)"], ["شروط الاستخدام", "كل طلب يشمل لاعباً واحداً وخدمة واحدة. التسليم رهن موافقة اللاعب. لا تُباع ولا تُشحن سلع مادية؛ تُسلَّم جميع الخدمات رقمياً. (نص تجريبي.)"]);
  await cms("kvkk", ["KVKK / GDPR Aydınlatma Metni", "6698 sayılı KVKK ve GDPR kapsamında veri sorumlusu Athlency'dir. (Örnek metin.)"], ["KVKK / GDPR Notice", "Under KVKK (Law 6698) and GDPR the data controller is Athlency. (Sample text.)"], ["إشعار KVKK / GDPR", "بموجب KVKK و GDPR فإن مسؤول البيانات هو أثلنسي. (نص تجريبي.)"]);
  await cms("contact", ["İletişim", "Sorularınız için sağ alttaki canlı destek butonunu kullanabilirsiniz. Siparişinizi Sipariş Takibi sayfasından sipariş numaranız ve e-posta adresinizle izleyebilirsiniz. Kurumsal iş birlikleri için kurumsal kayıt formunu doldurun."], ["Contact", "Use the live chat button at the bottom right for questions. Follow your order on the Order Tracking page with your order number and email. For corporate partnerships, fill in the corporate registration form."], ["اتصل بنا", "لأي استفسار استخدم زر الدردشة المباشرة في الأسفل. تابع طلبك من صفحة تتبع الطلب برقم الطلب والبريد الإلكتروني. للشراكات مع الشركات، املأ نموذج تسجيل الشركات."]);
  console.log("Seeded.");
}
main().finally(() => db.$disconnect());
