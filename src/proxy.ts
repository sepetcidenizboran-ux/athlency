import { NextResponse, type NextRequest } from "next/server";

const locales = ["tr", "en", "ar"];

function detectMarket(req: NextRequest): "TR" | "GLOBAL" {
  // Market is derived from geo, never from user choice. Dev-only override for testing.
  if (process.env.NODE_ENV !== "production") {
    const q = req.nextUrl.searchParams.get("__market");
    if (q === "TR" || q === "GLOBAL") return q;
  }
  const country = (req.headers.get("x-vercel-ip-country") || req.headers.get("cf-ipcountry") || "").toUpperCase();
  if (country) return country === "TR" ? "TR" : "GLOBAL";
  const c = req.cookies.get("ath_market")?.value;
  if (c === "TR" || c === "GLOBAL") return c;
  return (req.headers.get("accept-language") ?? "").toLowerCase().startsWith("tr") ? "TR" : "GLOBAL";
}

export function proxy(req: NextRequest) {
  const { pathname } = req.nextUrl;
  const market = detectMarket(req);
  const first = pathname.split("/")[1];

  let res: NextResponse;
  if (pathname.startsWith("/admin") || locales.includes(first)) {
    const headers = new Headers(req.headers);
    headers.set("x-ath-market", market);
    res = NextResponse.next({ request: { headers } });
  } else {
    const cookie = req.cookies.get("ath_locale")?.value;
    const accept = (req.headers.get("accept-language") ?? "").toLowerCase();
    const loc = cookie && locales.includes(cookie) ? cookie : accept.startsWith("tr") || market === "TR" ? "tr" : accept.startsWith("ar") ? "ar" : "en";
    const url = req.nextUrl.clone();
    url.pathname = `/${loc}${pathname === "/" ? "" : pathname}`;
    url.searchParams.delete("__market");
    res = NextResponse.redirect(url);
  }
  if (req.cookies.get("ath_market")?.value !== market) res.cookies.set("ath_market", market, { path: "/", sameSite: "lax" });
  return res;
}
export const config = { matcher: ["/((?!api|_next|.*\\..*).*)"] };
