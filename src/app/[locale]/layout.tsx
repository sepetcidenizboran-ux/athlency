import type { Metadata, Viewport } from "next";
import { Onest, IBM_Plex_Sans_Arabic } from "next/font/google";
import "../globals.css";
import { getCtx } from "@/lib/ctx";
import { dirOf, locales } from "@/lib/i18n-core";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { CookieBanner, ChatWidget } from "@/components/Widgets";

const sans = Onest({ subsets: ["latin", "latin-ext"], variable: "--font-onest", display: "swap" });
const arabic = IBM_Plex_Sans_Arabic({ subsets: ["arabic"], weight: ["400", "500", "600", "700"], variable: "--font-plex-ar", display: "swap" });

export const viewport: Viewport = { viewportFit: "cover", themeColor: "#09090d" };

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3417"),
  title: { default: "Athlency — Athlete & Club Digital Services", template: "%s | Athlency" },
  description: "Book digitally signed items, digital content and exclusive experiences with athletes and clubs.",
  openGraph: { type: "website", siteName: "Athlency", images: [{ url: "/og.jpg", width: 1200, height: 630, alt: "Athlency" }] },
  twitter: { card: "summary_large_image", images: ["/og.jpg"] },
};
export function generateStaticParams() { return locales.map((locale) => ({ locale })); }

export default async function LocaleLayout({ children, params }: { children: React.ReactNode; params: Promise<{ locale: string }> }) {
  const ctx = await getCtx((await params).locale);
  return (
    <html lang={ctx.locale} dir={dirOf(ctx.locale)} className={`${sans.variable} ${arabic.variable}`}>
      <body className="sf min-h-dvh flex flex-col overflow-x-clip">
        <Header ctx={ctx} />
        <main className="flex-1 min-w-0">{children}</main>
        <Footer ctx={ctx} />
        <CookieBanner text={ctx.t.cookieT} accept={ctx.t.accept} />
        <ChatWidget title={ctx.t.chat} text={ctx.t.chatP} />
      </body>
    </html>
  );
}
