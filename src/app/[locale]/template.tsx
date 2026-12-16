"use client";
import { Suspense } from "react";
import { usePathname, useSearchParams } from "next/navigation";

/* Re-keyed on path AND query string, so filter/sort clicks that only change ?params also replay the entrance. */
function Keyed({ children }: { children: React.ReactNode }) {
  const key = usePathname() + "?" + useSearchParams().toString();
  return <div key={key} className="page-enter">{children}</div>;
}
export default function Template({ children }: { children: React.ReactNode }) {
  return <Suspense fallback={<div className="page-enter">{children}</div>}><Keyed>{children}</Keyed></Suspense>;
}
