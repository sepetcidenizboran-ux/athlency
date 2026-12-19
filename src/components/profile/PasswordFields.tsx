"use client";
import { useRef, useState } from "react";
import { PW_RULE_KEYS, PW_RULES, pwFill, pwMissing, pwScore } from "@/lib/password";
import type { ProfileTexts } from "@/lib/profile-i18n";

/*
  Password + repeat, with a strength bar that fills as the rules are met and a checklist that ticks each rule off.
  The browser's own validation carries the rules (setCustomValidity), so the wizard's "Continue" check stops on them.
*/

export function PasswordFields({ p }: { p: ProfileTexts }) {
  const [pw, setPw] = useState("");
  const [pw2, setPw2] = useState("");
  const [show, setShow] = useState(false);
  const second = useRef<HTMLInputElement>(null);
  const score = pwScore(pw);

  const check = (a: string, b: string, first: HTMLInputElement | null) => {
    first?.setCustomValidity(a && pwMissing(a).length ? p.pwWeak : "");
    second.current?.setCustomValidity(b && a !== b ? p.pwMismatch : "");
  };
  const eye = (
    <button type="button" onClick={() => setShow(!show)} aria-label={show ? p.pwHide : p.pwShow} aria-pressed={show}
      className="absolute inset-y-0 end-0 grid place-items-center w-11 text-[var(--muted)] hover:text-[var(--ink)]">
      <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12z" /><circle cx="12" cy="12" r="2.8" />
        {show && <path d="M4 4l16 16" />}
      </svg>
    </button>
  );
  const match = pw2.length > 0 && pw === pw2;

  return (
    <div className="grid gap-4">
      <div>
        <label className="label" htmlFor="password">{p.pw} *</label>
        <div className="relative">
          <input id="password" name="password" type={show ? "text" : "password"} className="input pe-11" required autoComplete="new-password" maxLength={128}
            aria-describedby="pw-meter pw-rules" value={pw}
            onChange={(e) => { setPw(e.target.value); check(e.target.value, pw2, e.target); }} />
          {eye}
        </div>
        <div id="pw-meter" className="pw-meter mt-2.5" data-score={score}>
          <div className="pw-meter__track" role="meter" aria-label={p.pwStrength} aria-valuemin={0} aria-valuemax={4} aria-valuenow={score} aria-valuetext={p.pwLevels[score] || undefined}>
            <span className="pw-meter__fill" style={{ transform: `scaleX(${pwFill(pw)})` }} />
          </div>
          <span className="pw-meter__label" aria-live="polite">
            {/* the level word slides in when it changes */}
            <span key={score} className="pw-meter__word">{p.pwLevels[score]}</span>
          </span>
        </div>
        <ul id="pw-rules" className="pw-rules mt-2 grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-1">
          {PW_RULE_KEYS.map((k) => {
            const ok = PW_RULES[k](pw);
            return (
              <li key={k} className="pw-rule" data-ok={ok}>
                <span className="pw-rule__dot" aria-hidden="true">
                  <svg viewBox="0 0 16 16" width="10" height="10" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round"><path d="m3.5 8.4 2.9 2.8 6-6.4" /></svg>
                </span>
                <span>{p.pwRules[k]}</span>
                <span className="sr-only">{ok ? "✓" : ""}</span>
              </li>
            );
          })}
        </ul>
      </div>
      <div>
        <label className="label" htmlFor="password2">{p.pw2} *</label>
        <div className="relative">
          <input ref={second} id="password2" name="password2" type={show ? "text" : "password"} className="input pe-11" required autoComplete="new-password" maxLength={128}
            value={pw2} aria-describedby="pw2-state" aria-invalid={pw2.length > 0 && !match && pw2.length >= pw.length}
            onChange={(e) => { setPw2(e.target.value); check(pw, e.target.value, null); }} />
        </div>
        <p id="pw2-state" className="pw-match mt-1.5 text-xs font-semibold" data-state={!pw2 ? "" : match ? "ok" : pw2.length >= pw.length ? "bad" : ""} aria-live="polite">
          {pw2 && (match ? `✓ ${p.pwMatch}` : pw2.length >= pw.length ? p.pwMismatch : "")}
        </p>
      </div>
    </div>
  );
}
