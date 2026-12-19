import { getAT } from "@/lib/account-i18n";
import { getPT } from "@/lib/profile-i18n";
import { isLocale, L } from "@/lib/i18n-core";
import { db } from "@/lib/db";
import { ApplyWizard } from "@/components/profile/ApplyWizard";

/** Athlete / club sign-up page body: the four-step wizard (account, profile, about & CV, photos). */
export async function ApplyForm({ locale, kind }: { locale: string; kind: "ATHLETE" | "CLUB" }) {
  const l = isLocale(locale) ? locale : "en";
  const sports = (await db.sport.findMany({ orderBy: { order: "asc" } })).map((s) => ({ slug: s.slug, name: L(s.name, l) }));
  return <ApplyWizard locale={l} kind={kind} a={getAT(locale)} p={getPT(l)} sports={sports} />;
}
