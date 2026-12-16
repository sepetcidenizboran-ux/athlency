import { notFound } from "next/navigation";
import { isLocale, type Locale } from "./i18n-core";
import { getDict } from "./dict";
import { getUser } from "./auth";
import { getMarket } from "./market-server";
import { marketCurrency } from "./market";

export async function getCtx(localeParam: string) {
  if (!isLocale(localeParam)) notFound();
  const locale = localeParam as Locale;
  const [user, market] = await Promise.all([getUser(), getMarket()]);
  return { locale, t: getDict(locale), user, market, currency: marketCurrency(market) };
}
export type Ctx = Awaited<ReturnType<typeof getCtx>>;
