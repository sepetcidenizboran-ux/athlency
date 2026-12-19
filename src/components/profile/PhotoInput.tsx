"use client";
import { useEffect, useRef, useState } from "react";

/*
  Photo picker for forms. Each chosen photo is shrunk in the browser (longest side 1600px, WEBP) before it is sent,
  so uploads stay small and fast even from a phone camera; the shrunk files are put back into the real <input type=file>
  (always in the page), so the surrounding form submits them like any other field. Shows previews; in `multiple` mode
  photos can be removed one by one.
*/
export type PhotoLabels = { choose: string; chooseMore: string; change: string; remove: string; preparing: string; tooBig: string; badType: string; maxPhotos: string };
const TYPES = ["image/jpeg", "image/png", "image/webp"];
const MAX_BYTES = 8 * 1024 * 1024;
const MAX_SIDE = 1600;
type Pic = { file: File; url: string };

async function shrink(file: File): Promise<File> {
  try {
    const bmp = await createImageBitmap(file);
    const k = Math.min(1, MAX_SIDE / Math.max(bmp.width, bmp.height));
    const canvas = document.createElement("canvas");
    canvas.width = Math.round(bmp.width * k); canvas.height = Math.round(bmp.height * k);
    canvas.getContext("2d")?.drawImage(bmp, 0, 0, canvas.width, canvas.height);
    bmp.close();
    const blob = await new Promise<Blob | null>((r) => canvas.toBlob(r, "image/webp", 0.86));
    if (!blob || blob.size >= file.size) return file; // already small: keep the original
    return new File([blob], file.name.replace(/\.\w+$/, "") + ".webp", { type: "image/webp" });
  } catch {
    return file; // the server checks every file again anyway
  }
}

export function PhotoInput({ name, labels, multiple = false, max = 1, required = false, shape = "portrait", id }: {
  name: string; labels: PhotoLabels; multiple?: boolean; max?: number; required?: boolean; shape?: "portrait" | "square"; id?: string;
}) {
  const input = useRef<HTMLInputElement>(null);
  const [pics, setPics] = useState<Pic[]>([]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const live = useRef<Pic[]>([]);
  useEffect(() => () => live.current.forEach((p) => URL.revokeObjectURL(p.url)), []);

  // the real input always holds exactly the photos shown (also after a cancelled or refused pick)
  const commit = (next: Pic[]) => {
    const dt = new DataTransfer();
    next.forEach((p) => dt.items.add(p.file));
    if (input.current) input.current.files = dt.files;
    live.current.filter((p) => !next.includes(p)).forEach((p) => URL.revokeObjectURL(p.url));
    live.current = next;
    setPics(next);
  };

  const pick = async (list: FileList | null) => {
    const chosen = [...(list ?? [])];
    setError("");
    if (!chosen.length) return commit(pics);
    if (chosen.some((f) => !TYPES.includes(f.type))) { setError(labels.badType); return commit(pics); }
    if (chosen.some((f) => f.size > MAX_BYTES * 4)) { setError(labels.tooBig); return commit(pics); }
    setBusy(true);
    const ready = await Promise.all(chosen.map(shrink));
    setBusy(false);
    if (ready.some((f) => f.size > MAX_BYTES)) { setError(labels.tooBig); return commit(pics); }
    const added = ready.map((file) => ({ file, url: URL.createObjectURL(file) }));
    const all = multiple ? [...pics, ...added] : added.slice(0, 1);
    if (all.length > max) setError(labels.maxPhotos);
    commit(all.slice(0, max));
  };

  const box = shape === "portrait" ? "aspect-[4/5]" : "aspect-square";
  const tile = `${box} grid place-items-center text-center rounded-xl border-2 border-dashed border-[var(--line)] hover:border-[var(--brand)] hover:bg-[var(--brand-soft)] cursor-pointer p-3 text-sm font-semibold text-[var(--muted)] transition-colors`;
  const inputId = id ?? `photo-${name}`;
  const canAdd = multiple ? pics.length < max : true;
  return (
    <div>
      <input ref={input} id={inputId} type="file" name={name} accept={TYPES.join(",")} multiple={multiple}
        required={required && !pics.length} className="sr-only" onChange={(e) => pick(e.currentTarget.files)} />
      <div className={multiple ? "grid gap-3 grid-cols-3 sm:grid-cols-5" : "flex items-center gap-4"}>
        {pics.map((p, i) => (
          <figure key={p.url} className={`relative ${box} ${multiple ? "" : "w-32 shrink-0"} rounded-xl overflow-hidden bg-[var(--surface-2)] border border-[var(--line)]`}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={p.url} alt="" className="w-full h-full object-cover" />
            {multiple && (
              <button type="button" onClick={() => commit(pics.filter((_, k) => k !== i))}
                className="absolute top-1.5 end-1.5 rounded-full bg-black/65 text-white text-xs px-2 py-1 hover:bg-black/80">{labels.remove}</button>
            )}
          </figure>
        ))}
        {canAdd && (!multiple && pics.length
          ? <label htmlFor={inputId} className="btn btn-ghost w-fit cursor-pointer">{busy ? labels.preparing : labels.change}</label>
          : <label htmlFor={inputId} className={`${tile} ${multiple ? "" : "w-32"}`}>
              {busy ? labels.preparing : <span className="grid gap-1 place-items-center"><span aria-hidden="true" className="text-2xl leading-none">+</span>{multiple && pics.length ? labels.chooseMore : labels.choose}</span>}
            </label>)}
      </div>
      {error && <p role="alert" className="mt-2 text-sm font-semibold text-red-600">{error}</p>}
    </div>
  );
}
