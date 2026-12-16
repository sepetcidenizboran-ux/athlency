/** Page header with a cover picture. `img` is a file in /public/img/pages. Dark covers get white text, the light one dark text. */
export function PageCover({ img, title, sub, tone = "dark" }: { img: string; title: string; sub?: string; tone?: "dark" | "light" }) {
  const dark = tone === "dark";
  return (
    <div className={`relative overflow-hidden ${dark ? "bg-[#120e22] text-white" : "bg-[var(--surface-2)] text-[var(--text)]"}`}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={`/img/pages/${img}`} alt="" decoding="async" fetchPriority="high" className={`absolute inset-0 w-full h-full object-cover ${dark ? "opacity-80" : ""}`} />
      {dark && <div className="absolute inset-0 bg-gradient-to-r rtl:bg-gradient-to-l from-[#120e22]/85 via-[#120e22]/45 to-transparent" />}
      <div className="relative max-w-7xl mx-auto px-4 py-12 md:py-20">
        <h1 className="text-3xl md:text-5xl font-extrabold tracking-tight leading-tight max-w-3xl text-balance">{title}</h1>
        {sub && <p className={`mt-3 max-w-2xl md:text-lg ${dark ? "text-white/80" : "text-[var(--muted)]"}`}>{sub}</p>}
      </div>
    </div>
  );
}
