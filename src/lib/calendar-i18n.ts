/* Texts for the availability calendar: the athlete's editor in the panel and the customer's date picker. */
import type { Locale } from "./i18n-core";

const tr = {
  nav: "Takvim",
  title: "Müsaitlik takvimi",
  intro: "Hayran buluşması, özel antrenman, lansman gibi yüz yüze hizmetler için müsait olduğun günleri seç. Müşteriler sadece bu günlerden birini seçebilir.",
  hint: "Bir güne dokununca müsait olur, tekrar dokununca kaldırılır. Değişiklikler hemen kaydedilir.",
  prev: "Önceki ay", next: "Sonraki ay",
  open: "Müsait", booked: "Dolu (onaylı sipariş)", past: "Geçmiş",
  weekends: "Hafta sonlarını seç", weekdays: "Hafta içini seç", all: "Tüm ayı seç", clear: "Ayı temizle",
  countMonth: "Bu ay {n} müsait gün", countAll: "Toplam {n} müsait gün",
  none: "Henüz müsait gün seçmedin. Seçene kadar müşteriler yüz yüze hizmetlerinde tarih seçemez; talepler tarihsiz gelir.",
  saveError: "Kaydedilemedi, tekrar dene.",
  bookedNote: "Dolu günler, ödemesi alınmış bir siparişin olduğu günlerdir; o gün başka müşteri seçemez.",
  // customer
  pick: "Tarih seç", pickHint: "Sadece {name} adlı sporcunun müsait olduğu günler seçilebilir.",
  pickHintClub: "Sadece kulübün müsait olduğu günler seçilebilir.",
  chosen: "Seçilen tarih", noDays: "{name} henüz müsait gün eklemedi. Talebini tarihsiz gönderebilirsin; uygun tarihi sana bildirecek.",
  required: "Müsait günlerden birini seç.", unavailable: "Seçtiğin gün artık müsait değil. Lütfen başka bir gün seç.",
  available: "müsait", unavailableDay: "müsait değil",
};
type CT = typeof tr;

const en: CT = {
  nav: "Calendar",
  title: "Availability calendar",
  intro: "Choose the days you're available for in-person services such as meet & greets, private training and launches. Customers can only pick one of these days.",
  hint: "Tap a day to open it, tap again to remove it. Changes are saved straight away.",
  prev: "Previous month", next: "Next month",
  open: "Available", booked: "Booked (confirmed order)", past: "Past",
  weekends: "Select weekends", weekdays: "Select weekdays", all: "Select whole month", clear: "Clear month",
  countMonth: "{n} available days this month", countAll: "{n} available days in total",
  none: "You haven't chosen any days yet. Until you do, customers can't pick a date for in-person services; requests arrive without one.",
  saveError: "Couldn't save, please try again.",
  bookedNote: "Booked days have a paid order; no other customer can pick them.",
  pick: "Choose a date", pickHint: "Only days when {name} is available can be chosen.",
  pickHintClub: "Only days when the club is available can be chosen.",
  chosen: "Chosen date", noDays: "{name} hasn't added available days yet. You can send your request without a date; they'll suggest one.",
  required: "Choose one of the available days.", unavailable: "That day is no longer available. Please choose another.",
  available: "available", unavailableDay: "not available",
};

const ar: CT = {
  nav: "التقويم",
  title: "تقويم التوفر",
  intro: "اختر الأيام التي تكون فيها متاحاً للخدمات الحضورية مثل لقاءات المعجبين والتدريب الخاص وحفلات الإطلاق. لا يمكن للعملاء اختيار سوى أحد هذه الأيام.",
  hint: "اضغط على يوم لفتحه، واضغط مرة أخرى لإزالته. تُحفظ التغييرات فوراً.",
  prev: "الشهر السابق", next: "الشهر التالي",
  open: "متاح", booked: "محجوز (طلب مؤكد)", past: "مضى",
  weekends: "اختر عطلات نهاية الأسبوع", weekdays: "اختر أيام الأسبوع", all: "اختر الشهر كله", clear: "امسح الشهر",
  countMonth: "{n} يوم متاح هذا الشهر", countAll: "{n} يوم متاح إجمالاً",
  none: "لم تختر أي أيام بعد. حتى تختار، لا يمكن للعملاء تحديد تاريخ للخدمات الحضورية؛ تصل الطلبات دون تاريخ.",
  saveError: "تعذّر الحفظ، حاول مرة أخرى.",
  bookedNote: "الأيام المحجوزة فيها طلب مدفوع؛ لا يمكن لعميل آخر اختيارها.",
  pick: "اختر تاريخاً", pickHint: "يمكن اختيار الأيام التي يكون فيها {name} متاحاً فقط.",
  pickHintClub: "يمكن اختيار الأيام التي يكون فيها النادي متاحاً فقط.",
  chosen: "التاريخ المختار", noDays: "لم يضف {name} أياماً متاحة بعد. يمكنك إرسال طلبك دون تاريخ وسيقترح عليك موعداً.",
  required: "اختر أحد الأيام المتاحة.", unavailable: "لم يعد هذا اليوم متاحاً. يرجى اختيار يوم آخر.",
  available: "متاح", unavailableDay: "غير متاح",
};

const ALL: Record<Locale, CT> = { tr, en, ar };
export const getCT = (l: string) => ALL[l as Locale] ?? en;
export type CalendarTexts = CT;
