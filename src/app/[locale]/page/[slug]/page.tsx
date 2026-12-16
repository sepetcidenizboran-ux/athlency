import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { L, isLocale } from "@/lib/i18n-core";
import { PageCover } from "@/components/PageCover";

const COVERS: Record<string, { img: string; tone?: "light" }> = { about: { img: "about.jpg" }, contact: { img: "contact.jpg", tone: "light" } };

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
  const cover = COVERS[slug];
  return (
    <>
      {cover && <PageCover img={cover.img} tone={cover.tone} title={L(pg.title, locale)} />}
      <article className={`max-w-3xl mx-auto px-4 ${cover ? "py-10" : "py-12"}`}>
        {!cover && <h1 className="display text-4xl mb-4">{L(pg.title, locale)}</h1>}
        <div className="text-slate-700 leading-relaxed whitespace-pre-line">{L(pg.body, locale)}</div>
      </article>
    </>
  );
}
