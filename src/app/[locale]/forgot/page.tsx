import { getCtx } from "@/lib/ctx";
import { ForgotForm } from "@/components/ResetForms";
export default async function Forgot({ params }: { params: Promise<{ locale: string }> }) {
  const { locale, t } = await getCtx((await params).locale);
  return <div className="max-w-md mx-auto px-4 py-12"><h1 className="display text-3xl mb-4">{t.resetT}</h1><ForgotForm locale={locale} t={t} /></div>;
}
