/*
  Texts for signed-in visitors: the greeting strip and personal picks on the homepage, and the athlete / club
  dashboard on the account overview.
*/
import type { Locale } from "./i18n-core";

const tr = {
  hi: "Merhaba, {name}",
  account: "Hesabım", adminCta: "Admin paneli",
  // homepage picks
  recT: "Sana önerilenler", recP: "Favorilerine ve siparişlerine göre seçtik.", recPNew: "En çok tercih edilen hizmetlerden seçtik.",
  corpT: "Size özel kurumsal hizmetler", corpP: "Markalar ve şirketler için seçilmiş paketler.", corpAll: "Tüm kurumsal paketler",
  corpPending: "Kurumsal hesabınız onaylandığında bu paketleri satın alabileceksiniz.",
  // athlete / club dashboard (account overview)
  vendSub: "Bugün seni bekleyenler ve profilinin durumu.",
  live: "Profilin yayında", hidden: "Profilin gizli", hiddenP: "Admin yayına aldığında Sporcular / Kulüpler sayfasında görüneceksin.",
  viewProfile: "Profilimi gör", editProfile: "Profili düzenle",
  statTodo: "Bekleyen", statProgress: "Devam eden", statDone: "Tamamlanan", statGross: "Toplam satış",
  reqsT: "Gelen talepler", reqsP: "Özel hizmetler için gelen talepler; teklifi ekibimiz hazırlar.", reqsEmpty: "Henüz talep yok.",
  reqNEW: "Yeni", reqQUOTED: "Teklif verildi", reqCLOSED: "Kapandı",
  calT: "Bu ayın takvimi", calOpen: "{n} müsait gün", calBooked: "{n} dolu gün", calEdit: "Takvimi düzenle",
  calEmpty: "Bu ay müsait gün seçmedin. Yüz yüze hizmetler için müşteriler tarih seçemez.",
  upcomingT: "Yaklaşan randevular", upcomingEmpty: "Yaklaşan randevu yok.",
  completeT: "Profil tamamlama", completeP: "Eksiksiz profiller daha çok sipariş alır.",
  steps: { photo: "Profil fotoğrafı", about: "Hakkında yazısı", role: "Pozisyon / lig", year: "Doğum / kuruluş yılı", career: "Kariyer veya başarılar", services: "En az bir hizmet", calendar: "Müsait günler", live: "Yayında" },
};
type HT = typeof tr;

const en: HT = {
  hi: "Hi, {name}",
  account: "My account", adminCta: "Admin panel",
  recT: "Picked for you", recP: "Based on your favourites and orders.", recPNew: "Picked from the most popular services.",
  corpT: "Corporate services for you", corpP: "Packages chosen for brands and companies.", corpAll: "All corporate packages",
  corpPending: "You'll be able to buy these packages once your corporate account is approved.",
  vendSub: "What's waiting for you today, and how your profile is doing.",
  live: "Your profile is live", hidden: "Your profile is hidden", hiddenP: "You'll appear on the Athletes / Clubs page once an admin publishes you.",
  viewProfile: "View my profile", editProfile: "Edit profile",
  statTodo: "Waiting", statProgress: "In progress", statDone: "Completed", statGross: "Total sales",
  reqsT: "Incoming requests", reqsP: "Requests for special services; our team prepares the quote.", reqsEmpty: "No requests yet.",
  reqNEW: "New", reqQUOTED: "Quoted", reqCLOSED: "Closed",
  calT: "This month", calOpen: "{n} available days", calBooked: "{n} booked days", calEdit: "Edit calendar",
  calEmpty: "You haven't opened any days this month. Customers can't pick a date for in-person services.",
  upcomingT: "Upcoming bookings", upcomingEmpty: "No upcoming bookings.",
  completeT: "Profile completeness", completeP: "Complete profiles get more orders.",
  steps: { photo: "Profile photo", about: "About text", role: "Position / league", year: "Year of birth / founding", career: "Career or achievements", services: "At least one service", calendar: "Available days", live: "Live on the site" },
};

const ar: HT = {
  hi: "مرحباً، {name}",
  account: "حسابي", adminCta: "لوحة المشرف",
  recT: "مختارة لك", recP: "بناءً على مفضلاتك وطلباتك.", recPNew: "مختارة من الخدمات الأكثر طلباً.",
  corpT: "خدمات الشركات المختارة لكم", corpP: "باقات مختارة للعلامات التجارية والشركات.", corpAll: "كل باقات الشركات",
  corpPending: "ستتمكنون من شراء هذه الباقات بعد اعتماد حسابكم المؤسسي.",
  vendSub: "ما ينتظرك اليوم وحالة ملفك.",
  live: "ملفك منشور", hidden: "ملفك مخفي", hiddenP: "ستظهر في صفحة الرياضيين / الأندية بعد أن ينشرك المشرف.",
  viewProfile: "عرض ملفي", editProfile: "تعديل الملف",
  statTodo: "بانتظارك", statProgress: "قيد التنفيذ", statDone: "مكتملة", statGross: "إجمالي المبيعات",
  reqsT: "الطلبات الواردة", reqsP: "طلبات الخدمات الخاصة؛ يعدّ فريقنا العرض.", reqsEmpty: "لا طلبات بعد.",
  reqNEW: "جديد", reqQUOTED: "تم تقديم عرض", reqCLOSED: "مغلق",
  calT: "هذا الشهر", calOpen: "{n} يوم متاح", calBooked: "{n} يوم محجوز", calEdit: "تعديل التقويم",
  calEmpty: "لم تفتح أي أيام هذا الشهر. لا يمكن للعملاء اختيار تاريخ للخدمات الحضورية.",
  upcomingT: "المواعيد القادمة", upcomingEmpty: "لا مواعيد قادمة.",
  completeT: "اكتمال الملف", completeP: "الملفات المكتملة تحصل على طلبات أكثر.",
  steps: { photo: "صورة الملف", about: "نص النبذة", role: "المركز / الدوري", year: "سنة الميلاد / التأسيس", career: "المسيرة أو الإنجازات", services: "خدمة واحدة على الأقل", calendar: "أيام متاحة", live: "منشور على الموقع" },
};

const ALL: Record<Locale, HT> = { tr, en, ar };
export const getHT = (l: string) => ALL[l as Locale] ?? en;
export type HomeTexts = HT;
