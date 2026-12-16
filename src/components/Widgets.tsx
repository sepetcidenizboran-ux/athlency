"use client";
import { useEffect, useState, useSyncExternalStore } from "react";

const noopSubscribe = () => () => {};

export function NewsletterForm({ locale, ph, cta, thanks }: { locale: string; ph: string; cta: string; thanks: string }) {
  const [state, setState] = useState<"idle" | "ok" | "err">("idle");
  return state === "ok" ? <p className="font-bold">{thanks}</p> : (
    <form className="flex gap-2 max-w-md" onSubmit={async (e) => {
      e.preventDefault();
      const email = new FormData(e.currentTarget).get("email");
      const r = await fetch("/api/newsletter", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ email, locale }) });
      setState(r.ok ? "ok" : "err");
    }}>
      <input name="email" type="email" required placeholder={ph} className="input" />
      <button className="btn btn-brand shrink-0">{cta}</button>
      {state === "err" && <span className="text-red-600 text-sm self-center">!</span>}
    </form>
  );
}

export function CookieBanner({ text, accept }: { text: string; accept: string }) {
  // The server always renders "no banner"; the client reads the cookie after hydration (no mismatch).
  const needsConsent = useSyncExternalStore(noopSubscribe, () => !document.cookie.includes("ath_cookie=1"), () => false);
  const [dismissed, setDismissed] = useState(false);
  const show = needsConsent && !dismissed;
  useEffect(() => { document.documentElement.classList.toggle("has-cookie-bar", show); }, [show]);
  if (!show) return null;
  return (
    <div className="cookie-bar fixed bottom-0 inset-x-0 z-50 bg-white text-[var(--text)] border-t border-[var(--line)] shadow-[0_-4px_20px_rgba(23,20,31,.08)] p-4 pb-[calc(1rem+env(safe-area-inset-bottom))] flex flex-wrap items-center justify-between gap-3 text-sm">
      <p className="min-w-0 flex-1 basis-56">{text}</p>
      <button className="btn btn-brand" onClick={() => { document.cookie = "ath_cookie=1; path=/; max-age=31536000"; setDismissed(true); }}>{accept}</button>
    </div>
  );
}

/** Integration slot: replace the body with your live-chat provider snippet (Crisp, Intercom, Tawk…). */
export function ChatWidget({ title, text }: { title: string; text: string }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="chat-slot fixed bottom-[calc(1rem+env(safe-area-inset-bottom))] end-4 z-40" id="live-chat-slot">
      {open && <div className="card shadow-xl w-72 p-4 mb-2"><p className="font-extrabold">{title}</p><p className="text-sm text-slate-600 mt-1">{text}</p></div>}
      <button aria-label={title} onClick={() => setOpen(!open)} className="btn btn-brand rounded-full! w-12 h-12 p-0 text-xl">💬</button>
    </div>
  );
}
