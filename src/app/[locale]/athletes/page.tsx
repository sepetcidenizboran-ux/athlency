import { CatalogView } from "@/components/CatalogView";

type SP = Record<string, string | undefined>;
export default async function Athletes({ params, searchParams }: { params: Promise<{ locale: string }>; searchParams: Promise<SP> }) {
  const { locale } = await params;
  return <CatalogView locale={locale} sp={await searchParams} base={`/${locale}/athletes`} />;
}
