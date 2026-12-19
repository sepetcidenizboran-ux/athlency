import { db } from "./db";
import type { SessionUser } from "./auth";
import type { Market } from "./market";
import { canSee, effectiveAudience, inMarket, priceFor } from "./visibility";
import { L, type Locale } from "./i18n-core";
import { norm } from "./search-norm";

export type Query = { q?: string; sport?: string; aud?: string; category?: string; min?: number; max?: number; sort?: string; kind?: string; b2bOnly?: boolean };

/** `includeEmpty`: also list published profiles that have no services yet (athletes / clubs pages), unless a service filter is set. */
export async function loadVendors(opts: { user: SessionUser | null; market: Market; locale: Locale; includeEmpty?: boolean } & Query) {
  const { user, market, locale } = opts;
  const vendors = await db.vendor.findMany({
    where: { active: true },
    include: { sports: { include: { sport: true } }, variants: { where: { active: true } } },
  });
  const q = opts.q ? norm(opts.q) : "";
  const rows = vendors.map((v) => {
    const visible = v.variants.filter((x) => inMarket(x.market, market) && canSee(effectiveAudience(v.audience, x.audience), user));
    return { v, visible };
  }).filter(({ v, visible }) => {
    const empty = !v.variants.length && !!opts.includeEmpty && !opts.aud && !opts.category && opts.min == null && opts.max == null && !opts.b2bOnly;
    if (!visible.length && !empty) return false;
    if (opts.kind && v.kind !== opts.kind) return false;
    if (opts.b2bOnly && !visible.some((x) => effectiveAudience(v.audience, x.audience) !== "B2C")) return false;
    if (opts.sport && !v.sports.some((s) => s.sport.slug === opts.sport)) return false;
    if (q) {
      const hay = norm([v.name, ...v.sports.map((s) => s.sport.name), ...visible.map((x) => x.name)].join(" "));
      if (!hay.includes(q)) return false;
    }
    const match = visible.filter((x) => {
      if (opts.aud && effectiveAudience(v.audience, x.audience) !== opts.aud) return false;
      if (opts.category && x.category !== opts.category) return false;
      if (opts.min != null || opts.max != null) {
        const p = priceFor(x, market);
        if (p == null) return false;
        if (opts.min != null && p < opts.min) return false;
        if (opts.max != null && p > opts.max) return false;
      }
      return true;
    });
    return empty || match.length > 0;
  });
  const out = rows.map(({ v, visible }) => {
    const prices = visible.map((x) => priceFor(x, market)).filter((p): p is number => p != null);
    return {
      id: v.id, slug: v.slug, name: v.name, kind: v.kind, accent: v.accent, images: JSON.parse(v.images) as string[],
      short: L(v.shortDesc, locale), sports: v.sports.map((s) => ({ slug: s.sport.slug, name: L(s.sport.name, locale), icon: s.sport.icon })),
      audience: v.audience, featured: v.featured, rank: v.rankScore, createdAt: v.createdAt.getTime(),
      count: visible.length, minPrice: prices.length ? Math.min(...prices) : null, sales: visible.reduce((a, x) => a + x.salesCount, 0),
      hasB2B: visible.some((x) => effectiveAudience(v.audience, x.audience) !== "B2C"),
      b2bOnly: visible.length > 0 && visible.every((x) => effectiveAudience(v.audience, x.audience) === "B2B"),
    };
  });
  const s = opts.sort ?? "recommended";
  out.sort((a, b) => {
    if (s === "price_asc") return (a.minPrice ?? 1e12) - (b.minPrice ?? 1e12);
    if (s === "price_desc") return (b.minPrice ?? -1) - (a.minPrice ?? -1);
    if (s === "popular") return b.sales - a.sales;
    if (s === "newest") return b.createdAt - a.createdAt;
    return b.rank - a.rank;
  });
  return out;
}
export type VendorCard = Awaited<ReturnType<typeof loadVendors>>[number];
