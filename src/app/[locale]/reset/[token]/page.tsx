import { getCtx } from "@/lib/ctx";
import { ResetForm } from "@/components/ResetForms";
export default async function Reset({ params }: { params: Promise<{ locale: string; token: string }> }) {
  const p = await params;
  const { locale, t } = await getCtx(p.locale);
  return <div className="max-w-md mx-auto px-4 py-12"><h1 className="display text-3xl mb-4">{t.resetT}</h1><ResetForm locale={locale} token={p.token} t={t} /></div>;
}
