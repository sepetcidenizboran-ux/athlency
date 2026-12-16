import { CatalogView } from "@/components/CatalogView";
import { PageCover } from "@/components/PageCover";
import { getCtx } from "@/lib/ctx";

type SP = Record<string, string | undefined>;
export default async function Athletes({ params, searchParams }: { params: Promise<{ locale: string }>; searchParams: Promise<SP> }) {
  const { locale } = await params;
  const sp = await searchParams;
  const { t } = await getCtx(locale);
  return (
    <>
      {sp.kind === "CLUB" && <PageCover img="clubs.jpg" title={t.clubs} />}
      <CatalogView locale={locale} sp={sp} base={`/${locale}/athletes`} />
    </>
  );
}
