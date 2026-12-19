import type { Locale } from "@/lib/i18n-core";
import { honoursOf, roleOf, type CV } from "@/lib/cv";
import { roleKind } from "@/lib/positions";
import type { ProfileTexts } from "@/lib/profile-i18n";

/** The About block of an athlete / club profile: the story, key facts, a career timeline and achievements. */
export function ProfileAbout({ club, long, cv, locale, p, sport }: { club: boolean; long: string; cv: CV; locale: Locale; p: ProfileTexts; sport?: string }) {
  const role = roleOf(cv, locale);
  const honours = honoursOf(cv, locale);
  const career = cv.career ?? [];
  const facts = (club
    ? [[p.roleClub, role], [p.founded, cv.founded], [p.cityClub, cv.city], [p.venue, cv.venue]]
    : [[roleKind(cv.roleKey?.split(":")[0] ?? sport) === "discipline" ? p.discipline : p.role, role], [p.born, cv.born]]
  ).filter((f): f is [string, string] => !!f[1]);
  const h3 = "text-xs font-bold uppercase tracking-[0.14em] text-[var(--muted)] rtl:tracking-normal";
  return (
    <div className="mt-6 grid gap-6">
      {long && (
        <div>
          <h2 className={h3}>{club ? p.aboutTClub : p.aboutT}</h2>
          <p className="mt-2 text-slate-700 leading-relaxed whitespace-pre-line">{long}</p>
        </div>
      )}
      {facts.length > 0 && (
        <dl className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
          {facts.map(([k, v]) => (
            <div key={k} className="rounded-xl bg-[var(--surface-2)] border border-[var(--line)] px-3.5 py-2.5">
              <dt className="text-xs font-semibold text-[var(--muted)]">{k}</dt>
              <dd className="font-bold mt-0.5">{v}</dd>
            </div>
          ))}
        </dl>
      )}
      {career.length > 0 && (
        <div>
          <h3 className={h3}>{p.careerT}</h3>
          <ol className="mt-3 grid gap-3 border-s-2 border-[var(--line)] ps-5">
            {career.map((r, i) => (
              <li key={`${r.team}-${i}`} className="relative">
                <span aria-hidden="true" className={`absolute -start-[1.72rem] top-1.5 size-3 rounded-full ring-4 ring-[var(--paper)] ${i === 0 ? "bg-[var(--brand)]" : "bg-slate-300"}`} />
                {r.years && <span className="block text-xs font-semibold text-[var(--muted)] tabular-nums"><bdi dir="ltr">{r.years}</bdi></span>}
                <span className="font-semibold">{r.team}</span>
              </li>
            ))}
          </ol>
        </div>
      )}
      {honours.length > 0 && (
        <div>
          <h3 className={h3}>{p.honoursT}</h3>
          <ul className="mt-3 grid gap-2">
            {honours.map((h, i) => (
              <li key={`${h.year}-${h.title}-${i}`} className="flex items-start gap-2.5">
                <svg aria-hidden="true" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="var(--brand)" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className="mt-0.5 shrink-0">
                  <path d="M8 4h8v5a4 4 0 0 1-8 0zM8 6H5a3 3 0 0 0 3 4M16 6h3a3 3 0 0 1-3 4M12 13v4M9 20h6M10 17h4" />
                </svg>
                <span>{h.year && <span className="font-semibold tabular-nums text-[var(--muted)] me-2"><bdi dir="ltr">{h.year}</bdi></span>}{h.title}</span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
