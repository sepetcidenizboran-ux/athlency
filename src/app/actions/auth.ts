"use server";
import { redirect } from "next/navigation";
import { db } from "@/lib/db";
import { createSession, destroySession, checkPassword, hashPassword } from "@/lib/auth";
import { randomBytes } from "node:crypto";
import { isLocale } from "@/lib/i18n-core";
import { getDict } from "@/lib/dict";

const loc = (v: FormDataEntryValue | null) => (typeof v === "string" && isLocale(v) ? v : "en");
const str = (f: FormData, k: string) => String(f.get(k) ?? "").trim();
const safeNext = (n: string, l: string) => (n.startsWith("/") && !n.startsWith("//") ? n : `/${l}/account`);

export async function signOutAction(f: FormData) {
  await destroySession();
  redirect(`/${loc(f.get("locale"))}`);
}

export type FormState = { error?: string; ok?: string } | undefined;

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
  if (!displayName || !str(f, "sports") || !str(f, "fullName")) return { error: "Please fill in all required fields." };
  if (password.length < 8) return { error: "Password must be at least 8 characters." };
  if (await db.user.findUnique({ where: { email } })) return { error: getDict(l).emailTaken };
  const user = await db.user.create({
    data: {
      email, passwordHash: await hashPassword(password), fullName: str(f, "fullName"), phone: str(f, "phone") || null, role: kind,
      application: { create: { kind, displayName, sports: str(f, "sports"), socialUrl: str(f, "socialUrl") || null, note: str(f, "note") || null } },
    },
  });
  await createSession(user.id);
  redirect(`/${l}/account?pending=1`);
}
