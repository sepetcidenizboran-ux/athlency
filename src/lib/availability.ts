/*
  Availability of athletes and clubs for in-person services. A day is open when the athlete marked it
  (VendorAvailability) and no confirmed order sits on it yet. Customers can only pick open days.
*/
import { db } from "./db";
import { horizonEnd, isYmd, todayTR } from "./calendar";

/** Services done in person on a given day use the calendar (meet & greet, training, talks, launches, matchdays, camps…). */
export const usesCalendar = (v: { category: string; pricingModel: string; needsPreferredDate: boolean }) =>
  v.category !== "DIGITAL" && v.category !== "PRODUCTS" && (v.needsPreferredDate || v.pricingModel === "SPECIAL");

/** Orders that hold their day: paid and not cancelled. */
export const BOOKED_STATUSES = ["PAYMENT_RECEIVED", "PENDING_APPROVAL", "SENT_TO_ATHLETE", "ATHLETE_APPROVED", "DELIVERED"];

export type Availability = { today: string; open: string[]; booked: string[]; marked: string[] };

/** The vendor's calendar from today on: the days they marked, the days already booked, and what is still open. */
export async function availabilityOf(vendorId: string): Promise<Availability> {
  const today = todayTR();
  const [days, orders] = await Promise.all([
    db.vendorAvailability.findMany({ where: { vendorId, date: { gte: today } }, orderBy: { date: "asc" }, select: { date: true } }),
    db.order.findMany({ where: { vendorId, status: { in: BOOKED_STATUSES }, preferredDate: { gte: today } }, select: { preferredDate: true } }),
  ]);
  const booked = [...new Set(orders.map((o) => o.preferredDate).filter((d): d is string => !!d && isYmd(d)))].sort();
  const marked = days.map((d) => d.date);
  const taken = new Set(booked);
  return { today, marked, booked, open: marked.filter((d) => !taken.has(d)) };
}

/**
 * Checks the day a customer picked. With open days, one of them is required; with none yet, the request / order
 * goes ahead without a date and the athlete proposes one.
 */
export async function checkPickedDate(vendorId: string, date: string): Promise<"ok" | "required" | "unavailable"> {
  const { open, today } = await availabilityOf(vendorId);
  if (!date) return open.length ? "required" : "ok";
  if (!isYmd(date) || date < today || date > horizonEnd(today)) return "unavailable";
  return open.includes(date) ? "ok" : "unavailable";
}
