import { SignJWT, jwtVerify } from "jose";
import { cookies } from "next/headers";
import bcrypt from "bcryptjs";
import { db } from "./db";

const secret = () => new TextEncoder().encode(process.env.AUTH_SECRET || "dev-only-change-me-please-32-chars-min");
const COOKIE = "ath_session";

export const hashPassword = (p: string) => bcrypt.hash(p, 10);
export const checkPassword = (p: string, h: string) => bcrypt.compare(p, h);

export async function createSession(userId: string) {
  const token = await new SignJWT({ uid: userId }).setProtectedHeader({ alg: "HS256" })
    .setExpirationTime("14d").sign(secret());
  (await cookies()).set(COOKIE, token, { httpOnly: true, sameSite: "lax", path: "/", maxAge: 60 * 60 * 24 * 14, secure: process.env.NODE_ENV === "production" });
}
export async function destroySession() { (await cookies()).delete(COOKIE); }

export async function getUser() {
  const token = (await cookies()).get(COOKIE)?.value;
  if (!token) return null;
  try {
    const { payload } = await jwtVerify(token, secret());
    return await db.user.findUnique({ where: { id: String(payload.uid) }, include: { corporate: true } });
  } catch { return null; }
}
export type SessionUser = NonNullable<Awaited<ReturnType<typeof getUser>>>;
export const isApprovedCorporate = (u: SessionUser | null) => !!u && u.role === "CORPORATE" && u.corpStatus === "APPROVED";

export async function requireAdmin() {
  const u = await getUser();
  if (!u || u.role !== "ADMIN") { const { redirect } = await import("next/navigation"); redirect("/en/login?next=/admin"); }
  return u!;
}
