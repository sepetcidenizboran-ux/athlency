import { notFound } from "next/navigation";
import { db } from "./db";
import type { SessionUser } from "./auth";

/** Page guards for the role panels (the layout already guarantees a signed-in user). */
export function needRole(user: SessionUser | null, ...roles: string[]) {
  if (!user || !roles.includes(user.role)) notFound();
  return user;
}
export const VENDOR_ROLES = ["ATHLETE", "CLUB"];
export async function vendorOf(userId: string) {
  return db.vendor.findUnique({ where: { ownerUserId: userId }, include: { variants: { orderBy: { createdAt: "asc" } }, sports: { include: { sport: true } } } });
}
export const OPEN_STATUSES = ["AWAITING_PAYMENT", "PAYMENT_RECEIVED", "PENDING_APPROVAL", "SENT_TO_ATHLETE", "ATHLETE_APPROVED"];
export const PAID_STATUSES = ["PAYMENT_RECEIVED", "PENDING_APPROVAL", "SENT_TO_ATHLETE", "ATHLETE_APPROVED", "DELIVERED"];
