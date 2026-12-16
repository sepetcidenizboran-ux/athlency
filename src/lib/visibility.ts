import type { SessionUser } from "./auth";
import { isApprovedCorporate } from "./auth";
import type { Market } from "./market";

type Aud = "B2C" | "B2B" | "BOTH" | string;
/** Stricter of vendor + variant audience. */
export function effectiveAudience(vendorAud: Aud, variantAud: Aud): "B2C" | "B2B" | "BOTH" {
  if (vendorAud === "B2B" || variantAud === "B2B") return "B2B";
  if (vendorAud === "BOTH" || variantAud === "BOTH") return "BOTH";
  return "B2C";
}
export function canSee(aud: Aud, user: SessionUser | null) {
  return aud !== "B2B" || isApprovedCorporate(user);
}
/** BOTH is buyable by individuals and approved corporates; B2B only by approved corporates; B2C by individuals + corporates alike. */
export function canBuy(aud: Aud, user: SessionUser | null) {
  if (aud === "B2B") return isApprovedCorporate(user);
  return true;
}
export const inMarket = (variantMarket: string, m: Market) => variantMarket === "BOTH" || variantMarket === m;
export function priceFor(v: { priceTRY: number | null; priceUSD: number | null }, m: Market) {
  return m === "TR" ? v.priceTRY : v.priceUSD;
}
