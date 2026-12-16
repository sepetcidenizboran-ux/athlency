export type Market = "TR" | "GLOBAL";
export type Currency = "TRY" | "USD";
export const marketCurrency = (m: Market): Currency => (m === "TR" ? "TRY" : "USD");
export const marketGateway = (m: Market) => (m === "TR" ? "PAYTR" : "STRIPE");
export const currencySymbol = (c: Currency) => (c === "TRY" ? "₺" : "$");
export function formatMoney(amount: number, c: Currency, locale: string) {
  const loc = locale === "tr" ? "tr-TR" : locale === "ar" ? "ar-u-nu-latn" : "en-US";
  return new Intl.NumberFormat(loc, { style: "currency", currency: c, maximumFractionDigits: 0 }).format(amount);
}
export function marketFromCountry(country?: string | null): Market {
  return country && country.toUpperCase() === "TR" ? "TR" : "GLOBAL";
}
