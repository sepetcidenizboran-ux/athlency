import { getCtx } from "@/lib/ctx";
import { ApplyForm } from "@/components/ApplyForm";

export default async function RegisterClub({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await getCtx((await params).locale);
  return <ApplyForm locale={locale} kind="CLUB" />;
}
