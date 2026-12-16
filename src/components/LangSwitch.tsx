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
          className={`inline-flex items-center justify-center min-w-10 min-h-10 px-2 text-xs font-extrabold rounded ${l === locale ? "bg-[var(--brand)] text-white" : "opacity-70 hover:opacity-100"}`}>
          {LABEL[l]}
        </Link>
      ))}
    </div>
  );
}
