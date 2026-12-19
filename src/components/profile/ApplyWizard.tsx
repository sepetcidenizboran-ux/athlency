"use client";
import { startTransition, useActionState, useRef, useState } from "react";
import { applyAction, type FormState } from "@/app/actions/auth";
import type { getAT } from "@/lib/account-i18n";
import type { ProfileTexts } from "@/lib/profile-i18n";
import { PhotoInput } from "./PhotoInput";
import { CvFields } from "./CvFields";
import { PasswordFields } from "./PasswordFields";
import { SportIcon } from "@/components/SportIcon";
import type { Locale } from "@/lib/i18n-core";

/*
  Athlete / club sign-up in four steps: account → profile → about & CV → photos.
  One <form>: every step stays in the page (hidden), so nothing typed is lost when going back and forth, and the
  last step submits all of it. Each step is checked before moving on. Submitted without a form reset, so a server
  error (e.g. e-mail already used) keeps everything and jumps back to the step with the problem.
*/
type AT = ReturnType<typeof getAT>;
const STEP_OF: Record<string, number> = { fullName: 0, email: 0, phone: 0, password: 0, password2: 0, displayName: 1, sports: 1, photo: 3 };
export type SportOpt = { slug: string; name: string };

export function ApplyWizard({ locale, kind, a, p, sports }: { locale: Locale; kind: "ATHLETE" | "CLUB"; a: AT; p: ProfileTexts; sports: SportOpt[] }) {
  const club = kind === "CLUB";
  const [picked, setPicked] = useState<string[]>([]);
  const [whoOpen, setWhoOpen] = useState(false);
  const [state, run, pending] = useActionState<FormState, FormData>(applyAction, undefined);
  const [step, setStep] = useState(0);
  const [seen, setSeen] = useState<FormState>(undefined);
  const form = useRef<HTMLFormElement>(null);
  const parts = useRef<(HTMLElement | null)[]>([]);

  // a new server error: show the step it belongs to
  if (state !== seen) {
    setSeen(state);
    if (state?.error) setStep(STEP_OF[state.field ?? ""] ?? 3);
  }

  const firstInvalid = (i: number) => [...(parts.current[i]?.querySelectorAll<HTMLInputElement>("input, textarea, select") ?? [])].find((el) => !el.checkValidity());
  const show = (i: number) => { setStep(i); form.current?.scrollIntoView({ behavior: "smooth", block: "start" }); };
  const next = () => {
    const bad = firstInvalid(step);
    if (bad) { bad.reportValidity(); return; }
    show(step + 1);
  };
  const submit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    for (let i = 0; i < p.steps.length; i++) {
      const bad = firstInvalid(i);
      if (bad) { setStep(i); setTimeout(() => bad.reportValidity(), 50); return; }
    }
    const data = new FormData(e.currentTarget);
    startTransition(() => run(data));
  };

  const photo = { choose: p.choose, chooseMore: p.chooseMore, change: p.change, remove: p.remove, preparing: p.preparing, tooBig: p.tooBig, badType: p.badType, maxPhotos: p.maxPhotos };
  const field = (label: string, name: string, o: { type?: string; required?: boolean; hint?: string; ph?: string; textarea?: boolean; auto?: string } = {}) => (
    <div>
      <label className="label" htmlFor={name}>{label}{o.required && " *"}</label>
      {o.textarea
        ? <textarea id={name} name={name} rows={5} className="input" required={o.required} placeholder={o.ph} maxLength={2000} />
        : <input id={name} name={name} type={o.type ?? "text"} className="input" required={o.required} placeholder={o.ph} autoComplete={o.auto} />}
      {o.hint && <p className="text-xs text-[var(--muted)] mt-1">{o.hint}</p>}
    </div>
  );
  const sec = (i: number, body: React.ReactNode) => (
    <section ref={(el) => { parts.current[i] = el; }} hidden={step !== i} aria-labelledby={`step-${i}`} className="grid gap-4">
      <h2 id={`step-${i}`} className="font-bold text-lg">{p.steps[i]}</h2>
      {body}
    </section>
  );

  return (
    <div className="max-w-xl mx-auto px-4 py-12">
      <h1 className="display text-3xl">{club ? a.applyClub : a.applyAth}</h1>
      <p className="text-sm text-[var(--muted)] mt-1 mb-6">{a.applyNote}</p>

      {/* progress: finished steps can be reopened */}
      <ol className="grid grid-cols-4 gap-2 mb-5" aria-label={p.stepOf.replace("{n}", String(step + 1)).replace("{t}", String(p.steps.length))}>
        {p.steps.map((s, i) => (
          <li key={s}>
            <button type="button" disabled={i > step} onClick={() => show(i)} aria-current={i === step ? "step" : undefined}
              className="w-full text-start disabled:cursor-default group">
              <span className={`block h-1.5 rounded-full transition-colors ${i <= step ? "bg-[var(--brand)]" : "bg-[var(--line)]"}`} />
              <span className={`block mt-1.5 text-xs font-semibold ${i === step ? "text-[var(--ink)]" : "text-[var(--muted)]"} ${i < step ? "group-hover:text-[var(--brand)]" : ""}`}>{i + 1}. {s}</span>
            </button>
          </li>
        ))}
      </ol>

      <form ref={form} onSubmit={submit} noValidate className="card p-5 grid gap-5 scroll-mt-24" aria-busy={pending}>
        <input type="hidden" name="locale" value={locale} /><input type="hidden" name="kind" value={kind} />
        {sec(0, <>
          <div>
            <div className="flex items-center gap-2">
              <label className="label !mb-0" htmlFor="fullName">{a.fullName} *</label>
              <button type="button" onClick={() => setWhoOpen(!whoOpen)} aria-expanded={whoOpen} aria-controls="who-note" aria-label={p.whoHelp} title={p.whoHelp}
                className={`grid place-items-center size-5 rounded-full text-[11px] font-extrabold transition-colors ${whoOpen ? "bg-[var(--brand)] text-white" : "bg-[var(--line)] text-[var(--muted)] hover:bg-[var(--brand)] hover:text-white"}`}>?</button>
            </div>
            <div id="who-note" className="help-note" data-open={whoOpen}>
              <div><p className="rounded-lg bg-[var(--brand-soft)] text-sm text-[var(--ink)] px-3 py-2.5">{club ? p.whoClub : p.whoAth}</p></div>
            </div>
            <input id="fullName" name="fullName" className="input mt-1.5" required autoComplete="name" />
          </div>
          <div className="grid sm:grid-cols-2 gap-4">{field(a.email, "email", { type: "email", required: true, auto: "email" })}{field(a.phone, "phone", { type: "tel", required: true, auto: "tel" })}</div>
          <PasswordFields p={p} />
        </>)}
        {sec(1, <>
          {field(club ? a.displayClub : a.displayAth, "displayName", { required: true })}
          <SportPicker club={club} p={p} sports={sports} picked={picked} onChange={setPicked} />
          {field(p.tagline, "tagline", { required: true, hint: club ? p.taglineHintClub : p.taglineHintAth })}
          {field(a.social, "socialUrl", { auto: "url" })}
        </>)}
        {sec(2, <>
          {field(club ? p.aboutClub : p.about, "note", { textarea: true, required: true, hint: p.aboutHint })}
          <CvFields club={club} p={p} l={locale} sports={picked} sportNames={Object.fromEntries(sports.map((s) => [s.slug, s.name]))} />
        </>)}
        {sec(3, <>
          <div>
            <p className="label">{p.photo} *</p>
            <p className="text-xs text-[var(--muted)] mb-2">{club ? p.photoHintClub : p.photoHint}</p>
            <PhotoInput name="photo" labels={photo} required shape={club ? "square" : "portrait"} />
          </div>
          <div>
            <p className="label">{p.gallery}</p>
            <p className="text-xs text-[var(--muted)] mb-2">{p.galleryHint}</p>
            <PhotoInput name="gallery" labels={photo} multiple max={5} shape="square" />
          </div>
        </>)}

        {state?.error && <p role="alert" className="text-red-600 text-sm font-semibold">{state.error}</p>}
        <div className="flex items-center justify-between gap-3 pt-1">
          {step > 0 ? <button type="button" className="btn btn-ghost" onClick={() => show(step - 1)}>{p.back}</button> : <span />}
          {step < p.steps.length - 1
            ? <button type="button" className="btn btn-brand" onClick={next}>{p.next}</button>
            : <button type="submit" className="btn btn-brand" disabled={pending}>{pending ? "…" : a.submit}</button>}
        </div>
      </form>
    </div>
  );
}

/** Sport choice from our list (one for an athlete, any number for a club), or "Other" with a typed name. */
function SportPicker({ club, p, sports, picked, onChange }: { club: boolean; p: ProfileTexts; sports: SportOpt[]; picked: string[]; onChange: (v: string[]) => void }) {
  const toggle = (slug: string, on: boolean) => onChange(club ? (on ? [...picked, slug] : picked.filter((x) => x !== slug)) : [slug]);
  const chip = (slug: string, label: string, icon: boolean) => (
    <label key={slug} className="sport-chip">
      <input type={club ? "checkbox" : "radio"} name="sport" value={slug} className="sr-only" checked={picked.includes(slug)} onChange={(e) => toggle(slug, e.target.checked)} />
      {icon && <SportIcon slug={slug} size={16} />}{label}
    </label>
  );
  return (
    <fieldset>
      <legend className="label">{club ? p.sportClub : p.sportAth} *</legend>
      {club && <p className="text-xs text-[var(--muted)] -mt-1 mb-2">{p.sportClubHint}</p>}
      <div className="relative flex flex-wrap gap-2">
        {sports.map((s) => chip(s.slug, s.name, true))}
        {chip("other", p.sportOther, false)}
        {/* carries "choose at least one" for the step check */}
        <input aria-hidden="true" tabIndex={-1} className="absolute bottom-0 start-4 size-px opacity-0 pointer-events-none" value={picked.length ? "1" : ""} onChange={() => {}}
          ref={(el) => { el?.setCustomValidity(picked.length ? "" : p.sportRequired); }} />
      </div>
      {picked.includes("other") && <input name="sport_other" className="input mt-3" required maxLength={40} placeholder={p.sportOtherPh} aria-label={p.sportOtherPh} autoFocus />}
    </fieldset>
  );
}
