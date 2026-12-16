import type { Metadata } from "next";
import { VendorPage, loadVendorPage } from "@/components/VendorPage";
import { L, locales } from "@/lib/i18n-core";

type P = { params: Promise<{ locale: string; vendor: string; variant: string }> };
export async function generateMetadata({ params }: P): Promise<Metadata> {
  const { locale, vendor, variant } = await params;
  const { vendor: v, visible } = await loadVendorPage(locale, vendor);
  const x = visible.find((s) => s.slug === variant);
  return {
    title: x ? `${L(x.name, locale as "en")} — ${v.name}` : v.name, description: x ? L(x.description, locale as "en") : L(v.shortDesc, locale as "en"),
    alternates: { languages: Object.fromEntries(locales.map((l) => [l, `/${l}/athlete/${vendor}/${variant}`])) },
  };
}
export default async function Page({ params }: P) {
  const { locale, vendor, variant } = await params;
  return <VendorPage locale={locale} slug={vendor} variant={variant} />;
}
