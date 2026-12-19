/*
  Every service this visitor may see in their market, as flat cards for the marketplace.
  (The homepage builds its own list; this is the same rules: market, audience, priced or special.)
*/
import { db } from "./db";
import type { SessionUser } from "./auth";
import { formatMoney, type Currency, type Market } from "./market";
import { canSee, effectiveAudience, inMarket, priceFor } from "./visibility";
import { L, type Locale } from "./i18n-core";

export type MarketService = {
  id: string; slug: string; name: string; href: string; buyHref: string;
  category: string; model: string; price: string | null; priceNum: number | null; days: number | null;
  vendor: string; vendorSlug: string; vendorImage: string; vendorKind: string; vendorRank: number;
  sport: string; sports: string[]; sales: number; createdAt: number; b2b: boolean;
};

export async function loadServices(opts: { user: SessionUser | null; market: Market; locale: Locale; currency: Currency }): Promise<MarketService[]> {
  const { user, market, locale, currency } = opts;
  const p = (s: string) => `/${locale}${s}`;
  const variants = await db.serviceVariant.findMany({
    where: { active: true, vendor: { active: true } },
    include: { vendor: { include: { sports: { include: { sport: true } } } } },
    orderBy: [{ salesCount: "desc" }, { createdAt: "desc" }],
  });
  return variants
    .filter((x) => inMarket(x.market, market) && canSee(effectiveAudience(x.vendor.audience, x.audience), user))
    .filter((x) => x.pricingModel === "SPECIAL" || priceFor(x, market) != null)
    .map((x) => {
      const special = x.pricingModel === "SPECIAL";
      const num = special ? null : priceFor(x, market);
      return {
        id: x.id, slug: x.slug, name: L(x.name, locale),
        href: p(`/athlete/${x.vendor.slug}/${x.slug}`),
        buyHref: special ? p(`/request/${x.vendor.slug}/${x.slug}`) : p(`/checkout/${x.vendor.slug}/${x.slug}`),
        category: x.category, model: x.pricingModel,
        price: num == null ? null : formatMoney(num, currency, locale), priceNum: num, days: x.turnaroundDays,
        vendor: x.vendor.name, vendorSlug: x.vendor.slug, vendorImage: (JSON.parse(x.vendor.images) as string[])[0] ?? "",
        vendorKind: x.vendor.kind, vendorRank: x.vendor.rankScore,
        sport: x.vendor.sports[0] ? L(x.vendor.sports[0].sport.name, locale) : "", sports: x.vendor.sports.map((s) => s.sport.slug),
        sales: x.salesCount, createdAt: x.createdAt.getTime(),
        b2b: effectiveAudience(x.vendor.audience, x.audience) === "B2B",
      };
    });
}
