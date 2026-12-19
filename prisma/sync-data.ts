/*
  Brings an EXISTING local database up to date with the code. Runs by itself before every `npm run dev` ("predev" in
  package.json), so after a `git pull` nobody has to remember a command. It can also be run by hand: npx tsx prisma/sync-data.ts
  Safe to repeat: each step only touches rows that are still out of date, nothing is wiped, admin-panel edits are kept.
  If something goes wrong it only prints a warning — the dev server still starts.
  When a future change needs existing data updated, add the step here. New athletes and services go in prisma/seed-data.ts:
  both the seed and this sync read them from there.

  2026-12-19:
  - Deposits are switched off: every DEPOSIT service becomes a fixed price.
  - Fan meet & greet and private training become special requests (like launch attendance).
  - Barış Alper's full name: Barış Alper Yılmaz.
  - Every service name in Title Case (conjunctions stay lower case).
  - Sports missing from older local databases are added (18 in total).
  - Athletes and clubs from prisma/seed-data.ts that the database lacks are added with their services (Eda Erdem, Alperen Şengün,
    Kenan Yıldız, Zeynep Sönmez…); an athlete still on a stand-in picture gets the real photo (the files come with git pull);
    Gizem Örge's old footballer profile becomes the volleyball libero; the demo athletes they replaced are hidden (not deleted).
  - The "How It Works" page no longer mentions deposits.
  - No "B2B" wording on the site: the corporate banner says "Kurumsala özel" and links to /corporate.
  A freshly seeded database already has all of this (prisma/seed.ts was updated the same way).

  2026-12-20:
  - Demo logins: every demo account is created if missing (admin, customer, corporate, pending corporate) plus an athlete
    account linked to Eda Erdem and a club account linked to Anatolia FC (see DEMO_LOGINS in prisma/seed-data.ts).
    Existing accounts are never changed, and a profile that already has an owner is left alone.
*/
import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";
import { titleCaseJSON } from "../src/lib/titlecase";
import { athletePlaceholder } from "../src/lib/covers";
import { SPORTS, vendors, vendorData, variantData, DEMO_LOGINS, type VSpec } from "./seed-data";
import { CVS } from "./seed-cv";
import { parseYmd, todayTR, ymd } from "../src/lib/calendar";
const db = new PrismaClient();

// demo athletes that real athletes replaced in the seed (Elif Kaya → Eda Erdem, Deniz Aksoy → Alperen Şengün,
// Karim Haddad → Kenan Yıldız, Lina Al-Mansour → Zeynep Sönmez). Hidden, never deleted, and only while they still carry
// their original seed name — to keep one on the site, rename it in the admin panel.
const RETIRED: Record<string, string> = { "elif-kaya": "Elif Kaya", "deniz-aksoy": "Deniz Aksoy", "karim-haddad": "Karim Haddad", "lina-almansour": "Lina Al-Mansour" };

// athletes and clubs from prisma/seed-data.ts: the missing ones are added with their services, stand-in pictures get the real photo
async function syncVendors() {
  const sportId = Object.fromEntries((await db.sport.findMany({ select: { id: true, slug: true } })).map((s) => [s.slug, s.id]));
  // the generic pictures a vendor gets when it has no photo of its own
  const standIns = new Set([...SPORTS.map(([s]) => athletePlaceholder("ATHLETE", [s])), athletePlaceholder("ATHLETE", []), athletePlaceholder("CLUB", [])]);
  let created = 0, photos = 0, hidden = 0, refreshed = 0, cvs = 0;
  for (const v of vendors) {
    const cur = await db.vendor.findUnique({ where: { slug: v.slug }, select: { id: true, images: true } });
    if (!cur) {
      const row = await db.vendor.create({ data: vendorData(v, sportId) });
      for (const spec of v.v as VSpec[]) await db.serviceVariant.create({ data: variantData(row.id, spec) });
      created++;
      continue;
    }
    // a photo from the seed only replaces a missing or stand-in picture, never one chosen in the admin panel
    if (v.photo) {
      let images: string[] = [];
      try { images = JSON.parse(cur.images); } catch { /* broken JSON: rebuilt below */ }
      if (!Array.isArray(images)) images = [];
      if (!images[0] || standIns.has(images[0])) {
        images[0] = v.photo;
        await db.vendor.update({ where: { id: cur.id }, data: { images: JSON.stringify(images) } });
        photos++;
      }
    }
  }
  // Gizem Örge was a footballer in the first seeds and is a volleyball libero now — updated only if her text was never edited
  const gizem = await db.vendor.findUnique({ where: { slug: "gizem-orge" }, select: { id: true, shortDesc: true } });
  const g = vendors.find((v) => v.slug === "gizem-orge");
  if (gizem && g && gizem.shortDesc.includes("Milli futbolcu, orta saha.")) {
    await db.vendor.update({
      where: { id: gizem.id },
      data: { shortDesc: g.short, longDesc: g.long, sports: { deleteMany: {}, create: g.sports.map((s: string) => ({ sportId: sportId[s] })) } },
    });
    refreshed++;
  }
  // the About CV of a demo profile is filled in only while it has none
  for (const [slug, cv] of Object.entries(CVS)) cvs += (await db.vendor.updateMany({ where: { slug, cv: null }, data: { cv: JSON.stringify(cv) } })).count;
  for (const [slug, name] of Object.entries(RETIRED)) hidden += (await db.vendor.updateMany({ where: { slug, name, active: true }, data: { active: false } })).count;
  return { created, photos, hidden, refreshed, cvs };
}

// Demo profiles get some open days so the calendar shows on the site; only those that never had any (real athletes pick their own).
async function demoAvailability() {
  const today = todayTR();
  let n = 0;
  for (const [i, v] of vendors.entries()) {
    const row = await db.vendor.findUnique({ where: { slug: v.slug }, select: { id: true, _count: { select: { availability: true } } } });
    if (!row || row._count.availability) continue;
    const { y, m, d } = parseYmd(today);
    const days: string[] = [];
    for (let k = 3; k <= 75; k++) {
      const t = new Date(Date.UTC(y, m, d + k));
      const wd = (t.getUTCDay() + 6) % 7; // Monday = 0
      // weekends, plus one weekday that differs per profile
      if (wd >= 5 || wd === i % 5) days.push(ymd(t.getUTCFullYear(), t.getUTCMonth(), t.getUTCDate()));
    }
    await db.vendorAvailability.createMany({ data: days.map((date) => ({ vendorId: row.id, date })) });
    n++;
  }
  return n;
}

// demo accounts: created only when the e-mail is not in the database yet; athlete/club ones are linked to their profile
async function demoLogins() {
  let n = 0;
  for (const a of DEMO_LOGINS) {
    if (await db.user.findUnique({ where: { email: a.email }, select: { id: true } })) continue;
    const vendor = a.vendor ? await db.vendor.findUnique({ where: { slug: a.vendor }, select: { id: true, name: true, kind: true, ownerUserId: true, sports: { select: { sport: { select: { name: true } } } } } }) : null;
    if (a.vendor && (!vendor || vendor.ownerUserId)) continue; // profile missing or already owned by someone
    const user = await db.user.create({ data: {
      email: a.email, passwordHash: bcrypt.hashSync(a.password, 10), fullName: a.fullName, role: a.role,
      ...(a.corporate ? { corpStatus: a.corpStatus, corporate: { create: a.corporate } } : {}),
    } });
    if (vendor) {
      const sports = vendor.sports.map((s) => { try { return JSON.parse(s.sport.name).tr as string; } catch { return s.sport.name; } }).join(", ");
      await db.vendorApplication.create({ data: { userId: user.id, kind: vendor.kind, displayName: vendor.name, sports, status: "APPROVED" } });
      await db.vendor.update({ where: { id: vendor.id }, data: { ownerUserId: user.id } });
    }
    n++;
  }
  return n;
}

async function main() {
  // add missing sports only; existing ones are left as they are
  const have = new Set((await db.sport.findMany({ select: { slug: true } })).map((s) => s.slug));
  let added = 0;
  for (const [i, [slug, icon, tr, en, ar]] of SPORTS.entries()) {
    if (have.has(slug)) continue;
    await db.sport.create({ data: { slug, icon, name: JSON.stringify({ tr, en, ar }), order: i } });
    added++;
  }
  const vs = await syncVendors();


  const special = await db.serviceVariant.updateMany({
    where: { slug: { in: ["meet-greet", "private-training"] }, pricingModel: { not: "SPECIAL" } },
    data: { pricingModel: "SPECIAL", priceTRY: null, priceUSD: null, depositPct: null, turnaroundDays: null },
  });
  const fixed = await db.serviceVariant.updateMany({ where: { pricingModel: "DEPOSIT" }, data: { pricingModel: "FIXED", depositPct: null } });
  const renamed = await db.vendor.updateMany({ where: { slug: "baris-alper", name: "Barış Alper" }, data: { name: "Barış Alper Yılmaz" } });

  let titled = 0;
  for (const v of await db.serviceVariant.findMany({ select: { id: true, name: true } })) {
    const name = titleCaseJSON(v.name);
    if (name !== v.name) { await db.serviceVariant.update({ where: { id: v.id }, data: { name } }); titled++; }
  }
  // "How It Works" page: drop the deposit wording (only these exact phrases; admin edits elsewhere are kept)
  const how = await db.cmsPage.findUnique({ where: { slug: "how-it-works" } });
  let howFixed = 0;
  if (how) {
    const body = how.body
      .replace("2) Ödemeyi yapın (sabit fiyat veya kapora) ya da özel talep gönderin.", "2) Ödemeyi yapın ya da özel talep gönderin.")
      .replace("2) Pay (fixed or deposit) or send a special request.", "2) Pay or send a special request.")
      .replace("2) ادفع (سعر ثابت أو دفعة مقدمة) أو أرسل طلباً خاصاً.", "2) ادفع أو أرسل طلباً خاصاً.");
    if (body !== how.body) { await db.cmsPage.update({ where: { id: how.id }, data: { body } }); howFixed = 1; }
  }
  // no "B2B" wording anywhere on the site: the corporate banner gets a plain label and the page moves to /corporate
  const corpBanner = await db.banner.updateMany({
    where: { href: "/b2b" },
    data: { href: "/corporate", cta: JSON.stringify({ tr: "Kurumsala özel", en: "Corporate exclusive", ar: "حصري للشركات" }) },
  });
  const done = [
    [added, "sports added"], [vs.created, "athletes/clubs added"], [vs.photos, "athlete photos set"], [vs.hidden, "replaced demo athletes hidden"], [vs.refreshed, "athlete profile refreshed"], [vs.cvs, "About CVs added"], [await demoAvailability(), "demo calendars filled"], [await demoLogins(), "demo logins added"],
    [special.count, "services made special requests"], [fixed.count, "deposits → fixed price"],
    [renamed.count, "athlete renamed"], [titled, "service names title-cased"], [howFixed, "How It Works text fixed"], [corpBanner.count, "corporate banner relabelled"],
  ].filter(([n]) => n).map(([n, what]) => `${n} ${what}`);
  console.log(done.length ? `[data sync] updated: ${done.join(", ")}` : "[data sync] database is up to date");
}
main()
  .catch((e) => {
    // never block the dev server: e.g. a fresh clone with no database yet
    console.warn(`[data sync] skipped: ${e instanceof Error ? e.message.split("\n")[0] : e}`);
    console.warn("[data sync] new setup? run: npx prisma db push && npx prisma db seed");
  })
  .finally(() => db.$disconnect());
