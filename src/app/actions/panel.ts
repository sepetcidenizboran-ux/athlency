"use server";
import { revalidatePath } from "next/cache";
import { db } from "@/lib/db";
import { getUser } from "@/lib/auth";
import { isLocale } from "@/lib/i18n-core";
import { getAT } from "@/lib/account-i18n";
import { setStatus } from "@/lib/orders";
import type { FormState } from "./auth";
import { cvFromForm, parseCV } from "@/lib/cv";
import { getPT } from "@/lib/profile-i18n";
import { athletePlaceholder, isStandIn } from "@/lib/covers";
import { checkPhotos, deletePhoto, filesOf, MAX_PHOTOS, savePhotos } from "@/lib/storage";
import { horizonEnd, isYmd, todayTR } from "@/lib/calendar";

const str = (f: FormData, k: string) => String(f.get(k) ?? "").trim();
const loc = (f: FormData) => { const l = str(f, "locale"); return isLocale(l) ? l : "en"; };

/** The signed-in athlete/club and their own vendor profile, or null. Every vendor action goes through this. */
async function myVendor() {
  const user = await getUser();
  if (!user || (user.role !== "ATHLETE" && user.role !== "CLUB")) return null;
  const vendor = await db.vendor.findUnique({ where: { ownerUserId: user.id } });
  return vendor ? { user, vendor } : null;
}

/** Athlete steps on an order sent to them: accept / decline, then mark delivered. Only their own orders, only valid steps. */
export async function orderStepAction(_: FormState, f: FormData): Promise<FormState> {
  const a = getAT(loc(f)); const me = await myVendor();
  if (!me) return { error: "Not allowed." };
  const o = await db.order.findUnique({ where: { id: str(f, "orderId") } });
  if (!o || o.vendorId !== me.vendor.id) return { error: "Not allowed." };
  const step = str(f, "step"); const note = str(f, "note").slice(0, 500);
  if (step === "accept" && o.status === "SENT_TO_ATHLETE") await setStatus(o.id, "ATHLETE_APPROVED", note ? `Athlete accepted: ${note}` : "Athlete accepted");
  else if (step === "decline" && o.status === "SENT_TO_ATHLETE") {
    if (!note) return { error: a.declineReason };
    await setStatus(o.id, "PENDING_APPROVAL", `Athlete declined: ${note}`);
  } else if (step === "deliver" && o.status === "ATHLETE_APPROVED") await setStatus(o.id, "DELIVERED", note ? `Delivered: ${note}` : "Delivered by athlete");
  else return { error: a.orderLocked };
  revalidatePath("/", "layout");
  return { ok: a.orderUpdated };
}

export async function toggleServiceAction(f: FormData) {
  const me = await myVendor(); if (!me) return;
  const v = await db.serviceVariant.findUnique({ where: { id: str(f, "variantId") } });
  if (!v || v.vendorId !== me.vendor.id) return;
  await db.serviceVariant.update({ where: { id: v.id }, data: { active: !v.active } });
  revalidatePath("/", "layout");
}

export async function updateShopAction(_: FormState, f: FormData): Promise<FormState> {
  const l = loc(f); const a = getAT(l); const me = await myVendor();
  if (!me) return { error: "Not allowed." };
  const merge = (cur: string, text: string) => JSON.stringify({ ...(JSON.parse(cur) as Record<string, string>), [l]: text });
  await db.vendor.update({ where: { id: me.vendor.id }, data: {
    shortDesc: merge(me.vendor.shortDesc, str(f, "short").slice(0, 160)), longDesc: merge(me.vendor.longDesc, str(f, "long").slice(0, 2000)),
    cv: JSON.stringify(cvFromForm(f, l, parseCV(me.vendor.cv))),
  } });
  revalidatePath("/", "layout");
  return { ok: a.saved };
}

// ── profile photos (the first one is the main photo on the profile and on cards) ──
const photosOf = (images: string) => { try { return (JSON.parse(images) as string[]).filter((x) => !isStandIn(x)); } catch { return []; } };
async function savePhotoList(vendor: { id: string; kind: string }, photos: string[]) {
  const sports = await db.vendorSport.findMany({ where: { vendorId: vendor.id }, include: { sport: true } });
  const images = photos.length ? photos : [athletePlaceholder(vendor.kind, sports.map((s) => s.sport.slug))];
  await db.vendor.update({ where: { id: vendor.id }, data: { images: JSON.stringify(images) } });
  revalidatePath("/", "layout");
}

export async function addPhotosAction(_: FormState, f: FormData): Promise<FormState> {
  const p = getPT(loc(f)); const me = await myVendor();
  if (!me) return { error: "Not allowed." };
  const photos = photosOf(me.vendor.images);
  const files = filesOf(f, "photos");
  if (!files.length) return undefined;
  if (photos.length + files.length > MAX_PHOTOS) return { error: p.maxPhotos };
  const checked = await checkPhotos(files);
  if ("error" in checked) return { error: p[checked.error] };
  await savePhotoList(me.vendor, [...photos, ...(await savePhotos(checked.ok, `vendors/${me.vendor.id}`))]);
  return { ok: p.photosSaved };
}

/** Photo buttons on the profile page: make main / delete, by position. */
export async function photoStepAction(f: FormData) {
  const me = await myVendor();
  if (!me) return;
  const photos = photosOf(me.vendor.images);
  const i = Number(str(f, "i"));
  if (!Number.isInteger(i) || i < 0 || i >= photos.length) return;
  if (str(f, "do") === "main") await savePhotoList(me.vendor, [photos[i], ...photos.filter((_, k) => k !== i)]);
  if (str(f, "do") === "delete") {
    await savePhotoList(me.vendor, photos.filter((_, k) => k !== i));
    if (photos[i].startsWith(`/uploads/vendors/${me.vendor.id}/`)) await deletePhoto(photos[i]);
  }
}

export async function updateCompanyAction(_: FormState, f: FormData): Promise<FormState> {
  const a = getAT(loc(f)); const user = await getUser();
  if (!user || user.role !== "CORPORATE") return { error: "Not allowed." };
  const companyName = str(f, "company"), taxNumber = str(f, "tax"), billingAddress = str(f, "address");
  if (!companyName || !taxNumber || !billingAddress) return { error: a.companyReq };
  await db.corporateProfile.upsert({
    where: { userId: user.id }, update: { companyName, taxNumber, billingAddress, contactPhone: str(f, "phone") || null },
    create: { userId: user.id, companyName, taxNumber, billingAddress, contactPhone: str(f, "phone") || null },
  });
  revalidatePath("/", "layout");
  return { ok: a.saved };
}

/**
 * Opens (on) or closes (off) days in the athlete's / club's availability calendar. Called straight from the calendar,
 * one tap or one "select weekends" at a time. Only today … the booking horizon; anything else is ignored.
 */
export async function setAvailabilityAction(dates: string[], on: boolean): Promise<{ ok: boolean }> {
  const me = await myVendor();
  if (!me || !Array.isArray(dates)) return { ok: false };
  const today = todayTR(), end = horizonEnd(today);
  const days = [...new Set(dates.map(String))].filter((d) => isYmd(d) && d >= today && d <= end).slice(0, 400);
  if (!days.length) return { ok: true };
  const vendorId = me.vendor.id;
  if (on) {
    const have = new Set((await db.vendorAvailability.findMany({ where: { vendorId, date: { in: days } }, select: { date: true } })).map((x) => x.date));
    const add = days.filter((d) => !have.has(d));
    if (add.length) await db.vendorAvailability.createMany({ data: add.map((date) => ({ vendorId, date })) });
  } else {
    await db.vendorAvailability.deleteMany({ where: { vendorId, date: { in: days } } });
  }
  revalidatePath(`/[locale]/athlete/${me.vendor.slug}`, "page");
  return { ok: true };
}
