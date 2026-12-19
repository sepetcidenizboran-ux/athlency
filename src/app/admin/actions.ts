"use server";
import { athletePlaceholder } from "@/lib/covers";
import { titleCaseJSON } from "@/lib/titlecase";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { db } from "@/lib/db";
import { requireAdmin } from "@/lib/auth";
import { marketCurrency, type Market } from "@/lib/market";
import { gatewayFor } from "@/lib/gateways";
import { newOrderNumber, addEvent, setStatus } from "@/lib/orders";

const s = (f: FormData, k: string) => String(f.get(k) ?? "").trim();
const n = (f: FormData, k: string) => (s(f, k) === "" ? null : Number(s(f, k)));
const j = (f: FormData, k: string) => JSON.stringify({ tr: s(f, `${k}_tr`), en: s(f, `${k}_en`), ar: s(f, `${k}_ar`) });
const slugify = (v: string) => v.toLowerCase().replace(/ç/g, "c").replace(/ğ/g, "g").replace(/ı/g, "i").replace(/ö/g, "o").replace(/ş/g, "s").replace(/ü/g, "u").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
const done = (path: string) => { revalidatePath(path); revalidatePath("/", "layout"); };

export async function saveVendor(f: FormData) {
  await requireAdmin();
  const id = s(f, "id");
  const images = s(f, "images").split("\n").map((x) => x.trim()).filter(Boolean);
  const data = {
    name: s(f, "name"), slug: slugify(s(f, "slug") || s(f, "name")), kind: s(f, "kind"), audience: s(f, "audience"), accent: s(f, "accent") || "#4310bd",
    rankScore: Number(s(f, "rankScore") || 0), featured: f.get("featured") === "on", active: f.get("active") === "on",
    shortDesc: j(f, "short"), longDesc: j(f, "long"), images: JSON.stringify(images.length ? images : [`${s(f, "accent") || "#4310bd"}|#0b0b0f`]),
  };
  const sportIds = f.getAll("sports").map(String);
  if (id) {
    await db.vendor.update({ where: { id }, data: { ...data, sports: { deleteMany: {}, create: sportIds.map((sportId) => ({ sportId })) } } });
  } else {
    await db.vendor.create({ data: { ...data, sports: { create: sportIds.map((sportId) => ({ sportId })) } } });
  }
  done("/admin/vendors");
}
export async function deleteVendor(f: FormData) {
  await requireAdmin();
  const id = s(f, "id");
  if (await db.order.count({ where: { vendorId: id } })) { await db.vendor.update({ where: { id }, data: { active: false } }); } else await db.vendor.delete({ where: { id } });
  done("/admin/vendors");
}

export async function saveVariant(f: FormData) {
  await requireAdmin();
  const id = s(f, "id");
  // deposits are switched off for now: anything that still posts DEPOSIT is saved as a fixed price
  const model = s(f, "pricingModel") === "DEPOSIT" ? "FIXED" : s(f, "pricingModel");
  const data = {
    vendorId: s(f, "vendorId"), category: s(f, "category"), slug: slugify(s(f, "slug") || s(f, "name_en")), name: titleCaseJSON(j(f, "name")), description: j(f, "desc"),
    pricingModel: model, priceTRY: model === "SPECIAL" ? null : n(f, "priceTRY"), priceUSD: model === "SPECIAL" ? null : n(f, "priceUSD"),
    depositPct: null, market: s(f, "market"), audience: s(f, "audience"),
    turnaroundDays: n(f, "turnaroundDays"), needsPreferredDate: f.get("needsPreferredDate") === "on", productionCostIncluded: f.get("productionCostIncluded") === "on",
    athleteConfirmRequired: f.get("athleteConfirmRequired") === "on", contractTerms: s(f, "contract_en") || s(f, "contract_tr") ? j(f, "contract") : null, active: f.get("active") === "on",
  };
  if (id) await db.serviceVariant.update({ where: { id }, data }); else await db.serviceVariant.create({ data });
  done("/admin/services");
}
export async function deleteVariant(f: FormData) {
  await requireAdmin();
  const id = s(f, "id");
  if (await db.order.count({ where: { variantId: id } }) || await db.specialRequest.count({ where: { variantId: id } })) await db.serviceVariant.update({ where: { id }, data: { active: false } });
  else await db.serviceVariant.delete({ where: { id } });
  done("/admin/services");
}

export async function corpDecision(f: FormData) {
  await requireAdmin();
  const approve = s(f, "decision") === "approve";
  await db.user.update({ where: { id: s(f, "id") }, data: { corpStatus: approve ? "APPROVED" : "REJECTED", corporate: { update: { rejectReason: approve ? null : s(f, "reason") || null } } } });
  done("/admin/corporate");
}

/** Special order → admin quotes a price → manual order the customer pays via /pay/{number}. */
export async function quoteRequest(f: FormData) {
  await requireAdmin();
  const req = await db.specialRequest.findUnique({ where: { id: s(f, "id") }, include: { user: true } });
  const price = Number(s(f, "price"));
  if (!req || !(price > 0)) return;
  const market = req.market as Market;
  const gw = gatewayFor(market);
  const corp = req.user?.role === "CORPORATE" && req.user.corpStatus === "APPROVED";
  const order = await db.order.create({
    data: {
      number: newOrderNumber(), userId: req.userId, vendorId: req.vendorId, variantId: req.variantId, requestId: req.id, market, currency: marketCurrency(market), gateway: gw.id,
      pricingModel: "FIXED", fullPrice: price, total: price, dueNow: price, customerType: corp ? "B2B" : "B2C", fullName: req.fullName, email: req.email, phone: req.phone ?? "",
      billingAddress: "", preferredDate: req.preferredDate, notes: req.brief, estimatedDelivery: s(f, "eta") || null,
    },
  });
  await addEvent(order.id, "AWAITING_PAYMENT", "Custom quote created by admin");
  await db.specialRequest.update({ where: { id: req.id }, data: { status: "QUOTED" } });
  done("/admin/requests");
}
export async function closeRequest(f: FormData) {
  await requireAdmin();
  await db.specialRequest.update({ where: { id: s(f, "id") }, data: { status: "CLOSED" } });
  done("/admin/requests");
}

export async function updateOrder(f: FormData) {
  await requireAdmin();
  const id = s(f, "id");
  const o = await db.order.findUniqueOrThrow({ where: { id } });
  const status = s(f, "status");
  await db.order.update({
    where: { id },
    data: {
      estimatedDelivery: s(f, "estimatedDelivery") || null, balancePaid: f.get("balancePaid") === "on", notes: s(f, "notes") || null,
      fullName: s(f, "fullName"), email: s(f, "email").toLowerCase(), phone: s(f, "phone"), billingAddress: s(f, "billingAddress"),
      companyName: s(f, "companyName") || null, taxNumber: s(f, "taxNumber") || null,
    },
  });
  if (f.get("balancePaid") === "on" && !o.balancePaid && o.balanceDue > 0) await addEvent(id, o.status, "Remaining balance (EFT) confirmed");
  if (status !== o.status) await setStatus(id, status, s(f, "note") || undefined);
  done(`/admin/orders/${id}`);
  redirect(`/admin/orders/${id}`);
}

export async function savePromo(f: FormData) {
  await requireAdmin();
  const code = s(f, "code").toUpperCase();
  if (!code) return;
  await db.promoCode.upsert({
    where: { code }, update: { percent: n(f, "percent"), amountTRY: n(f, "amountTRY"), amountUSD: n(f, "amountUSD"), maxUses: n(f, "maxUses"), active: f.get("active") === "on" },
    create: { code, percent: n(f, "percent"), amountTRY: n(f, "amountTRY"), amountUSD: n(f, "amountUSD"), maxUses: n(f, "maxUses") },
  });
  done("/admin/promos");
}
export async function deletePromo(f: FormData) { await requireAdmin(); await db.promoCode.delete({ where: { id: s(f, "id") } }); done("/admin/promos"); }

export async function saveBanner(f: FormData) {
  await requireAdmin();
  const id = s(f, "id");
  const data = { title: j(f, "title"), subtitle: j(f, "subtitle"), cta: j(f, "cta"), href: s(f, "href") || "/athletes", image: s(f, "image") || "#4310bd|#1e1b4b", order: Number(s(f, "order") || 0), active: f.get("active") === "on" };
  if (id) await db.banner.update({ where: { id }, data }); else await db.banner.create({ data });
  done("/admin/banners");
}
export async function deleteBanner(f: FormData) { await requireAdmin(); await db.banner.delete({ where: { id: s(f, "id") } }); done("/admin/banners"); }

export async function saveCms(f: FormData) {
  await requireAdmin();
  const slug = slugify(s(f, "slug"));
  if (!slug) return;
  await db.cmsPage.upsert({ where: { slug }, update: { title: j(f, "title"), body: j(f, "body") }, create: { slug, title: j(f, "title"), body: j(f, "body") } });
  done("/admin/pages");
}

/** Athlete / club application: approve → create an (inactive, empty) Vendor linked to the user; admin then adds services and activates it. */
export async function applicationDecision(f: FormData) {
  await requireAdmin();
  const app = await db.vendorApplication.findUnique({ where: { id: s(f, "id") }, include: { user: true } });
  if (!app) return;
  if (s(f, "decision") !== "approve") {
    await db.vendorApplication.update({ where: { id: app.id }, data: { status: "REJECTED", rejectReason: s(f, "reason") || null } });
    return done("/admin/applications");
  }
  if (app.status === "APPROVED") return;
  const base = slugify(app.displayName) || "vendor";
  let slug = base; for (let i = 2; await db.vendor.findUnique({ where: { slug } }); i++) slug = `${base}-${i}`;
  const text = app.note || app.displayName;
  const allSports = await db.sport.findMany();
  // the sign-up saves the chosen sports as names separated by commas ("Futbol, Basketbol"); whole names only, so "Masa Tenisi" isn't also Tennis
  const low = (x: string) => x.trim().toLocaleLowerCase("tr-TR");
  const wanted = new Set(app.sports.split(/[,;\n]/).map(low).filter(Boolean));
  const matched = allSports.filter((sp) => Object.values(JSON.parse(sp.name) as Record<string, string>).some((nm) => nm && wanted.has(low(nm))));
  const sportIds = matched.map((sp) => sp.id);
  // what the applicant wrote and uploaded at sign-up becomes their profile (same text in every language until they translate it)
  const profile = (() => { try { return JSON.parse(app.profile ?? "{}") as { tagline?: string; cv?: unknown }; } catch { return {}; } })();
  const photos = (() => { try { return JSON.parse(app.images ?? "[]") as string[]; } catch { return []; } })();
  const tagline = profile.tagline || text.slice(0, 90);
  const all = (s: string) => JSON.stringify({ tr: s, en: s, ar: s });
  await db.vendor.create({ data: {
    slug, name: app.displayName, kind: app.kind, audience: "BOTH", active: false, accent: "#4310bd",
    shortDesc: all(tagline), longDesc: all(text), cv: profile.cv ? JSON.stringify(profile.cv) : null,
    images: JSON.stringify(photos.length ? photos : [athletePlaceholder(app.kind, matched.map((sp) => sp.slug))]),
    ownerUserId: app.userId, sports: { create: sportIds.map((sportId) => ({ sportId })) },
  } });
  await db.vendorApplication.update({ where: { id: app.id }, data: { status: "APPROVED", rejectReason: null } });
  done("/admin/applications"); done("/admin/vendors");
}

/** Shows / hides an athlete or club on the site (Athletes, Clubs, search, their profile page). */
export async function setVendorActive(f: FormData) {
  await requireAdmin();
  await db.vendor.update({ where: { id: s(f, "id") }, data: { active: s(f, "active") === "1" } });
  done("/admin/vendors"); done("/admin/applications");
}
