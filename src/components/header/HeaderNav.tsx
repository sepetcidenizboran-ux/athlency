"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";

export type NavItem = { href: string; label: string; children?: { href: string; label: string }[] };

function Chevron() {
  return <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className="transition-transform duration-200 group-data-[open=true]/dd:rotate-180"><path d="m6 9 6 6 6-6" /></svg>;
}

/** Desktop nav: plain links + dropdowns (hover on mouse, click/keyboard everywhere, Esc and outside click close). */
export function HeaderNav({ items, home }: { items: NavItem[]; home: string }) {
  const path = usePathname();
  const [open, setOpen] = useState<number | null>(null);
  const ref = useRef<HTMLElement>(null);
  useEffect(() => {
    const onDoc = (e: MouseEvent) => { if (!ref.current?.contains(e.target as Node)) setOpen(null); };
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") setOpen(null); };
    document.addEventListener("click", onDoc);
    document.addEventListener("keydown", onKey);
    return () => { document.removeEventListener("click", onDoc); document.removeEventListener("keydown", onKey); };
  }, []);
  const isActive = (href: string) => (href === home ? path === home : path.startsWith(href.split("?")[0]) && !href.includes("?"));
  return (
    <nav ref={ref} className="hidden xl:flex items-center gap-1 text-[0.9375rem] font-medium" aria-label="Main">
      {items.map((it, i) => it.children ? (
        <div key={it.label} className="group/dd relative" data-open={open === i}
          onMouseEnter={() => setOpen(i)} onMouseLeave={() => setOpen((o) => (o === i ? null : o))}>
          <button type="button" aria-expanded={open === i} onClick={() => setOpen(open === i ? null : i)}
            className="nav-link flex items-center gap-1.5">{it.label}<Chevron /></button>
          <div className={`absolute top-full start-0 pt-2 z-50 ${open === i ? "visible opacity-100 translate-y-0" : "invisible opacity-0 -translate-y-1"} transition-[opacity,transform,visibility] duration-150 ease-out`}>
            <ul className="card shadow-lg min-w-60 p-1.5">
              {it.children.map((c) => (
                <li key={c.href}><Link href={c.href} onClick={() => setOpen(null)} className="block rounded-md px-3 py-2.5 text-sm hover:bg-[var(--surface-2)]">{c.label}</Link></li>
              ))}
            </ul>
          </div>
        </div>
      ) : (
        <Link key={it.href} href={it.href} aria-current={isActive(it.href) ? "page" : undefined} className="nav-link">{it.label}</Link>
      ))}
    </nav>
  );
}

/** Search: an icon that opens a full-width bar under the header. */
export function SearchToggle({ action, placeholder, label, close }: { action: string; placeholder: string; label: string; close: string }) {
  const [open, setOpen] = useState(false);
  const input = useRef<HTMLInputElement>(null);
  useEffect(() => { if (open) input.current?.focus(); }, [open]);
  return (
    <>
      <button type="button" onClick={() => setOpen(!open)} aria-expanded={open} aria-label={open ? close : label} className="icon-btn">
        {open
          ? <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18" /></svg>
          : <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true"><circle cx="11" cy="11" r="7" /><path d="m20 20-3.5-3.5" /></svg>}
      </button>
      {open && (
        <div className="absolute inset-x-0 top-full border-b border-[var(--line)] bg-[var(--surface)] shadow-sm">
          <form action={action} role="search" className="max-w-3xl mx-auto px-4 py-3 flex gap-2" onKeyDown={(e) => { if (e.key === "Escape") setOpen(false); }}>
            <input ref={input} name="q" type="search" enterKeyHint="search" placeholder={placeholder} aria-label={label} className="input search-input rounded-full ps-4" />
            <button className="btn btn-brand rounded-full! shrink-0">{label}</button>
          </form>
        </div>
      )}
    </>
  );
}

/** Phone/tablet menu: a sheet under the header with every nav link. */
export function MobileMenu({ items, label, close, children }: { items: NavItem[]; label: string; close: string; children?: React.ReactNode }) {
  const [open, setOpen] = useState(false);
  const path = usePathname();
  const [lastPath, setLastPath] = useState(path);
  if (path !== lastPath) { setLastPath(path); setOpen(false); }
  useEffect(() => {
    document.documentElement.style.overflow = open ? "hidden" : "";
    return () => { document.documentElement.style.overflow = ""; };
  }, [open]);
  return (
    <div className="xl:hidden">
      <button type="button" onClick={() => setOpen(!open)} aria-expanded={open} aria-label={open ? close : label} className="icon-btn">
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
          {open ? <path d="M6 6l12 12M18 6 6 18" /> : <path d="M4 7h16M4 12h16M4 17h16" />}
        </svg>
      </button>
      {open && (
        <div className="fixed inset-x-0 bottom-0 top-[var(--hdr-h,64px)] z-40 overflow-y-auto overscroll-contain bg-[var(--surface)] border-t border-[var(--line)] pb-[env(safe-area-inset-bottom)]">
          <nav className="max-w-7xl mx-auto px-4 py-4 flex flex-col" aria-label="Mobile">
            {items.map((it) => it.children ? (
              <details key={it.label} className="border-b border-[var(--line)] group/m">
                <summary className="flex items-center justify-between min-h-12 font-semibold cursor-pointer list-none">{it.label}<Chevron /></summary>
                <ul className="pb-2">
                  {it.children.map((c) => <li key={c.href}><Link href={c.href} className="block py-2.5 ps-3 text-[var(--muted)]">{c.label}</Link></li>)}
                </ul>
              </details>
            ) : (
              <Link key={it.href} href={it.href} className="flex items-center min-h-12 font-semibold border-b border-[var(--line)]">{it.label}</Link>
            ))}
            <div className="pt-4 flex flex-col gap-3">{children}</div>
          </nav>
        </div>
      )}
    </div>
  );
}
