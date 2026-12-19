/*
  The "About" CVs of the demo athletes and clubs (shape: src/lib/cv.ts). Career and achievements are newest first;
  the position / league is a key from src/lib/positions.ts.
  Real athletes: public career facts up to the end of 2025 — worth a check before going live.
  Anatolia FC, Bosphorus VC, Ece Yıldız, Kerem Aydın, Selin Tunç, Onur Kara and Mert Demir are fictional.
*/
import type { CV, Honour } from "../src/lib/cv";

/** Achievement rows in Turkish and English: [year, Turkish title, English title]. */
const h = (rows: [string, string, string][]) => ({
  tr: rows.map(([year, tr]): Honour => ({ year, title: tr })),
  en: rows.map(([year, , en]): Honour => ({ year, title: en })),
});

export const CVS: Record<string, CV> = {
  "gizem-orge": {
    born: "1993", roleKey: "volleyball:libero",
    honours: h([["", "A Milli Kadın Voleybol Takımı oyuncusu", "Türkiye women's national team player"]]),
  },
  "baris-alper": {
    born: "2000", roleKey: "football:winger",
    career: [{ years: "2021–", team: "Galatasaray" }, { years: "2018–2021", team: "Ankara Keçiörengücü" }],
    honours: h([
      ["2025", "Türkiye Kupası", "Turkish Cup"],
      ["2022–25", "3 kez Süper Lig şampiyonu", "Three-time Süper Lig champion"],
      ["2024", "A Milli Takım · EURO 2024 kadrosu", "Türkiye national team · EURO 2024 squad"],
    ]),
  },
  "eda-erdem": {
    born: "1987", roleKey: "volleyball:middle",
    career: [{ years: "2005–", team: "Fenerbahçe" }],
    honours: h([
      ["2025", "Dünya Şampiyonası ikinciliği", "World Championship silver"],
      ["2023", "Avrupa şampiyonu", "European champion"],
      ["2023", "FIVB Milletler Ligi şampiyonu", "FIVB Nations League winner"],
      ["2012", "CEV Şampiyonlar Ligi", "CEV Champions League"],
      ["2010", "FIVB Kulüpler Dünya Şampiyonası", "FIVB Club World Championship"],
      ["", "A Milli Takım kaptanı", "Türkiye national team captain"],
    ]),
  },
  "alperen-sengun": {
    born: "2002", roleKey: "basketball:center",
    career: [{ years: "2021–", team: "Houston Rockets" }, { years: "2020–2021", team: "Beşiktaş" }, { years: "2018–2020", team: "Bandırma" }],
    honours: h([
      ["2025", "NBA All-Star", "NBA All-Star"],
      ["2025", "EuroBasket gümüş madalya", "EuroBasket silver medal"],
      ["2021", "Basketbol Süper Ligi MVP", "Turkish Basketball Super League MVP"],
    ]),
  },
  "kenan-yildiz": {
    born: "2005", roleKey: "football:attacking-mid",
    career: [{ years: "2022–", team: "Juventus" }, { years: "–2022", team: "Bayern München (altyapı)" }],
    honours: h([
      ["2024", "İtalya Kupası", "Coppa Italia"],
      ["2024", "A Milli Takım · EURO 2024 kadrosu", "Türkiye national team · EURO 2024 squad"],
    ]),
  },
  "zeynep-sonmez": {
    born: "2002", roleKey: "tennis:singles",
    honours: h([
      ["2025", "WTA Mérida şampiyonu", "WTA Mérida champion"],
      ["", "Billie Jean King Kupası · Türkiye takımı", "Billie Jean King Cup · Team Türkiye"],
    ]),
  },
  "anatolia-fc": {
    founded: "1968", city: "Kayseri", venue: "Anadolu Arena", roleKey: "football:1-lig",
    honours: h([
      ["2022", "U19 Türkiye şampiyonu", "U19 Turkish champions"],
      ["2019", "1. Lig ikinciliği", "TFF First League runners-up"],
      ["", "Altyapıdan 40'tan fazla profesyonel oyuncu", "More than 40 academy players turned professional"],
    ]),
  },
  "bosphorus-vc": {
    founded: "1994", city: "İstanbul", venue: "Boğaziçi Spor Salonu", roleKey: "volleyball:sultanlar",
    honours: h([
      ["2021", "CEV Challenge Kupası finalisti", "CEV Challenge Cup finalists"],
      ["2018", "Türkiye Kupası", "Turkish Cup"],
      ["", "Kızlar ligi altyapı şampiyonlukları", "Girls' youth league titles"],
    ]),
  },
  "ece-yildiz": {
    born: "2001", roleKey: "swimming:freestyle",
    career: [{ years: "2019–", team: "Galatasaray Yüzme" }, { years: "2012–2019", team: "İzmir Büyükşehir Belediyespor" }],
    honours: h([
      ["2024", "200 m serbest Türkiye rekoru", "Turkish record, 200 m freestyle"],
      ["2022", "Akdeniz Oyunları bronz madalya", "Mediterranean Games bronze medal"],
      ["", "8 kez Türkiye şampiyonu", "Eight-time national champion"],
    ]),
  },
  "kerem-aydin": {
    born: "1998", roleKey: "boxing:heavy",
    career: [{ years: "2021–", team: "Profesyonel" }, { years: "2012–2021", team: "Ankara Boks İhtisas Kulübü" }],
    honours: h([
      ["2021–", "Profesyonel kariyerde 14 galibiyet", "14 professional wins"],
      ["2019", "Avrupa Amatör Şampiyonası bronz", "European Amateur Championships bronze"],
      ["", "3 kez Türkiye şampiyonu", "Three-time national champion"],
    ]),
  },
  "selin-tunc": {
    born: "1996", roleKey: "handball:right-wing",
    career: [{ years: "2020–", team: "Kastamonu Belediyespor" }, { years: "2014–2020", team: "Yalıkavak SK" }],
    honours: h([
      ["2022", "Süper Lig şampiyonu", "Turkish Super League champion"],
      ["2021", "EHF Avrupa Kupası çeyrek finali", "EHF European Cup quarter-finalist"],
      ["", "A Milli Takım oyuncusu", "Türkiye national team player"],
    ]),
  },
  "onur-kara": {
    born: "1995", roleKey: "wrestling:greco",
    career: [{ years: "2016–", team: "İstanbul BB Spor" }, { years: "2009–2016", team: "Sivas Gençlik Spor" }],
    honours: h([
      ["2023", "Avrupa şampiyonu", "European champion"],
      ["2022", "Akdeniz Oyunları altın madalya", "Mediterranean Games gold medal"],
      ["2021", "Dünya Şampiyonası bronz madalya", "World Championships bronze medal"],
    ]),
  },
  "mert-demir": {
    born: "1990", roleKey: "athletics:long",
    career: [{ years: "2018–", team: "Kurumsal koşu ve sağlık programları" }, { years: "2008–2018", team: "Enkaspor" }],
    honours: h([
      ["", "İstanbul Maratonu ilk 10 (3 kez)", "Istanbul Marathon top 10 (three times)"],
      ["", "Yarı maratonda Türkiye derecesi", "National ranking in the half marathon"],
      ["", "120'den fazla şirkete kurumsal wellness eğitimi", "Corporate wellness training for 120+ companies"],
    ]),
  },
};
