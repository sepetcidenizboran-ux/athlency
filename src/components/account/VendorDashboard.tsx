import Link from "next/link";
import { db } from "@/lib/db";
import { L, type Locale } from "@/lib/i18n-core";
import { formatMoney } from "@/lib/market";
import type { Dict } from "@/lib/dict";
import type { SessionUser } from "@/lib/auth";
import { getAT } from "@/lib/account-i18n";
import { getHT } from "@/lib/home-i18n";
import { vendorOf, PAID_STATUSES } from "@/lib/panel";
import { availabilityOf } from "@/lib/availability";
import { longDate, monthGrid, monthName, monthOf, parseYmd, weekdayNames } from "@/lib/calendar";
import { isStandIn } from "@/lib/covers";
import { parseCV, roleOf, honoursOf } from "@/lib/cv";
import { display } from "@/lib/fonts";
import { Portrait } from "@/components/Portrait";
import { VendorOrderCard } from "@/components/VendorOrderCard";
import { EmptyState } from "@/components/EmptyState";

/*
  Account overview of an athlete or club: profile card, numbers, orders waiting for them (accept / decline / deliver
  right here), incoming requests, this month's calendar and how complete the profile is.
  Before approval: the application status (and the reason if it was turned down).
*/
const Arrow = () => <span className="rtl:-scale-x-100 inline-block" aria-hidden="true">→</span>;
const Check = ({ ok }: { ok: boolean }) => (
  <span className={`grid place-items-center size-5 rounded-full shrink-0 ${ok ? "bg-emerald-600 text-white" : "border-2 border-[var(--line)]"}`} aria-hidden="true">
    {ok && <svg viewBox="0 0 16 16" width="11" height="11" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round"><path d="m3.5 8.4 2.9 2.8 6-6.4" /></svg>}
  </span>
);

export async function VendorDashboard({ user, locale, t }: { user: SessionUser; locale: Locale; t: Dict }) {
  const a = getAT(locale), h = getHT(locale);
  const p = (s: string) => `/${locale}${s}`;
  const [app, vendor] = await Promise.all([db.vendorApplication.findUnique({ where: { userId: user.id } }), vendorOf(user.id)]);
  const first = user.fullName.trim().split(/\s+/)[0];
  const st = (app?.status ?? (vendor ? "APPROVED" : "PENDING")) as "PENDING" | "APPROVED" | "REJECTED";
  const tone = st === "APPROVED" ? "bg-emerald-100 text-emerald-800" : st === "REJECTED" ? "bg-red-100 text-red-800" : "bg-amber-100 text-amber-900";

  // not approved yet: the application status, as before
  if (!vendor) return (
    <div className="grid gap-7">
      <div>
        <h1 className="display text-3xl">{user.role === "CLUB" ? a.panelClub : a.panelAth}</h1>
        <p className="text-[var(--muted)] text-sm mt-1">{app?.displayName} · {user.email}</p>
      </div>
      <section className="card p-5 grid gap-2">
        <p className="text-sm">{a.status}: <span className={`badge ${tone}`}>{a[st]}</span></p>
        {st === "PENDING" && <p className="text-sm text-slate-600">{a.pendingMsg}</p>}
        {st === "REJECTED" && <p className="text-sm text-red-700">{a.rejectedMsg}{app?.rejectReason ? ` ${a.reason}: ${app.rejectReason}` : ""}</p>}
      </section>
    </div>
  );

  const [orders, reqs, cal] = await Promise.all([
    db.order.findMany({ where: { vendorId: vendor.id, status: { in: PAID_STATUSES } }, orderBy: { createdAt: "desc" }, include: { variant: true } }),
    db.specialRequest.findMany({ where: { vendorId: vendor.id }, orderBy: { createdAt: "desc" }, include: { variant: true }, take: 4 }),
    availabilityOf(vendor.id),
  ]);
  const todo = orders.filter((o) => o.status === "SENT_TO_ATHLETE" || o.status === "ATHLETE_APPROVED");
  const gross = (c: string) => orders.filter((o) => o.currency === c).reduce((n, o) => n + o.total, 0);
  const cur = gross("TRY") >= gross("USD") ? "TRY" : "USD";
  const stats: [string, string | number][] = [
    [h.statTodo, todo.length], [h.statProgress, orders.filter((o) => o.status !== "DELIVERED").length],
    [h.statDone, orders.filter((o) => o.status === "DELIVERED").length], [h.statGross, formatMoney(gross(cur), cur as "TRY" | "USD", locale)],
  ];

  // this month at a glance
  const month = monthOf(cal.today);
  const marked = new Set(cal.marked), booked = new Set(cal.booked);
  const inMonth = (d: string) => d.startsWith(cal.today.slice(0, 7));
  const upcoming = orders.filter((o) => o.preferredDate && o.preferredDate >= cal.today && o.status !== "DELIVERED")
    .sort((x, y) => (x.preferredDate! < y.preferredDate! ? -1 : 1)).slice(0, 3);

  // profile completeness
  const cv = parseCV(vendor.cv);
  const images = JSON.parse(vendor.images) as string[];
  const steps: [string, boolean, string][] = [
    [h.steps.photo, !!images[0] && !isStandIn(images[0]), "/account/shop"],
    [h.steps.about, L(vendor.longDesc, locale).trim().length > 20, "/account/shop"],
    [h.steps.role, !!roleOf(cv, locale), "/account/shop"],
    [h.steps.year, !!(cv.born || cv.founded), "/account/shop"],
    [h.steps.career, !!(cv.career?.length || honoursOf(cv, locale).length), "/account/shop"],
    [h.steps.services, vendor.variants.some((v) => v.active), "/account/services"],
    [h.steps.calendar, cal.open.length > 0, "/account/calendar"],
    [h.steps.live, vendor.active, "/account/shop"],
  ];
  const pct = Math.round((steps.filter((s) => s[1]).length / steps.length) * 100);
  const reqLabel: Record<string, string> = { NEW: h.reqNEW, QUOTED: h.reqQUOTED, CLOSED: h.reqCLOSED };

  return (
    <div className={`dash ${display.variable} grid gap-7`}>
      {/* profile card */}
      <section className="dash-hero text-white" aria-labelledby="dash-h">
        <Link href={p(`/athlete/${vendor.slug}`)} className="block w-24 sm:w-28 shrink-0 rounded-xl overflow-hidden" aria-label={h.viewProfile}>
          <Portrait name={vendor.name} image={images[0] ?? ""} className="w-full aspect-[4/5]" />
        </Link>
        <div className="min-w-0">
          <p className={`me-pill ${vendor.active ? "me-pill--live" : ""}`}>{vendor.active ? h.live : h.hidden}</p>
          <h1 id="dash-h" className="dash-title mt-2">{h.hi.replace("{name}", vendor.kind === "CLUB" ? vendor.name : first)}</h1>
          <p className="mt-1.5 text-white/75 text-sm sm:text-base">{vendor.active ? h.vendSub : h.hiddenP}</p>
          <div className="mt-4 flex flex-wrap gap-2.5">
            {vendor.active && <Link href={p(`/athlete/${vendor.slug}`)} className="dash-btn dash-btn--primary">{h.viewProfile}<Arrow /></Link>}
            <Link href={p("/account/shop")} className="dash-btn">{h.editProfile}</Link>
          </div>
        </div>
      </section>

      <dl className="grid grid-cols-2 xl:grid-cols-4 gap-3">
        {stats.map(([k, v]) => (
          <div key={k} className="card p-4"><dd className="display text-2xl break-words">{v}</dd><dt className="text-sm text-[var(--muted)] mt-0.5">{k}</dt></div>
        ))}
      </dl>

      <div className="grid gap-7 xl:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)] items-start">
        <div className="grid gap-7 min-w-0">
          {/* orders waiting for the athlete, with the accept / decline / deliver steps as before */}
          <section aria-labelledby="todo-h">
            <div className="flex items-baseline justify-between mb-3">
              <h2 id="todo-h" className="display text-xl">{a.needAction}</h2>
              <Link className="text-sm font-semibold text-[var(--brand)]" href={p("/account/incoming")}>{a.viewAll} <Arrow /></Link>
            </div>
            {todo.length ? <div className="grid gap-3">{todo.slice(0, 3).map((o) => <VendorOrderCard key={o.id} o={o} locale={locale} t={t} />)}</div>
              : <EmptyState art="cart">{a.nothingToDo}</EmptyState>}
          </section>

          <section aria-labelledby="req-h">
            <h2 id="req-h" className="display text-xl">{h.reqsT}</h2>
            <p className="text-sm text-[var(--muted)] mb-3">{h.reqsP}</p>
            {reqs.length ? (
              <ul className="card divide-y divide-[var(--line)]">
                {reqs.map((r) => (
                  <li key={r.id} className="p-4 flex flex-wrap items-center justify-between gap-3">
                    <span className="min-w-0">
                      <b className="block truncate">{L(r.variant.name, locale)}</b>
                      <span className="text-sm text-[var(--muted)]">{r.preferredDate ? longDate(r.preferredDate, locale) : r.createdAt.toLocaleDateString(locale)}</span>
                    </span>
                    <span className={`badge ${r.status === "NEW" ? "bg-amber-100 text-amber-900" : "bg-[var(--brand-soft)] text-[var(--brand)]"}`}>{reqLabel[r.status] ?? r.status}</span>
                  </li>
                ))}
              </ul>
            ) : <p className="card p-5 text-[var(--muted)]">{h.reqsEmpty}</p>}
          </section>
        </div>

        <div className="grid gap-7 min-w-0">
          <section className="card p-5" aria-labelledby="cal-h">
            <div className="flex items-baseline justify-between gap-3">
              <h2 id="cal-h" className="display text-xl">{h.calT}</h2>
              <Link href={p("/account/calendar")} className="text-sm font-semibold text-[var(--brand)]">{h.calEdit} <Arrow /></Link>
            </div>
            <p className="text-sm text-[var(--muted)] mt-1">
              <span className="capitalize">{monthName(month, locale)}</span> · {h.calOpen.replace("{n}", String(cal.open.filter(inMonth).length))} · {h.calBooked.replace("{n}", String(cal.booked.filter(inMonth).length))}
            </p>
            <div className="mini-cal mt-4" aria-hidden="true">
              {weekdayNames(locale).map((w) => <span key={w} className="mini-cal__wd">{w}</span>)}
              {monthGrid(month).map((d, i) => d
                ? <span key={d} className="mini-cal__d" data-state={d < cal.today ? "past" : booked.has(d) ? "booked" : marked.has(d) ? "open" : "off"} data-today={d === cal.today || undefined}>{parseYmd(d).d}</span>
                : <span key={`p${i}`} />)}
            </div>
            {!cal.open.filter(inMonth).length && <p className="text-sm rounded-lg bg-amber-50 text-amber-900 px-3 py-2.5 mt-4">{h.calEmpty}</p>}
            <h3 className="font-bold mt-5 mb-2">{h.upcomingT}</h3>
            {upcoming.length ? (
              <ul className="grid gap-1.5 text-sm">
                {upcoming.map((o) => <li key={o.id} className="flex justify-between gap-3"><span className="truncate">{L(o.variant.name, locale)}</span><b className="whitespace-nowrap">{longDate(o.preferredDate!, locale)}</b></li>)}
              </ul>
            ) : <p className="text-sm text-[var(--muted)]">{h.upcomingEmpty}</p>}
          </section>

          <section className="card p-5" aria-labelledby="pc-h">
            <div className="flex items-baseline justify-between gap-3">
              <h2 id="pc-h" className="display text-xl">{h.completeT}</h2>
              <b className="display text-2xl text-[var(--brand)] tabular-nums">%{pct}</b>
            </div>
            <p className="text-sm text-[var(--muted)]">{h.completeP}</p>
            <div className="h-2 rounded-full bg-[var(--line)] mt-3 overflow-hidden" role="progressbar" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100} aria-label={h.completeT}>
              <span className="block h-full rounded-full bg-[var(--brand)] origin-left rtl:origin-right" style={{ transform: `scaleX(${pct / 100})` }} />
            </div>
            <ul className="grid gap-1 mt-4">
              {steps.map(([label, ok, href]) => (
                <li key={label}>
                  <Link href={p(href)} className={`flex items-center gap-2.5 rounded-lg px-2 py-1.5 -mx-2 text-sm hover:bg-[var(--brand-soft)] ${ok ? "text-[var(--muted)]" : "font-semibold"}`}>
                    <Check ok={ok} /><span className={ok ? "line-through decoration-[var(--line)]" : ""}>{label}</span>
                    {!ok && <span className="ms-auto text-[var(--brand)]"><Arrow /></span>}
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        </div>
      </div>
    </div>
  );
}
