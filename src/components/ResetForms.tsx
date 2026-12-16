"use client";
import { useActionState } from "react";
import Link from "next/link";
import { forgotAction, resetAction } from "@/app/actions/auth";

export function ForgotForm({ locale, t }: { locale: string; t: { email: string; sendReset: string; resetSent: string } }) {
  const [s, run] = useActionState(forgotAction, undefined);
  const [msg, link] = (s?.ok ?? "").split("|");
  return (
    <form action={run} className="card p-5 grid gap-4">
      <input type="hidden" name="locale" value={locale} />
      <div><label className="label" htmlFor="email">{t.email}</label><input id="email" name="email" type="email" required className="input" /></div>
      <button className="btn">{t.sendReset}</button>
      {msg && <p className="text-sm text-emerald-700 font-semibold">{t.resetSent}</p>}
      {link && <p className="text-xs text-slate-500">Dev only (no mail provider in Phase 1): <Link className="underline" href={link}>{link}</Link></p>}
    </form>
  );
}
export function ResetForm({ locale, token, t }: { locale: string; token: string; t: { newPassword: string; save: string } }) {
  const [s, run] = useActionState(resetAction, undefined);
  return (
    <form action={run} className="card p-5 grid gap-4">
      <input type="hidden" name="locale" value={locale} /><input type="hidden" name="token" value={token} />
      <div><label className="label" htmlFor="password">{t.newPassword}</label><input id="password" name="password" type="password" required minLength={8} className="input" /></div>
      <button className="btn">{t.save}</button>
      {s?.error && <p role="alert" className="text-red-600 text-sm">{s.error}</p>}
    </form>
  );
}
