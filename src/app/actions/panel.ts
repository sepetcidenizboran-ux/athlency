"use server";
import { revalidatePath } from "next/cache";
import { db } from "@/lib/db";
import { getUser } from "@/lib/auth";
import { isLocale } from "@/lib/i18n-core";
import { getAT } from "@/lib/account-i18n";
import { setStatus } from "@/lib/orders";
import type { FormState } from "./auth";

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
  } });
  revalidatePath("/", "layout");
  return { ok: a.saved };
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
