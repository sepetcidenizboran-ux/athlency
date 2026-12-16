"use client";
import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";

const LABEL = { tr: "TR", en: "EN", ar: "AR" } as const;
export function LangSwitch({ locale }: { locale: string }) {
  const path = usePathname();
  const sp = useSearchParams().toString();
  const rest = path.split("/").slice(2).join("/");
  return (
    <div className="flex items-center gap-1" aria-label="Language">
      {(["tr", "en", "ar"] as const).map((l) => (
        <Link key={l} href={`/${l}${rest ? "/" + rest : ""}${sp ? "?" + sp : ""}`}
          onClick={() => { document.cookie = `ath_locale=${l}; path=/; max-age=31536000`; }}
          className={`px-1.5 py-0.5 text-xs font-extrabold rounded ${l === locale ? "bg-[var(--brand)] text-white" : "text-white/70 hover:text-white"}`}>
          {LABEL[l]}
        </Link>
      ))}
    </div>
  );
}
