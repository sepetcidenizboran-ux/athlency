import Link from "next/link";
import { getCtx } from "@/lib/ctx";
import { L } from "@/lib/i18n-core";
import { getAT } from "@/lib/account-i18n";
import { getPT } from "@/lib/profile-i18n";
import { honoursOf, parseCV, pick } from "@/lib/cv";
import { db } from "@/lib/db";
import { isStandIn } from "@/lib/covers";
import { MAX_PHOTOS } from "@/lib/storage";
import { needRole, vendorOf, VENDOR_ROLES } from "@/lib/panel";
import { Form, Field } from "@/components/Forms";
import { EmptyState } from "@/components/EmptyState";
import { PhotoInput } from "@/components/profile/PhotoInput";
import { CvFields } from "@/components/profile/CvFields";
import { addPhotosAction, photoStepAction, updateShopAction } from "@/app/actions/panel";

/** The athlete's / club's own public profile: live status, photos, and the About + CV texts. */
export default async function Shop({ params }: { params: Promise<{ locale: string }> }) {
  const { locale, t, user } = await getCtx((await params).locale);
  const u = needRole(user, ...VENDOR_ROLES);
  const a = getAT(locale);
  const p = getPT(locale);
  const vendor = await vendorOf(u.id);
  if (!vendor) return <div className="grid gap-5 max-w-xl"><h1 className="display text-3xl">{p.profileT}</h1><EmptyState art="shelf">{a.pendingMsg}</EmptyState></div>;

  const club = vendor.kind === "CLUB";
  const photos = (JSON.parse(vendor.images) as string[]).filter((x) => !isStandIn(x));
  const cv = parseCV(vendor.cv);
  // the position / league menu is built from the profile's sports
  const sportRows = await db.vendorSport.findMany({ where: { vendorId: vendor.id }, include: { sport: true } });
  const sports = sportRows.map((s) => s.sport.slug);
  const sportNames = Object.fromEntries(sportRows.map((s) => [s.sport.slug, L(s.sport.name, locale)]));
  const photoLabels = { choose: p.choose, chooseMore: p.chooseMore, change: p.change, remove: p.remove, preparing: p.preparing, tooBig: p.tooBig, badType: p.badType, maxPhotos: p.maxPhotos };

  return (
    <div className="grid gap-6 max-w-2xl">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="display text-3xl">{p.profileT}</h1>
          <p className="text-[var(--muted)] font-semibold mt-1">{vendor.name}</p>
        </div>
        {vendor.active && <Link className="btn btn-ghost" href={`/${locale}/athlete/${vendor.slug}`}>{p.viewProfile}</Link>}
      </div>

      <p role="status" className={`flex items-start gap-2.5 rounded-xl px-4 py-3 text-sm font-semibold ${vendor.active ? "bg-emerald-50 text-emerald-800" : "bg-amber-50 text-amber-900"}`}>
        <span aria-hidden="true" className={`mt-1.5 size-2 rounded-full shrink-0 ${vendor.active ? "bg-emerald-500" : "bg-amber-500"}`} />
        {vendor.active ? p.statusLive : p.statusHidden}
      </p>

      <section className="card p-5 grid gap-4" aria-labelledby="photos-h">
        <div>
          <h2 id="photos-h" className="font-bold text-lg">{p.photosT}</h2>
          <p className="text-sm text-[var(--muted)]">{p.photosNote}</p>
        </div>
        {photos.length ? (
          <ul className="grid grid-cols-2 sm:grid-cols-3 gap-3">
            {photos.map((ph, i) => (
              <li key={ph} className="grid gap-2">
                <div className="relative aspect-[4/5] rounded-xl overflow-hidden bg-[var(--surface-2)] border border-[var(--line)]">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={ph} alt="" className="w-full h-full object-cover" />
                  {i === 0 && <span className="absolute top-2 start-2 rounded-full bg-[var(--brand)] text-white text-xs font-bold px-2.5 py-1">{p.main}</span>}
                </div>
                <form action={photoStepAction} className="grid gap-1.5">
                  <input type="hidden" name="i" value={i} />
                  {i > 0 && <button name="do" value="main" className="btn btn-ghost text-xs min-h-9 px-2.5 whitespace-nowrap">{p.makeMain}</button>}
                  <button name="do" value="delete" className="text-xs font-semibold text-red-700 hover:underline min-h-8">{p.del}</button>
                </form>
              </li>
            ))}
          </ul>
        ) : <p className="text-sm text-[var(--muted)]">{p.noPhotos}</p>}
        {photos.length < MAX_PHOTOS && (
          <Form action={addPhotosAction} className="grid gap-3">
            <input type="hidden" name="locale" value={locale} />
            <PhotoInput key={photos.join("|")} name="photos" labels={photoLabels} multiple max={MAX_PHOTOS - photos.length} shape="square" />
            <button className="btn btn-brand w-fit">{t.save}</button>
          </Form>
        )}
      </section>

      <section className="card p-5 grid gap-4" aria-labelledby="about-h">
        <div>
          <h2 id="about-h" className="font-bold text-lg">{p.aboutEditT}</h2>
          <p className="text-sm text-[var(--muted)]">{p.langNote.replace("{role}", (club ? p.roleClub : p.role).toLowerCase())}</p>
        </div>
        <Form action={updateShopAction}>
          <input type="hidden" name="locale" value={locale} />
          <Field label={p.tagline} name="short" required defaultValue={L(vendor.shortDesc, locale)} />
          <Field label={club ? p.aboutClub : p.about} name="long" textarea defaultValue={L(vendor.longDesc, locale)} />
          <input type="hidden" name="kind" value={vendor.kind} />
          <CvFields key={vendor.cv ?? ""} club={club} p={p} l={locale} sports={sports} sportNames={sportNames} d={{ ...cv, role: pick(cv.role, locale), honours: honoursOf(cv, locale) }} />
          <button className="btn btn-brand w-fit">{t.save}</button>
        </Form>
      </section>
    </div>
  );
}
