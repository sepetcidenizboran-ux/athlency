import { headers } from "next/headers";
import type { Market } from "./market";
export async function getMarket(): Promise<Market> {
  const h = await headers();
  return h.get("x-ath-market") === "TR" ? "TR" : "GLOBAL";
}
