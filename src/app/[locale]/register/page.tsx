import Link from "next/link";
import { getCtx } from "@/lib/ctx";
import { getAT } from "@/lib/account-i18n";

export default async function Register({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await getCtx((await params).locale);
  const a = getAT(locale);
  const cards = [
    { href: "individual", t: a.indT, p: a.indP, cta: a.indCta, img: "individual.jpg" },
    { href: "athlete", t: a.athT, p: a.athP, cta: a.athCta, img: "athlete.jpg" },
    { href: "club", t: a.clubT, p: a.clubP, cta: a.clubCta, img: "club.jpg" },
    { href: "corporate", t: a.corpT, p: a.corpP, cta: a.corpCta, img: "corporate.svg" },
  ];
  return (
    <div className="max-w-5xl mx-auto px-4 py-12">
      <h1 className="display text-3xl">{a.chooseT}</h1><p className="text-slate-600 mt-1 mb-6">{a.chooseP}</p>
      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {cards.map((c) => (
          <Link key={c.href} href={`/${locale}/register/${c.href}`} className="card p-4 flex flex-col gap-2 hover:border-[var(--brand)] transition-colors">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={`/img/register/${c.img}`} alt="" width={240} height={180} loading="lazy" decoding="async" className="w-full h-auto rounded-lg bg-white" />
            <h2 className="display text-lg">{c.t}</h2><p className="text-sm text-slate-600 flex-1">{c.p}</p>
            <span className="btn btn-brand mt-2 text-center">{c.cta}</span>
          </Link>
        ))}
      </div>
      <p className="text-sm mt-6">{a.haveAccount} <Link className="font-bold underline" href={`/${locale}/login`}>{a.login}</Link></p>
    </div>
  );
}
