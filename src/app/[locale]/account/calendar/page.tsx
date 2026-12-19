import { getCtx } from "@/lib/ctx";
import { getAT } from "@/lib/account-i18n";
import { getCT } from "@/lib/calendar-i18n";
import { availabilityOf } from "@/lib/availability";
import { needRole, vendorOf, VENDOR_ROLES } from "@/lib/panel";
import { EmptyState } from "@/components/EmptyState";
import { AvailabilityEditor } from "@/components/calendar/AvailabilityEditor";

/** The athlete's / club's availability: which days customers can pick for in-person services. */
export default async function CalendarPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale, user } = await getCtx((await params).locale);
  const u = needRole(user, ...VENDOR_ROLES);
  const c = getCT(locale);
  const vendor = await vendorOf(u.id);
  if (!vendor) return <div className="grid gap-5 max-w-xl"><h1 className="display text-3xl">{c.title}</h1><EmptyState art="shelf">{getAT(locale).pendingMsg}</EmptyState></div>;
  const a = await availabilityOf(vendor.id);
  return (
    <div className="grid gap-5 max-w-2xl">
      <div>
        <h1 className="display text-3xl">{c.title}</h1>
        <p className="text-[var(--muted)] mt-1">{c.intro}</p>
        <p className="text-sm text-[var(--muted)] mt-1">{c.hint}</p>
      </div>
      <AvailabilityEditor initial={a.marked} booked={a.booked} today={a.today} locale={locale} c={c} />
    </div>
  );
}
