/*
  Photo storage for athlete / club uploads.
  Files go to the project's `uploads/` folder (git-ignored) and are served by src/app/uploads/[...path]/route.ts,
  so they also work after a production build. On a host without a persistent disk (e.g. Vercel) swap the two
  functions below for a cloud bucket (S3, R2, Vercel Blob…): callers only see "file in → URL out".
*/
import { mkdir, readFile, unlink, writeFile } from "node:fs/promises";
import path from "node:path";
import { randomBytes } from "node:crypto";

export const UPLOAD_ROOT = path.join(process.cwd(), "uploads");
export const MAX_PHOTO_BYTES = 8 * 1024 * 1024;
export const MAX_PHOTOS = 6;
export const CONTENT_TYPE: Record<string, string> = { jpg: "image/jpeg", png: "image/png", webp: "image/webp" };

/** The real image type from the first bytes (never trust the file name or the browser's type). */
function sniff(b: Buffer): "jpg" | "png" | "webp" | null {
  if (b.length > 3 && b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff) return "jpg";
  if (b.length > 8 && b.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))) return "png";
  if (b.length > 12 && b.toString("ascii", 0, 4) === "RIFF" && b.toString("ascii", 8, 12) === "WEBP") return "webp";
  return null;
}

/** The non-empty files sent under a form field. */
export const filesOf = (f: FormData, key: string) => f.getAll(key).filter((x): x is File => typeof x === "object" && x !== null && "arrayBuffer" in x && x.size > 0);

export type CheckedPhoto = { data: Buffer; ext: "jpg" | "png" | "webp" };
/** Reads and validates uploads before anything is saved; returns an error key instead of throwing. */
export async function checkPhotos(files: File[]): Promise<{ ok: CheckedPhoto[] } | { error: "tooBig" | "badType" }> {
  const ok: CheckedPhoto[] = [];
  for (const file of files) {
    if (file.size > MAX_PHOTO_BYTES) return { error: "tooBig" };
    const data = Buffer.from(await file.arrayBuffer());
    const ext = sniff(data);
    if (!ext) return { error: "badType" };
    ok.push({ data, ext });
  }
  return { ok };
}

const safeFolder = (folder: string) => folder.split("/").map((p) => p.replace(/[^a-zA-Z0-9-]/g, "")).filter(Boolean).join("/");

/** Saves checked photos under uploads/<folder>/ and returns their public URLs. */
export async function savePhotos(photos: CheckedPhoto[], folder: string): Promise<string[]> {
  const dir = safeFolder(folder);
  await mkdir(path.join(UPLOAD_ROOT, dir), { recursive: true });
  const urls: string[] = [];
  for (const p of photos) {
    const name = `${Date.now().toString(36)}-${randomBytes(6).toString("hex")}.${p.ext}`;
    await writeFile(path.join(UPLOAD_ROOT, dir, name), p.data);
    urls.push(`/uploads/${dir}/${name}`);
  }
  return urls;
}

/** Deletes an uploaded photo by its URL (anything else — seed photos, placeholders — is left alone). */
export async function deletePhoto(url: string) {
  const file = uploadPath(url.replace(/^\/uploads\//, "").split("/"));
  if (url.startsWith("/uploads/") && file) await unlink(file).catch(() => {});
}

/** Absolute path of an uploaded file from its URL parts, or null if the parts try to leave the folder. */
export function uploadPath(parts: string[]) {
  if (!parts.length || parts.some((p) => !/^[a-zA-Z0-9][a-zA-Z0-9._-]*$/.test(p))) return null;
  const file = path.join(UPLOAD_ROOT, ...parts);
  return file.startsWith(UPLOAD_ROOT + path.sep) ? file : null;
}
export const readUpload = (file: string) => readFile(file);

/** Uploaded or seed photos (not stand-in pictures or colour placeholders). */
export const isPhoto = (url: string, standIns: Set<string>) => url.startsWith("/") && !standIns.has(url);
