export function computeAmounts(opts: {
  pricingModel: string; fullPrice: number; depositPct?: number | null;
  promo?: { percent: number | null; amount: number | null } | null;
}) {
  const { pricingModel, fullPrice, depositPct, promo } = opts;
  let discount = 0;
  if (promo) discount = promo.percent ? Math.round((fullPrice * promo.percent) / 100) : Math.min(promo.amount ?? 0, fullPrice);
  const total = Math.max(fullPrice - discount, 0);
  if (pricingModel === "DEPOSIT" && depositPct) {
    const dueNow = Math.round((total * depositPct) / 100);
    return { discount, total, dueNow, balanceDue: total - dueNow };
  }
  return { discount, total, dueNow: total, balanceDue: 0 };
}
