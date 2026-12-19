/*
  What an athlete picks as "position" and a club as "league", per sport. Stored in the CV as a key
  ("football:winger") and shown in the viewer's language, so a pick made in Turkish reads right in English and Arabic.
  Team sports have positions; individual sports have a discipline / category instead.
*/
import type { Locale } from "./i18n-core";

type Opt = [key: string, tr: string, en: string, ar: string];
type SportRoles = { kind: "position" | "discipline"; athlete: Opt[]; leagues?: Opt[] };

export const ROLES: Record<string, SportRoles> = {
  football: { kind: "position", athlete: [
    ["goalkeeper", "Kaleci", "Goalkeeper", "حارس مرمى"], ["centre-back", "Stoper", "Centre-back", "قلب دفاع"],
    ["full-back", "Bek", "Full-back", "ظهير"], ["defensive-mid", "Ön libero", "Defensive midfielder", "وسط دفاعي"],
    ["central-mid", "Orta saha", "Central midfielder", "وسط"], ["attacking-mid", "Ofansif orta saha", "Attacking midfielder", "وسط هجومي"],
    ["winger", "Kanat", "Winger", "جناح"], ["striker", "Santrfor", "Striker", "رأس حربة"],
  ], leagues: [
    ["super-lig", "Süper Lig", "Süper Lig", "الدوري الممتاز"], ["1-lig", "1. Lig", "TFF First League", "الدوري الأول"],
    ["2-lig", "2. Lig", "TFF Second League", "الدوري الثاني"], ["3-lig", "3. Lig", "TFF Third League", "الدوري الثالث"],
    ["bal", "Bölgesel Amatör Lig", "Regional Amateur League", "دوري الهواة الإقليمي"],
    ["women-super", "Kadınlar Süper Ligi", "Women's Super League", "الدوري الممتاز للسيدات"],
  ] },
  volleyball: { kind: "position", athlete: [
    ["setter", "Pasör", "Setter", "معد"], ["opposite", "Pasör çaprazı", "Opposite", "ضارب مقابل"],
    ["outside", "Smaçör", "Outside hitter", "ضارب خارجي"], ["middle", "Orta oyuncu", "Middle blocker", "لاعب وسط"],
    ["libero", "Libero", "Libero", "ليبرو"],
  ], leagues: [
    ["sultanlar", "Sultanlar Ligi", "Sultans League", "دوري السلطانات"], ["efeler", "Efeler Ligi", "Efeler League", "دوري إيفلر"],
    ["women-1", "Kadınlar 1. Lig", "Women's First League", "الدوري الأول للسيدات"], ["men-1", "Erkekler 1. Lig", "Men's First League", "الدوري الأول للرجال"],
    ["2-lig", "2. Lig", "Second League", "الدوري الثاني"],
  ] },
  basketball: { kind: "position", athlete: [
    ["point-guard", "Oyun kurucu", "Point guard", "صانع ألعاب"], ["shooting-guard", "Şutör guard", "Shooting guard", "مدافع مسدد"],
    ["small-forward", "Kısa forvet", "Small forward", "جناح صغير"], ["power-forward", "Uzun forvet", "Power forward", "جناح قوي"],
    ["center", "Pivot", "Center", "لاعب ارتكاز"],
  ], leagues: [
    ["bsl", "Basketbol Süper Ligi", "Basketball Super League", "الدوري الممتاز لكرة السلة"], ["tbl", "Türkiye Basketbol Ligi", "Turkish Basketball League", "دوري كرة السلة التركي"],
    ["kbsl", "Kadınlar Basketbol Süper Ligi", "Women's Basketball Super League", "الدوري الممتاز للسيدات"], ["2-lig", "2. Lig", "Second League", "الدوري الثاني"],
  ] },
  handball: { kind: "position", athlete: [
    ["goalkeeper", "Kaleci", "Goalkeeper", "حارس مرمى"], ["left-wing", "Sol kanat", "Left wing", "الجناح الأيسر"],
    ["right-wing", "Sağ kanat", "Right wing", "الجناح الأيمن"], ["left-back", "Sol oyun kurucu", "Left back", "الظهير الأيسر"],
    ["right-back", "Sağ oyun kurucu", "Right back", "الظهير الأيمن"], ["centre-back", "Orta oyun kurucu", "Centre back", "صانع الألعاب"],
    ["pivot", "Pivot", "Pivot", "لاعب الدائرة"],
  ], leagues: [
    ["super-men", "Erkekler Süper Ligi", "Men's Super League", "الدوري الممتاز للرجال"], ["super-women", "Kadınlar Süper Ligi", "Women's Super League", "الدوري الممتاز للسيدات"],
    ["1-lig", "1. Lig", "First League", "الدوري الأول"],
  ] },
  esports: { kind: "position", athlete: [
    ["fps", "FPS oyuncusu", "FPS player", "لاعب ألعاب التصويب"], ["moba", "MOBA oyuncusu", "MOBA player", "لاعب موبا"],
    ["sports-sim", "Spor simülasyonu", "Sports sim player", "لاعب ألعاب المحاكاة الرياضية"], ["battle-royale", "Battle royale", "Battle royale", "باتل رويال"],
    ["coach", "Koç / analist", "Coach / analyst", "مدرب / محلل"],
  ], leagues: [
    ["vcl", "VALORANT Challengers Türkiye", "VALORANT Challengers Türkiye", "فالورانت تشالنجرز تركيا"],
    ["tcl", "LoL Türkiye Şampiyonluk Ligi", "LoL Turkish Championship League", "دوري بطولة تركيا للعبة ليغ أوف ليجندز"],
  ] },
  tennis: { kind: "discipline", athlete: [
    ["singles", "Tekler", "Singles", "فردي"], ["doubles", "Çiftler", "Doubles", "زوجي"], ["singles-doubles", "Tekler ve çiftler", "Singles & doubles", "فردي وزوجي"],
    ["wheelchair", "Tekerlekli sandalye tenisi", "Wheelchair tennis", "تنس الكراسي المتحركة"],
  ] },
  table_tennis: { kind: "discipline", athlete: [["singles", "Tekler", "Singles", "فردي"], ["doubles", "Çiftler", "Doubles", "زوجي"], ["para", "Para masa tenisi", "Para table tennis", "تنس الطاولة البارالمبي"]] },
  athletics: { kind: "discipline", athlete: [
    ["sprint", "Kısa mesafe", "Sprint", "عدو سريع"], ["middle", "Orta mesafe", "Middle distance", "مسافات متوسطة"],
    ["long", "Uzun mesafe / maraton", "Long distance / marathon", "مسافات طويلة / ماراثون"], ["hurdles", "Engelli koşu", "Hurdles", "حواجز"],
    ["jumps", "Atlamalar", "Jumps", "قفز"], ["throws", "Atmalar", "Throws", "رمي"], ["combined", "Çoklu branş", "Combined events", "المسابقات المركبة"],
    ["race-walk", "Yürüyüş", "Race walking", "المشي"],
  ] },
  swimming: { kind: "discipline", athlete: [
    ["freestyle", "Serbest", "Freestyle", "حرة"], ["backstroke", "Sırtüstü", "Backstroke", "ظهر"], ["breaststroke", "Kurbağalama", "Breaststroke", "صدر"],
    ["butterfly", "Kelebek", "Butterfly", "فراشة"], ["medley", "Karışık", "Individual medley", "متنوع"], ["open-water", "Açık su", "Open water", "المياه المفتوحة"],
  ] },
  boxing: { kind: "discipline", athlete: [
    ["fly", "Sinek siklet", "Flyweight", "وزن الذبابة"], ["feather", "Tüy siklet", "Featherweight", "وزن الريشة"],
    ["light", "Hafif siklet", "Lightweight", "الوزن الخفيف"], ["welter", "Yarı orta siklet", "Welterweight", "وزن الوسط الخفيف"],
    ["middle", "Orta siklet", "Middleweight", "الوزن المتوسط"], ["light-heavy", "Yarı ağır siklet", "Light heavyweight", "الوزن الثقيل الخفيف"],
    ["heavy", "Ağır siklet", "Heavyweight", "الوزن الثقيل"],
  ] },
  wrestling: { kind: "discipline", athlete: [
    ["freestyle", "Serbest stil", "Freestyle", "الحرة"], ["greco", "Grekoromen", "Greco-Roman", "الرومانية"],
    ["women", "Kadınlar güreşi", "Women's wrestling", "مصارعة السيدات"], ["oil", "Yağlı güreş", "Oil wrestling", "المصارعة الزيتية"],
  ] },
  taekwondo: { kind: "discipline", athlete: [["kyorugi", "Müsabaka (kyorugi)", "Sparring (kyorugi)", "القتال (كيوروجي)"], ["poomsae", "Poomsae", "Poomsae", "بومسي"], ["para", "Para tekvando", "Para taekwondo", "التايكوندو البارالمبي"]] },
  cycling: { kind: "discipline", athlete: [
    ["road", "Yol", "Road", "الطريق"], ["track", "Pist", "Track", "المضمار"], ["mtb", "Dağ bisikleti", "Mountain bike", "الدراجات الجبلية"], ["bmx", "BMX", "BMX", "بي إم إكس"],
  ] },
  gymnastics: { kind: "discipline", athlete: [
    ["artistic", "Artistik", "Artistic", "الفني"], ["rhythmic", "Ritmik", "Rhythmic", "الإيقاعي"], ["trampoline", "Trampolin", "Trampoline", "الترامبولين"], ["aerobic", "Aerobik", "Aerobic", "الأيروبيك"],
  ] },
  golf: { kind: "discipline", athlete: [["pro", "Profesyonel", "Professional", "محترف"], ["amateur", "Amatör", "Amateur", "هاوٍ"]] },
  weightlifting: { kind: "discipline", athlete: [["light", "Hafif kategoriler", "Lighter categories", "الأوزان الخفيفة"], ["middle", "Orta kategoriler", "Middle categories", "الأوزان المتوسطة"], ["heavy", "Ağır kategoriler", "Heavier categories", "الأوزان الثقيلة"]] },
  motorsport: { kind: "discipline", athlete: [
    ["circuit", "Pist yarışları", "Circuit racing", "سباقات الحلبات"], ["rally", "Ralli", "Rally", "الرالي"], ["karting", "Karting", "Karting", "الكارتينغ"],
    ["motorcycle", "Motosiklet", "Motorcycle racing", "سباقات الدراجات النارية"], ["drift", "Drift", "Drift", "الدريفت"],
  ] },
  skiing: { kind: "discipline", athlete: [["alpine", "Alp disiplini", "Alpine", "التزلج الألبي"], ["nordic", "Kuzey disiplini", "Nordic", "التزلج الشمالي"], ["snowboard", "Snowboard", "Snowboard", "التزلج على الألواح"], ["freestyle", "Serbest stil", "Freestyle", "التزلج الحر"]] },
};
// sport slugs use "-", object keys can't always
const bySlug = (slug: string) => ROLES[slug] ?? ROLES[slug.replace(/-/g, "_")];
const idx = (l: Locale) => (l === "tr" ? 1 : l === "ar" ? 3 : 2);

export type RoleOption = { value: string; label: string };
export type RoleGroup = { sport: string; options: RoleOption[] };

/** The options for one sport, as select values "sport:key". */
export function roleOptions(sport: string, club: boolean, l: Locale): RoleOption[] {
  const s = bySlug(sport);
  const list = s ? (club ? s.leagues : s.athlete) : undefined;
  return (list ?? []).map((o) => ({ value: `${sport}:${o[0]}`, label: o[idx(l)] }));
}

/** "football:winger" → "Kanat" in the given language; undefined for an unknown key. */
export function roleLabel(key: string | undefined, l: Locale): string | undefined {
  if (!key) return undefined;
  const [sport, k] = key.split(":");
  const s = bySlug(sport ?? "");
  const o = [...(s?.athlete ?? []), ...(s?.leagues ?? [])].find((x) => x[0] === k);
  return o?.[idx(l)];
}
export const isRoleKey = (key: string) => !!roleLabel(key, "en");

/** Whether an athlete in this sport has a "position" (team sports) or a "discipline". */
export const roleKind = (sport: string | undefined) => (sport && bySlug(sport)?.kind) || "position";
