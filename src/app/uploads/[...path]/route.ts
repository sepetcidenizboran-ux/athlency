// Serves photos uploaded by athletes and clubs from the uploads/ folder (see src/lib/storage.ts).
import { CONTENT_TYPE, readUpload, uploadPath } from "@/lib/storage";

export async function GET(_req: Request, { params }: { params: Promise<{ path: string[] }> }) {
  const file = uploadPath((await params).path);
  const type = file ? CONTENT_TYPE[file.split(".").pop()?.toLowerCase() ?? ""] : undefined;
  if (!file || !type) return new Response("Not found", { status: 404 });
  try {
    const body = await readUpload(file);
    // file names are unique per upload, so they can be cached for good
    return new Response(new Uint8Array(body), {
      headers: { "Content-Type": type, "Cache-Control": "public, max-age=31536000, immutable", "X-Content-Type-Options": "nosniff" },
    });
  } catch {
    return new Response("Not found", { status: 404 });
  }
}
