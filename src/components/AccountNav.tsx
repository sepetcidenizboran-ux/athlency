"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";

type Item = { href: string; label: string; icon: string };
/* Side menu (top tabs on phones). The active item follows the current URL. */
export function AccountNav({ items }: { items: Item[] }) {
  const path = usePathname();
  const active = (h: string, i: number) => (i === 0 ? path === h : path.startsWith(h));
  return (
    <nav aria-label="Account" className="flex lg:flex-col gap-1 overflow-x-auto lg:overflow-visible -mx-4 px-4 lg:mx-0 lg:px-0 pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
      {items.map((it, i) => (
        <Link key={it.href} href={it.href} aria-current={active(it.href, i) ? "page" : undefined}
          className={`flex items-center gap-2.5 whitespace-nowrap rounded-lg px-3.5 py-2.5 text-sm font-semibold min-h-11 ${active(it.href, i) ? "bg-[var(--brand)] text-white" : "text-[var(--muted)] hover:bg-[var(--surface-2)] hover:text-[var(--text)]"}`}>
          <span aria-hidden="true" className="w-5 text-center">{it.icon}</span>{it.label}
        </Link>
      ))}
    </nav>
  );
}
