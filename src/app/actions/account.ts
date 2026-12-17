"use server";
import { revalidatePath } from "next/cache";
import { db } from "@/lib/db";
import { getUser, checkPassword, hashPassword } from "@/lib/auth";
import { isLocale } from "@/lib/i18n-core";
import { getAT } from "@/lib/account-i18n";
import type { FormState } from "./auth";

const str = (f: FormData, k: string) => String(f.get(k) ?? "").trim();
const loc = (f: FormData) => { const l = str(f, "locale"); return isLocale(l) ? l : "en"; };

export async function updateProfileAction(_: FormState, f: FormData): Promise<FormState> {
  const a = getAT(loc(f)); const user = await getUser();
  if (!user) return { error: "Please sign in." };
  const fullName = str(f, "fullName");
  if (!fullName) return { error: a.nameReq };
  await db.user.update({ where: { id: user.id }, data: { fullName: fullName.slice(0, 120), phone: str(f, "phone").slice(0, 40) || null } });
  revalidatePath("/", "layout");
  return { ok: a.saved };
}

export async function changePasswordAction(_: FormState, f: FormData): Promise<FormState> {
  const a = getAT(loc(f)); const user = await getUser();
  if (!user) return { error: "Please sign in." };
  const row = await db.user.findUnique({ where: { id: user.id } });
  if (!row || !(await checkPassword(String(f.get("current") ?? ""), row.passwordHash))) return { error: a.pwWrong };
  const next = String(f.get("next") ?? "");
  if (next.length < 8) return { error: a.pwShort };
  await db.user.update({ where: { id: user.id }, data: { passwordHash: await hashPassword(next) } });
  return { ok: a.pwChanged };
}

/** Heart button on a vendor page / favorites list: adds the vendor if missing, removes it if saved. */
export async function toggleFavoriteAction(f: FormData) {
  const user = await getUser(); if (!user) return;
  const vendorId = str(f, "vendorId");
  const vendor = await db.vendor.findUnique({ where: { id: vendorId } });
  if (!vendor) return;
  const key = { userId_vendorId: { userId: user.id, vendorId } };
  if (await db.favorite.findUnique({ where: key })) await db.favorite.delete({ where: key });
  else await db.favorite.create({ data: { userId: user.id, vendorId } });
  revalidatePath("/", "layout");
}
