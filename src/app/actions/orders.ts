"use server";
import { redirect } from "next/navigation";
import { headers } from "next/headers";
import { db } from "@/lib/db";
import { getUser } from "@/lib/auth";
import { getMarket } from "@/lib/market-server";
import { marketCurrency } from "@/lib/market";
import { resolvePurchasable, lookupPromo } from "@/lib/purchase";
import { computeAmounts } from "@/lib/pricing";
import { gatewayFor, gatewayById } from "@/lib/gateways";
import { newOrderNumber, addEvent, markPaid } from "@/lib/orders";
import { isLocale } from "@/lib/i18n-core";
import type { FormState } from "./auth";
import { checkPickedDate, usesCalendar } from "@/lib/availability";
import { getCT } from "@/lib/calendar-i18n";

const s = (f: FormData, k: string) => String(f.get(k) ?? "").trim();
const locOf = (f: FormData) => (isLocale(s(f, "locale")) ? s(f, "locale") : "en");

async function origin() {
  const h = await headers();
  return `${h.get("x-forwarded-proto") ?? "http"}://${h.get("host")}`;
}

export async function placeOrderAction(_: FormState, f: FormData): Promise<FormState> {
  const locale = locOf(f);
  const [user, market] = await Promise.all([getUser(), getMarket()]);
  const r = await resolvePurchasable(s(f, "vendor"), s(f, "variant"), user, market);
  if (!r || r.blocked || r.variant.pricingModel === "SPECIAL" || r.price == null) return { error: "This service is not available for purchase." };
  if (r.aud === "B2B" && !(user?.role === "CORPORATE")) return { error: "Corporate account required." };
  const corporate = user?.role === "CORPORATE" && user.corpStatus === "APPROVED";
  const need = ["fullName", "email", "phone", "billing"];
  if (corporate) need.push("company", "tax");
  if (need.some((k) => !s(f, k))) return { error: "Please fill in all required fields." };
  if (f.get("kvkk") !== "on" || f.get("terms") !== "on") return { error: "Please accept the consent checkboxes." };
  if (usesCalendar(r.variant)) {
    const d = await checkPickedDate(r.vendor.id, s(f, "date"));
    if (d !== "ok") return { error: getCT(locale)[d] };
  }
  const currency = marketCurrency(market);
  const promo = await lookupPromo(s(f, "promo"), currency);
  const amt = computeAmounts({ pricingModel: r.variant.pricingModel, fullPrice: r.price, depositPct: r.variant.depositPct, promo });
  if (amt.dueNow <= 0) return { error: "This promo code cannot be applied to this order." };
  const gw = gatewayFor(market);
  const order = await db.order.create({
    data: {
      number: newOrderNumber(), userId: user?.id, vendorId: r.vendor.id, variantId: r.variant.id, market, currency, gateway: gw.id,
      pricingModel: r.variant.pricingModel, fullPrice: r.price, discount: amt.discount, total: amt.total, depositPct: r.variant.depositPct,
      dueNow: amt.dueNow, balanceDue: amt.balanceDue, promoCode: promo?.code, customerType: corporate ? "B2B" : "B2C",
      fullName: s(f, "fullName"), companyName: s(f, "company") || null, email: s(f, "email").toLowerCase(), phone: s(f, "phone"),
      billingAddress: s(f, "billing"), taxNumber: s(f, "tax") || null, preferredDate: s(f, "date") || null, notes: s(f, "notes") || null,
    },
  });
  await addEvent(order.id, "AWAITING_PAYMENT", "Order created");
  const session = await gw.createCheckout({ orderNumber: order.number, amount: order.dueNow, email: order.email, locale, origin: await origin() });
  redirect(session.redirectUrl);
}

export async function submitRequestAction(_: FormState, f: FormData): Promise<FormState> {
  const locale = locOf(f);
  const [user, market] = await Promise.all([getUser(), getMarket()]);
  const r = await resolvePurchasable(s(f, "vendor"), s(f, "variant"), user, market);
  if (!r || r.blocked || r.variant.pricingModel !== "SPECIAL") return { error: "This service is not available." };
  if (!s(f, "fullName") || !s(f, "email") || !s(f, "brief")) return { error: "Please fill in all required fields." };
  if (f.get("kvkk") !== "on") return { error: "Please accept the consent checkbox." };
  if (usesCalendar(r.variant)) {
    const d = await checkPickedDate(r.vendor.id, s(f, "date"));
    if (d !== "ok") return { error: getCT(locale)[d] };
  }
  await db.specialRequest.create({
    data: { vendorId: r.vendor.id, variantId: r.variant.id, userId: user?.id, fullName: s(f, "fullName"), email: s(f, "email").toLowerCase(),
      phone: s(f, "phone") || null, brief: s(f, "brief"), preferredDate: s(f, "date") || null, notes: s(f, "notes") || null, market },
  });
  redirect(`/${locale}/request/${r.vendor.slug}/${r.variant.slug}?sent=1`);
}

/** Manual (admin-quoted) orders arrive without billing info; the customer completes it here, then pays. */
export async function completeBillingAction(_: FormState, f: FormData): Promise<FormState> {
  const locale = locOf(f);
  const order = await db.order.findUnique({ where: { number: s(f, "number") } });
  if (!order || order.status !== "AWAITING_PAYMENT") return { error: "Order not found." };
  if (!s(f, "billing") || !s(f, "phone")) return { error: "Please fill in all required fields." };
  if (order.customerType === "B2B" && (!s(f, "company") || !s(f, "tax"))) return { error: "Company and tax number are required." };
  if (f.get("kvkk") !== "on" || f.get("terms") !== "on") return { error: "Please accept the consent checkboxes." };
  await db.order.update({ where: { id: order.id }, data: { billingAddress: s(f, "billing"), phone: s(f, "phone"), companyName: s(f, "company") || order.companyName, taxNumber: s(f, "tax") || order.taxNumber, consentAt: new Date() } });
  redirect(`/${locale}/pay/${order.number}`);
}

export async function mockPayAction(f: FormData) {
  const locale = locOf(f);
  const number = s(f, "number");
  const order = await db.order.findUnique({ where: { number } });
  if (!order) redirect(`/${locale}`);
  if (f.get("result") === "ok") await markPaid(number, gatewayById(order!.gateway).id.toLowerCase() + "_mock_" + number);
  redirect(`/${locale}/order/${number}?paid=${f.get("result") === "ok" ? 1 : 0}`);
}
