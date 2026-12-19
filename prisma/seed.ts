import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";
import { J, SPORTS, vendors, vendorData, variantData, type VSpec } from "./seed-data";
const db = new PrismaClient();

async function main() {
  for (const t of ["OrderEvent", "Payment", "Order", "SpecialRequest", "ServiceVariant", "VendorSport", "Vendor", "Sport", "PromoCode", "Banner", "CmsPage", "Subscriber", "PasswordReset", "CorporateProfile", "User"])
    await (db as any)[t[0].toLowerCase() + t.slice(1)].deleteMany();

  const sportId: Record<string, string> = {};
  for (const [i, [slug, icon, tr, en, ar]] of SPORTS.entries()) sportId[slug] = (await db.sport.create({ data: { slug, icon, name: J(tr, en, ar), order: i } })).id;

  for (const v of vendors) {
    const created = await db.vendor.create({ data: vendorData(v, sportId) });
    for (const spec of v.v as VSpec[]) await db.serviceVariant.create({ data: variantData(created.id, spec) });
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
    { title: J("Markanız İçin Sporcu İş Birliği", "Athlete Partnerships for Your Brand", "شراكات اللاعبين لعلامتك"), subtitle: J("Kurumsal paketler, marka elçiliği ve etkinlik katılımları.", "Corporate packages, ambassadorships and event appearances.", "باقات للشركات وسفارة علامة وحضور فعاليات."), cta: J("Kurumsala özel", "Corporate exclusive", "حصري للشركات"), href: "/corporate", image: "/img/banners/partnership.jpg", color: "#2a0b86", order: 1 },
    { title: J("Yeni: Dijital İmzalı Koleksiyon", "New: Digital Signed Collection", "جديد: مجموعة التوقيعات الرقمية"), subtitle: J("Orijinallik sertifikalı, e-posta ile teslim sınırlı seri.", "Limited run with certificates of authenticity, delivered by email.", "إصدار محدود مع شهادات أصالة."), cta: J("Koleksiyona git", "Shop signed items", "تسوّق القطع الموقّعة"), href: "/athletes?category=PRODUCTS", image: "/img/banners/signed-collection.jpg", color: "#6d3df0", order: 2 },
  ] });

  const cms = (slug: string, tr: [string, string], en: [string, string], ar: [string, string]) =>
    db.cmsPage.create({ data: { slug, title: J(tr[0], en[0], ar[0]), body: J(tr[1], en[1], ar[1]) } });
  await cms("about", ["Hakkımızda", "Athlency, dünyanın ilk dijital spor ve sporcu pazaryeridir. Sporcular, kulüpler, markalar ve hayranlar arasında güvenilir bir köprü kurar; kişiye özel videolar, dijital imzalı ürünler, etkinlik katılımları ve marka iş birlikleri tek yerde buluşur. Tüm hizmetler sporcu onayıyla, şeffaf fiyatlarla ve dijital olarak teslim edilir. Kargoyla gönderilen ürün satışı yoktur."], ["About Us", "Athlency is the world's first digital sports and athlete marketplace. We build a trusted bridge between athletes, clubs, brands and fans: personalised videos, digitally signed items, event appearances and brand partnerships in one place. Every service is confirmed with the athlete, priced transparently and delivered digitally. Nothing is shipped by post or courier."], ["من نحن", "أثلنسي هي أول سوق رقمي للرياضة والرياضيين في العالم. نبني جسراً موثوقاً بين اللاعبين والأندية والعلامات التجارية والجماهير: فيديوهات مخصّصة وقطع موقّعة رقمياً وحضور فعاليات وشراكات في مكان واحد. كل خدمة تُؤكَّد مع اللاعب وتُسعَّر بشفافية وتُسلَّم رقمياً. لا يوجد شحن عبر البريد أو شركات التوصيل."]);
  await cms("how-it-works", ["Nasıl Çalışır", "1) Sporcu ve hizmeti seçin. 2) Ödemeyi yapın ya da özel talep gönderin. 3) Ekibimiz sporcuyla onaylaşır. 4) Tahmini sürede teslim edilir."], ["How It Works", "1) Choose an athlete and a service. 2) Pay or send a special request. 3) Our team confirms with the athlete. 4) Delivered within the estimated time."], ["كيف يعمل", "1) اختر لاعباً وخدمة. 2) ادفع أو أرسل طلباً خاصاً. 3) يؤكد فريقنا مع اللاعب. 4) التسليم خلال المدة المتوقعة."]);
  await cms("privacy", ["Gizlilik Politikası", "Kişisel verileriniz yalnızca siparişinizi yerine getirmek için işlenir. (Örnek metin — yayın öncesi hukuki inceleme gerekir.)"], ["Privacy Policy", "Your personal data is processed only to fulfil your order. (Sample text — requires legal review before launch.)"], ["سياسة الخصوصية", "تُعالج بياناتك الشخصية فقط لتنفيذ طلبك. (نص تجريبي — يتطلب مراجعة قانونية قبل الإطلاق.)"]);
  await cms("terms", ["Kullanım Koşulları", "Her sipariş tek sporcu ve tek hizmet içerir. Teslimatlar sporcu onayına tabidir. Platformda kargoyla gönderilen fiziksel ürün satışı yoktur; tüm hizmetler dijital teslim edilir. (Örnek metin.)"], ["Terms of Use", "Each order covers one athlete and one service. Delivery is subject to athlete confirmation. No physical goods are sold or shipped; all services are delivered digitally. (Sample text.)"], ["شروط الاستخدام", "كل طلب يشمل لاعباً واحداً وخدمة واحدة. التسليم رهن موافقة اللاعب. لا تُباع ولا تُشحن سلع مادية؛ تُسلَّم جميع الخدمات رقمياً. (نص تجريبي.)"]);
  await cms("kvkk", ["KVKK / GDPR Aydınlatma Metni", "6698 sayılı KVKK ve GDPR kapsamında veri sorumlusu Athlency'dir. (Örnek metin.)"], ["KVKK / GDPR Notice", "Under KVKK (Law 6698) and GDPR the data controller is Athlency. (Sample text.)"], ["إشعار KVKK / GDPR", "بموجب KVKK و GDPR فإن مسؤول البيانات هو أثلنسي. (نص تجريبي.)"]);
  await cms("contact", ["İletişim", "Sorularınız için sağ alttaki canlı destek butonunu kullanabilirsiniz. Siparişinizi Sipariş Takibi sayfasından sipariş numaranız ve e-posta adresinizle izleyebilirsiniz. Kurumsal iş birlikleri için kurumsal kayıt formunu doldurun."], ["Contact", "Use the live chat button at the bottom right for questions. Follow your order on the Order Tracking page with your order number and email. For corporate partnerships, fill in the corporate registration form."], ["اتصل بنا", "لأي استفسار استخدم زر الدردشة المباشرة في الأسفل. تابع طلبك من صفحة تتبع الطلب برقم الطلب والبريد الإلكتروني. للشراكات مع الشركات، املأ نموذج تسجيل الشركات."]);
  console.log("Seeded.");
}
main().finally(() => db.$disconnect());
