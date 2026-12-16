import Link from "next/link";

/* Shown for any missing page inside /[locale]. Next does not pass the locale here, so the copy is trilingual. */
export default function NotFound() {
  return (
    <div className="max-w-xl mx-auto px-4 py-14 text-center">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/img/empty/notfound.jpg" alt="" width={400} height={300} decoding="async" className="mx-auto w-72 sm:w-96 h-auto mix-blend-multiply" />
      <h1 className="display text-3xl mt-4">404</h1>
      <p className="mt-2 text-slate-600">Sayfa bulunamadı · Page not found · الصفحة غير موجودة</p>
      <Link href="/" className="btn btn-brand mt-6">Athlency</Link>
    </div>
  );
}
