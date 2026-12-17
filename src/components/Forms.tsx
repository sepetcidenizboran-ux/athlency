"use client";
import { useActionState } from "react";
import type { FormState } from "@/app/actions/auth";

export function Form({ action, children, className = "grid gap-4" }: { action: (s: FormState, f: FormData) => Promise<FormState>; children: React.ReactNode; className?: string }) {
  const [state, run, pending] = useActionState(action, undefined);
  return (
    <form action={run} className={className} aria-busy={pending}>
      {children}
      {state?.error && <p role="alert" className="text-red-600 text-sm font-semibold">{state.error}</p>}
      {state?.ok && <p role="status" className="text-emerald-700 text-sm font-semibold">{state.ok}</p>}
      <fieldset disabled={pending} className="contents"><SubmitSlot pending={pending} /></fieldset>
    </form>
  );
}
function SubmitSlot({ pending }: { pending: boolean }) { return pending ? <p className="text-sm text-slate-500">…</p> : null; }

export function Field({ label, name, type = "text", required, defaultValue, textarea, placeholder }: { label: string; name: string; type?: string; required?: boolean; defaultValue?: string | null; textarea?: boolean; placeholder?: string }) {
  return (
    <div>
      <label className="label" htmlFor={name}>{label}{required && " *"}</label>
      {textarea ? <textarea id={name} name={name} required={required} defaultValue={defaultValue ?? ""} rows={4} className="input" placeholder={placeholder} />
        : <input id={name} name={name} type={type} required={required} defaultValue={defaultValue ?? ""} className="input" placeholder={placeholder} />}
    </div>
  );
}
export function Check({ name, label, required = true }: { name: string; label: string; required?: boolean }) {
  return <label className="flex items-start gap-2 text-sm"><input type="checkbox" name={name} required={required} className="mt-1" /><span>{label}</span></label>;
}
