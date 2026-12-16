import type { Metadata } from "next";
import "../globals.css";
import { getCtx } from "@/lib/ctx";
import { dirOf, locales } from "@/lib/i18n-core";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { CookieBanner, ChatWidget } from "@/components/Widgets";

export const metadata: Metadata = {
  title: { default: "Athlency — Athlete & Club Digital Services", template: "%s | Athlency" },
  description: "Book signed items, digital content and exclusive experiences with athletes and clubs.",
};
export function generateStaticParams() { return locales.map((locale) => ({ locale })); }

export default async function LocaleLayout({ children, params }: { children: React.ReactNode; params: Promise<{ locale: string }> }) {
  const ctx = await getCtx((await params).locale);
  return (
    <html lang={ctx.locale} dir={dirOf(ctx.locale)}>
      <body className="sf min-h-screen flex flex-col overflow-x-clip">
        <Header ctx={ctx} />
        <main className="flex-1 min-w-0">{children}</main>
        <Footer ctx={ctx} />
        <CookieBanner text={ctx.t.cookieT} accept={ctx.t.accept} />
        <ChatWidget title={ctx.t.chat} text={ctx.t.chatP} />
      </body>
    </html>
  );
}
