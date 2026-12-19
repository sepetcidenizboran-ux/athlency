"use client";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { matchesPrefix, norm } from "@/lib/search-norm";
import { SportIcon } from "@/components/SportIcon";

/** `link`: the parent label is itself a page (click goes there); its submenu opens on hover or keyboard focus. */
export type NavItem = { href: string; label: string; link?: boolean; children?: { href: string; label: string }[] };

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
    <nav ref={ref} className="hidden xl:flex items-center gap-0 2xl:gap-1 text-[0.9375rem] font-medium whitespace-nowrap" aria-label="Main">
      {items.map((it, i) => it.children ? (
        <div key={it.label} className="group/dd relative" data-open={open === i}
          onMouseEnter={() => setOpen(i)} onMouseLeave={() => setOpen((o) => (o === i ? null : o))}
          // keyboard: the submenu stays open while focus is anywhere inside it
          onFocus={it.link ? () => setOpen(i) : undefined}
          onBlur={it.link ? (e) => { if (!e.currentTarget.contains(e.relatedTarget as Node)) setOpen((o) => (o === i ? null : o)); } : undefined}>
          {it.link ? (
            <Link href={it.href} aria-haspopup="true" aria-expanded={open === i} aria-current={isActive(it.href) ? "page" : undefined}
              className="nav-link flex items-center gap-1.5">{it.label}<Chevron /></Link>
          ) : (
            // a mouse has already opened it by hovering, so its click keeps it open; touch and keyboard toggle
            <button type="button" aria-expanded={open === i} onClick={(e) => setOpen((e.nativeEvent as PointerEvent).pointerType === "mouse" ? i : open === i ? null : i)}
              className="nav-link flex items-center gap-1.5">{it.label}<Chevron /></button>
          )}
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

export type Suggestion =
  | { type: "vendor"; label: string; sub: string; href: string; image: string }
  | { type: "sport"; label: string; sub: string; href: string }
  | { type: "service"; label: string; href: string };
export type SuggestionGroups = { vendor: string; sport: string; service: string; none: string };
// how many suggestions of each kind the list shows at most
const LIMIT = { vendor: 6, sport: 3, service: 4 } as const;

function SuggestionIcon({ s }: { s: Suggestion }) {
  if (s.type === "vendor") {
    const photo = /^(https?:|\/)/.test(s.image);
    const [a, b] = photo ? [] : s.image.split("|");
    return photo
      // eslint-disable-next-line @next/next/no-img-element
      ? <img src={s.image} alt="" width={36} height={36} loading="lazy" className="w-9 h-9 rounded-full object-cover object-top shrink-0 bg-[var(--surface-2)]" />
      : <span className="w-9 h-9 rounded-full shrink-0 grid place-items-center text-white text-sm font-bold" style={{ background: `linear-gradient(135deg, ${a || "#4310bd"}, ${b || "#0f1117"})` }} aria-hidden="true">{s.label.charAt(0)}</span>;
  }
  if (s.type === "sport") return <span className="w-9 h-9 rounded-full shrink-0 grid place-items-center bg-[var(--surface-2)] text-[var(--brand)]" aria-hidden="true"><SportIcon slug={s.sub} size={18} /></span>;
  return (
    <span className="w-9 h-9 rounded-full shrink-0 grid place-items-center bg-[var(--surface-2)] text-[var(--muted)]" aria-hidden="true">
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true"><circle cx="11" cy="11" r="7" /><path d="m20 20-3.5-3.5" /></svg>
    </span>
  );
}

/** Search: an icon that opens a full-width bar under the header; suggestions appear while typing. */
export function SearchToggle({ action, placeholder, label, close, suggestions = [], groups }: {
  action: string; placeholder: string; label: string; close: string; suggestions?: Suggestion[]; groups?: SuggestionGroups;
}) {
  const [open, setOpen] = useState(false);
  // stays true while the panel plays its closing animation, so it slides away instead of vanishing
  const [mounted, setMounted] = useState(false);
  const closeTimer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const [q, setQ] = useState("");
  const [active, setActive] = useState(-1);
  const input = useRef<HTMLInputElement>(null);
  const router = useRouter();
  useEffect(() => { if (open) input.current?.focus(); }, [open]);

  // athletes and clubs first, then sports, then services; each kind capped
  const matches = q.trim()
    ? (["vendor", "sport", "service"] as const).flatMap((type) =>
        suggestions.filter((s) => s.type === type && matchesPrefix(s.label, q)).slice(0, LIMIT[type]))
    : [];
  const showList = mounted && q.trim().length > 0 && !!groups;

  const openPanel = () => { clearTimeout(closeTimer.current); setMounted(true); setOpen(true); };
  const shut = () => {
    setOpen(false); setActive(-1);
    clearTimeout(closeTimer.current);
    // matches the .search-panel closing animation in globals.css
    closeTimer.current = setTimeout(() => { setMounted(false); setQ(""); }, 180);
  };
  useEffect(() => () => clearTimeout(closeTimer.current), []);
  const go = (s: Suggestion) => { shut(); router.push(s.href); };
  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Escape") { shut(); return; }
    if (!matches.length) return;
    if (e.key === "ArrowDown") { e.preventDefault(); setActive((i) => (i + 1) % matches.length); }
    else if (e.key === "ArrowUp") { e.preventDefault(); setActive((i) => (i <= 0 ? matches.length - 1 : i - 1)); }
    else if (e.key === "Enter" && active >= 0) { e.preventDefault(); go(matches[active]); }
  };

  return (
    <>
      <button type="button" onClick={() => (open ? shut() : openPanel())} aria-expanded={open} aria-label={open ? close : label} className="icon-btn">
        {open
          ? <svg key="x" className="search-icon-swap" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18" /></svg>
          : <svg key="s" className="search-icon-swap" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true"><circle cx="11" cy="11" r="7" /><path d="m20 20-3.5-3.5" /></svg>}
      </button>
      {mounted && (
        <div data-state={open ? "open" : "closed"} inert={!open} className="search-panel absolute inset-x-0 top-full border-b border-[var(--line)] bg-[var(--surface)] shadow-sm">
          <form action={action} role="search" className="relative max-w-3xl mx-auto px-4 py-3 flex gap-2" onKeyDown={onKeyDown} onSubmit={() => shut()}>
            <input ref={input} name="q" type="search" enterKeyHint="search" placeholder={placeholder} aria-label={label} autoComplete="off"
              role="combobox" aria-expanded={showList} aria-controls="search-suggest" aria-autocomplete="list"
              aria-activedescendant={active >= 0 ? `search-opt-${active}` : undefined}
              value={q} onChange={(e) => { setQ(e.target.value); setActive(-1); }}
              className="input search-input rounded-full ps-4" />
            <button className="btn btn-brand rounded-full! shrink-0">{label}</button>
            {showList && (
              <div id="search-suggest" role="listbox" aria-label={label}
                className="search-suggest absolute start-4 end-4 top-full -mt-1 card shadow-lg p-1.5 max-h-[min(70vh,28rem)] overflow-y-auto overscroll-contain z-50">
                {matches.length ? matches.map((s, i) => (
                  <div key={`${s.type}-${s.href}`} className="search-row" style={{ "--i": Math.min(i, 6) } as React.CSSProperties}>
                    {(i === 0 || matches[i - 1].type !== s.type) && (
                      <p className="px-3 pt-2.5 pb-1 text-xs font-semibold uppercase tracking-wide text-[var(--muted)] rtl:tracking-normal">{groups![s.type]}</p>
                    )}
                    <Link id={`search-opt-${i}`} role="option" aria-selected={active === i} href={s.href} onClick={shut} onMouseEnter={() => setActive(i)}
                      className={`flex items-center gap-3 rounded-md px-3 py-2 min-h-12 ${active === i ? "bg-[var(--surface-2)]" : ""}`}>
                      <SuggestionIcon s={s} />
                      <span className="min-w-0">
                        <span className="block font-semibold truncate"><Highlight text={s.label} q={q} /></span>
                        {s.type === "vendor" && s.sub && <span className="block text-xs text-[var(--muted)] truncate">{s.sub}</span>}
                      </span>
                    </Link>
                  </div>
                )) : <p className="px-3 py-3 text-sm text-[var(--muted)]">{groups!.none}</p>}
              </div>
            )}
          </form>
        </div>
      )}
    </>
  );
}

/** Bolds the start of each word the visitor has typed. */
function Highlight({ text, q }: { text: string; q: string }) {
  const typed = norm(q).split(/[^\p{L}\p{N}]+/u).filter(Boolean);
  return <>{text.split(/(\s+)/).map((w, i) => {
    const n = norm(w);
    const hit = typed.filter((t) => n.startsWith(t)).sort((a, b) => b.length - a.length)[0];
    return hit ? <span key={i}><mark className="bg-transparent text-[var(--brand)]">{w.slice(0, hit.length)}</mark>{w.slice(hit.length)}</span> : <span key={i}>{w}</span>;
  })}</>;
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
                {/* a parent that is itself a page: its name is a link, the chevron opens the submenu */}
                <summary className="flex items-center justify-between min-h-12 font-semibold cursor-pointer list-none">
                  {it.link ? <Link href={it.href} className="flex-1 self-stretch flex items-center">{it.label}</Link> : it.label}
                  <span className="grid place-items-center w-12 self-stretch -me-3">
                    <Chevron />
                  </span>
                </summary>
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
