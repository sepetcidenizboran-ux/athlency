import Link from "next/link";
import { db } from "@/lib/db";
import type { SessionUser } from "@/lib/auth";
import type { HomeTexts } from "@/lib/home-i18n";
import { ServiceCard, type CardData, type CardLabels } from "@/components/home/Storefront";

/*
  What changes on the homepage for signed-in visitors: everyone keeps the same page (logo intro, phone demo, storefront…),
  with a small greeting strip on top; individual customers get "Picked for you" and corporate accounts their
  corporate services right under the hero.
*/
const Arrow = () => <span className="rtl:-scale-x-100 inline-block" aria-hidden="true">→</span>;
export type PickCard = CardData & { id: string; vendorId: string; sportsAll: string[] };

/** A slim strip above the hero, in the hero's own night colour: hello + the way to the account (and the admin panel). */
export function GreetingStrip({ user, locale, h }: { user: SessionUser; locale: string; h: HomeTexts }) {
  const name = user.role === "CORPORATE" && user.corporate?.companyName ? user.corporate.companyName : user.fullName.trim().split(/\s+/)[0];
  return (
    <div className="hello-strip">
      <p className="max-w-7xl mx-auto px-4 py-2.5 flex flex-wrap items-center justify-between gap-x-4 gap-y-1 text-sm">
        <span className="font-semibold">{h.hi.replace("{name}", name)}</span>
        <span className="flex items-center gap-4">
          {user.role === "ADMIN" && <Link href="/admin" className="hello-strip__link">{h.adminCta} <Arrow /></Link>}
          <Link href={`/${locale}/account`} className="hello-strip__link">{h.account} <Arrow /></Link>
        </span>
      </p>
    </div>
  );
}

function Picks({ id, title, sub, cards, l, more, note }: { id: string; title: string; sub: string; cards: PickCard[]; l: CardLabels; more?: React.ReactNode; note?: string }) {
  if (!cards.length) return null;
  return (
    <section className="max-w-7xl mx-auto px-4 pt-14 md:pt-20" aria-labelledby={id}>
      <div className="flex flex-wrap items-end justify-between gap-3 mb-6">
        <div><h2 id={id} className="h-display">{title}</h2><p className="mt-2 text-[var(--muted)]">{sub}</p></div>
        {more}
      </div>
      {note && <p className="text-sm rounded-lg bg-amber-50 text-amber-900 px-3 py-2.5 mb-4">{note}</p>}
      <div className="grid gap-4 grid-cols-2 lg:grid-cols-4">{cards.map((p) => <ServiceCard key={p.id} p={p} l={l} />)}</div>
    </section>
  );
}

/** Spreads a list across athletes: each one's first service, then everyone's second, and so on. */
function onePerVendor<T extends { vendorId: string }>(cards: T[]): T[] {
  const n = new Map<string, number>();
  return cards.map((c, i) => { const k = n.get(c.vendorId) ?? 0; n.set(c.vendorId, k + 1); return { c, k, i }; })
    .sort((a, b) => a.k - b.k || a.i - b.i).map((x) => x.c);
}

/** Individual customers: services in the sports of their favourites and past athletes, not bought yet; then the best sellers. */
export async function CustomerPicks({ user, h, cards, l }: { user: SessionUser; h: HomeTexts; cards: PickCard[]; l: CardLabels }) {
  const [orders, favs] = await Promise.all([
    db.order.findMany({ where: { OR: [{ userId: user.id }, { email: user.email }] }, select: { vendorId: true, variantId: true } }),
    db.favorite.findMany({ where: { userId: user.id }, select: { vendor: { select: { sports: { select: { sport: { select: { slug: true } } } } } } } }),
  ]);
  const liked = new Set([
    ...favs.flatMap((f) => f.vendor.sports.map((s) => s.sport.slug)),
    ...cards.filter((c) => orders.some((o) => o.vendorId === c.vendorId)).flatMap((c) => c.sportsAll),
  ]);
  const bought = new Set(orders.map((o) => o.variantId));
  const fresh = cards.filter((c) => !bought.has(c.id));
  const match = fresh.filter((c) => c.sportsAll.some((s) => liked.has(s)));
  const seen = new Set<string>();
  // liked sports first, one service per athlete
  const rec = [...match, ...fresh.filter((c) => !match.includes(c))].filter((c) => (seen.has(c.vendorId) ? false : (seen.add(c.vendorId), true))).slice(0, 4);
  return <Picks id="rec-h" title={h.recT} sub={liked.size ? h.recP : h.recPNew} cards={rec} l={l} />;
}

/** Corporate accounts: packages for companies (B2B or both), spread across athletes and clubs. */
export function CorporatePicks({ user, locale, h, cards, l }: { user: SessionUser; locale: string; h: HomeTexts; cards: PickCard[]; l: CardLabels }) {
  return (
    <Picks id="corp-picks-h" title={h.corpT} sub={h.corpP} cards={onePerVendor(cards).slice(0, 8)} l={l}
      note={user.corpStatus === "APPROVED" ? undefined : h.corpPending}
      more={<Link href={`/${locale}/corporate`} className="corp-link">{h.corpAll}</Link>} />
  );
}
