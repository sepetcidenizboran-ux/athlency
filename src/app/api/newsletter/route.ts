import { db } from "@/lib/db";
import { z } from "zod";
export async function POST(req: Request) {
  const p = z.object({ email: z.string().email(), locale: z.string().default("en") }).safeParse(await req.json().catch(() => ({})));
  if (!p.success) return Response.json({ ok: false }, { status: 400 });
  await db.subscriber.upsert({ where: { email: p.data.email.toLowerCase() }, update: {}, create: { email: p.data.email.toLowerCase(), locale: p.data.locale } });
  return Response.json({ ok: true });
}
