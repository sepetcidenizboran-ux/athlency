import type { Metadata } from "next";
import { VendorPage, loadVendorPage } from "@/components/VendorPage";
import { L, locales } from "@/lib/i18n-core";

type P = { params: Promise<{ locale: string; vendor: string }> };
export async function generateMetadata({ params }: P): Promise<Metadata> {
  const { locale, vendor } = await params;
  const { vendor: v } = await loadVendorPage(locale, vendor);
  return {
    title: `${v.name} — Athlency`, description: L(v.shortDesc, locale as "en"),
    alternates: { languages: Object.fromEntries(locales.map((l) => [l, `/${l}/athlete/${vendor}`])) },
  };
}
export default async function Page({ params }: P) {
  const { locale, vendor } = await params;
  return <VendorPage locale={locale} slug={vendor} />;
}
