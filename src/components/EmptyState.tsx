/** Friendly empty state: a small illustration above the message. `art` is a file name in /public/img/empty. */
export function EmptyState({ art, children, className = "" }: { art: "cart" | "search" | "shelf"; children: React.ReactNode; className?: string }) {
  return (
    <div className={`card p-8 text-center flex flex-col items-center gap-2 ${className}`}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={`/img/empty/${art}.jpg`} alt="" width={260} height={195} loading="lazy" decoding="async" className="w-48 sm:w-60 h-auto mix-blend-multiply" />
      <p className="text-slate-600">{children}</p>
    </div>
  );
}
