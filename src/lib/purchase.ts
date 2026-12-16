import { db } from "./db";
import type { SessionUser } from "./auth";
import { isApprovedCorporate } from "./auth";
import type { Market } from "./market";
import { canSee, effectiveAudience, inMarket, priceFor } from "./visibility";

/** Single source of truth: may this user see/buy this vendor+variant in this market? */
export async function resolvePurchasable(vendorSlug: string, variantSlug: string, user: SessionUser | null, market: Market) {
  const vendor = await db.vendor.findUnique({ where: { slug: vendorSlug } });
  if (!vendor?.active) return null;
  const variant = await db.serviceVariant.findUnique({ where: { vendorId_slug: { vendorId: vendor.id, slug: variantSlug } } });
  if (!variant?.active || !inMarket(variant.market, market)) return null;
  const aud = effectiveAudience(vendor.audience, variant.audience);
  if (!canSee(aud, user)) return null;
  const blockedCorp = user?.role === "CORPORATE" && !isApprovedCorporate(user);
  return { vendor, variant, aud, blocked: blockedCorp, price: priceFor(variant, market) };
}
export async function lookupPromo(code: string | undefined, currency: "TRY" | "USD") {
  if (!code) return null;
  const p = await db.promoCode.findUnique({ where: { code: code.trim().toUpperCase() } });
  if (!p?.active || (p.expiresAt && p.expiresAt < new Date()) || (p.maxUses && p.usedCount >= p.maxUses)) return null;
  return { code: p.code, percent: p.percent, amount: currency === "TRY" ? p.amountTRY : p.amountUSD };
}
