import { db } from "./db";
import { randomBytes } from "node:crypto";

export function newOrderNumber() {
  return "ATH-" + randomBytes(4).toString("hex").toUpperCase();
}
export async function addEvent(orderId: string, status: string, note?: string) {
  await db.orderEvent.create({ data: { orderId, status, note } });
}
export async function setStatus(orderId: string, status: string, note?: string) {
  await db.order.update({ where: { id: orderId }, data: { status } });
  await addEvent(orderId, status, note);
}
/** Called by the mock pay page and by real webhooks after verified payment. */
export async function markPaid(orderNumber: string, reference: string) {
  const o = await db.order.findUnique({ where: { number: orderNumber } });
  if (!o || o.status !== "AWAITING_PAYMENT") return o;
  await db.payment.create({ data: { orderId: o.id, gateway: o.gateway, reference, amount: o.dueNow, currency: o.currency, status: "SUCCESS" } });
  await setStatus(o.id, "PAYMENT_RECEIVED", "Online payment confirmed");
  await setStatus(o.id, "PENDING_APPROVAL", "Awaiting admin approval");
  await db.serviceVariant.update({ where: { id: o.variantId }, data: { salesCount: { increment: 1 } } });
  if (o.promoCode) await db.promoCode.updateMany({ where: { code: o.promoCode }, data: { usedCount: { increment: 1 } } });
  return o;
}
