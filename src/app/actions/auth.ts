"use server";
import { redirect } from "next/navigation";
import { db } from "@/lib/db";
import { createSession, destroySession, checkPassword, hashPassword } from "@/lib/auth";
import { randomBytes } from "node:crypto";
import { isLocale } from "@/lib/i18n-core";
import { getDict } from "@/lib/dict";
import { getPT } from "@/lib/profile-i18n";
import { cvFromForm } from "@/lib/cv";
import { pwMissing } from "@/lib/password";
import { L } from "@/lib/i18n-core";
import { checkPhotos, filesOf, MAX_PHOTOS, savePhotos } from "@/lib/storage";

const loc = (v: FormDataEntryValue | null) => (typeof v === "string" && isLocale(v) ? v : "en");
const str = (f: FormData, k: string) => String(f.get(k) ?? "").trim();
const safeNext = (n: string, l: string) => (n.startsWith("/") && !n.startsWith("//") ? n : `/${l}/account`);

export async function signOutAction(f: FormData) {
  await destroySession();
  redirect(`/${loc(f.get("locale"))}`);
}

// field: the form field an error belongs to (multi-step forms jump back to it)
export type FormState = { error?: string; ok?: string; field?: string } | undefined;

export async function loginAction(_: FormState, f: FormData): Promise<FormState> {
  const l = loc(f.get("locale"));
  const user = await db.user.findUnique({ where: { email: str(f, "email").toLowerCase() } });
  if (!user || !(await checkPassword(String(f.get("password")), user.passwordHash))) return { error: getDict(l).badCreds };
  await createSession(user.id);
  redirect(user.role === "ADMIN" && !str(f, "next") ? "/admin" : safeNext(str(f, "next"), l));
}

export async function registerAction(_: FormState, f: FormData): Promise<FormState> {
  const l = loc(f.get("locale"));
  const email = str(f, "email").toLowerCase();
  const password = String(f.get("password") ?? "");
  if (password.length < 8) return { error: "Password must be at least 8 characters." };
  if (await db.user.findUnique({ where: { email } })) return { error: getDict(l).emailTaken };
  const corporate = f.get("corporate") === "1";
  const user = await db.user.create({
    data: {
      email, passwordHash: await hashPassword(password), fullName: str(f, "fullName"), phone: str(f, "phone") || null,
      role: corporate ? "CORPORATE" : "CUSTOMER", corpStatus: corporate ? "PENDING" : null,
      corporate: corporate ? { create: { companyName: str(f, "company"), taxNumber: str(f, "tax"), billingAddress: str(f, "address"), contactPhone: str(f, "phone") || null } } : undefined,
    },
  });
  await createSession(user.id);
  redirect(corporate ? `/${l}/account?pending=1` : safeNext(str(f, "next"), l));
}

export async function forgotAction(_: FormState, f: FormData): Promise<FormState> {
  const l = loc(f.get("locale"));
  const user = await db.user.findUnique({ where: { email: str(f, "email").toLowerCase() } });
  let link: string | undefined;
  if (user) {
    const token = randomBytes(24).toString("hex");
    await db.passwordReset.create({ data: { userId: user.id, token, expiresAt: new Date(Date.now() + 3600_000) } });
    // No mail provider in Phase 1: the link is logged server-side (and shown in dev only).
    console.log(`[password-reset] /${l}/reset/${token}`);
    if (process.env.NODE_ENV !== "production") link = `/${l}/reset/${token}`;
  }
  return { ok: link ? `resetSent|${link}` : "resetSent" };
}

export async function resetAction(_: FormState, f: FormData): Promise<FormState> {
  const l = loc(f.get("locale"));
  const pr = await db.passwordReset.findUnique({ where: { token: str(f, "token") } });
  if (!pr || pr.usedAt || pr.expiresAt < new Date()) return { error: "Link expired." };
  const pw = String(f.get("password") ?? "");
  if (pw.length < 8) return { error: "Password must be at least 8 characters." };
  await db.user.update({ where: { id: pr.userId }, data: { passwordHash: await hashPassword(pw) } });
  await db.passwordReset.update({ where: { id: pr.id }, data: { usedAt: new Date() } });
  redirect(`/${l}/login`);
}

/** Athlete / club self-registration: creates the account (role ATHLETE|CLUB) plus a PENDING application for admin review. */
export async function applyAction(_: FormState, f: FormData): Promise<FormState> {
  const l = loc(f.get("locale"));
  const kind = str(f, "kind") === "CLUB" ? "CLUB" : "ATHLETE";
  const email = str(f, "email").toLowerCase();
  const password = String(f.get("password") ?? "");
  const displayName = str(f, "displayName");
  const p = getPT(l);
  if (!str(f, "fullName") || !email) return { error: "Please fill in all required fields.", field: "fullName" };
  if (pwMissing(password).length) return { error: p.pwWeak, field: "password" };
  if (password !== String(f.get("password2") ?? "")) return { error: p.pwMismatch, field: "password2" };
  // sports: picked from our list (slugs) and / or "Other" with a typed name; saved as names, which the approval matches
  const known = await db.sport.findMany({ where: { slug: { in: f.getAll("sport").map(String) } } });
  const other = f.getAll("sport").includes("other") ? str(f, "sport_other").slice(0, 40) : "";
  const sports = [...known.map((sp) => L(sp.name, "tr")), other].filter(Boolean).slice(0, kind === "CLUB" ? 20 : 1).join(", ");
  if (!displayName) return { error: "Please fill in all required fields.", field: "displayName" };
  if (!sports) return { error: p.sportRequired, field: "sports" };
  if (await db.user.findUnique({ where: { email } })) return { error: getDict(l).emailTaken, field: "email" };
  // photos are checked before anything is saved
  const main = filesOf(f, "photo").slice(0, 1);
  if (!main.length) return { error: p.photoRequired, field: "photo" };
  const checked = await checkPhotos([...main, ...filesOf(f, "gallery").slice(0, MAX_PHOTOS - 1)]);
  if ("error" in checked) return { error: p[checked.error], field: "photo" };
  const profile = { tagline: str(f, "tagline").slice(0, 160), cv: cvFromForm(f, l) };
  const user = await db.user.create({
    data: {
      email, passwordHash: await hashPassword(password), fullName: str(f, "fullName"), phone: str(f, "phone") || null, role: kind,
      application: { create: {
        kind, displayName, sports, socialUrl: str(f, "socialUrl") || null, note: str(f, "note").slice(0, 2000) || null,
        profile: JSON.stringify(profile),
      } },
    },
  });
  const images = await savePhotos(checked.ok, `applicants/${user.id}`);
  await db.vendorApplication.update({ where: { userId: user.id }, data: { images: JSON.stringify(images) } });
  await createSession(user.id);
  redirect(`/${l}/account?pending=1`);
}
