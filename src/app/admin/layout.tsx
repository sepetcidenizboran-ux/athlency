import Link from "next/link";
import "../globals.css";
import { requireAdmin } from "@/lib/auth";

const links = [["", "Dashboard"], ["vendors", "Athletes"], ["services", "Services"], ["corporate", "Corporate approvals"], ["applications", "Applications"], ["requests", "Special requests"], ["orders", "Orders"], ["promos", "Promo codes"], ["banners", "Banners"], ["pages", "CMS pages"], ["subscribers", "Subscribers"]];
export const metadata = { title: "Athlency Admin" };
export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const u = await requireAdmin();
  return (
    <html lang="en"><body className="min-h-screen">
      <div className="grid md:grid-cols-[220px_1fr] min-h-screen">
        <aside className="bg-black text-white p-4 md:sticky md:top-0 md:h-screen">
          <div className="mb-4 flex items-center gap-2">{/* eslint-disable-next-line @next/next/no-img-element */}<img src="/logo-white.png" alt="Athlency" className="h-7 w-auto" /><span className="text-xs opacity-60">admin</span></div>
          <nav className="grid gap-1 text-sm">{links.map(([h, l]) => <Link key={h} href={`/admin/${h}`} className="px-2 py-1.5 rounded hover:bg-white/10">{l}</Link>)}</nav>
          <p className="text-xs opacity-60 mt-6">{u.email}</p><Link href="/" className="text-xs underline">← Storefront</Link>
        </aside>
        <main className="p-6 overflow-x-auto">{children}</main>
      </div>
    </body></html>
  );
}
