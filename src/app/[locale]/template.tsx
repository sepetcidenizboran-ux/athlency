"use client";
import { Suspense } from "react";
import { usePathname, useSearchParams } from "next/navigation";

/*
  Re-keyed on path AND query string, so filter/sort clicks that only change ?params also replay the entrance.
  Pages that filter in place and only mirror their filters into the address bar (the marketplace) are keyed on
  the path alone; otherwise every filter click would rebuild the page and throw the visitor's choice away.
*/
const IN_PLACE = /\/(services|athletes|clubs)\/?$/;
// an athlete page and its /athlete/x/service addresses are one page: picking a service only rewrites the address
const ATHLETE_PAGE = /^(\/[^/]+\/athlete\/[^/]+)(\/[^/]+)?\/?$/;
function Keyed({ children }: { children: React.ReactNode }) {
  const path = usePathname();
  const qs = useSearchParams().toString();
  const key = IN_PLACE.test(path) ? path : ATHLETE_PAGE.test(path) ? path.replace(ATHLETE_PAGE, "$1") : path + "?" + qs;
  return <div key={key} className="page-enter">{children}</div>;
}
export default function Template({ children }: { children: React.ReactNode }) {
  return <Suspense fallback={<div className="page-enter">{children}</div>}><Keyed>{children}</Keyed></Suspense>;
}
