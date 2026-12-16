import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { L, isLocale } from "@/lib/i18n-core";

type P = { params: Promise<{ locale: string; slug: string }> };
export async function generateMetadata({ params }: P): Promise<Metadata> {
  const { locale, slug } = await params;
  const pg = await db.cmsPage.findUnique({ where: { slug } });
  return { title: pg && isLocale(locale) ? L(pg.title, locale) : "Athlency" };
}
export default async function Cms({ params }: P) {
  const { locale, slug } = await params;
  const pg = await db.cmsPage.findUnique({ where: { slug } });
  if (!pg || !isLocale(locale)) notFound();
  return (
    <article className="max-w-3xl mx-auto px-4 py-12">
      <h1 className="display text-4xl mb-4">{L(pg.title, locale)}</h1>
      <div className="text-slate-700 leading-relaxed whitespace-pre-line">{L(pg.body, locale)}</div>
    </article>
  );
}
