"use client";
import { useRef } from "react";

/** A horizontal product row: swipe on phones, arrow buttons on mouse devices, snaps to cards. */
export function Rail({ children, label, prev, next }: { children: React.ReactNode; label: string; prev: string; next: string }) {
  const ref = useRef<HTMLUListElement>(null);
  const step = (dir: 1 | -1) => {
    const el = ref.current;
    if (!el) return;
    const rtl = getComputedStyle(el).direction === "rtl";
    el.scrollBy({ left: dir * (rtl ? -1 : 1) * el.clientWidth * 0.85, behavior: "smooth" });
  };
  return (
    <div className="relative group/rail">
      <ul ref={ref} aria-label={label}
        className="rail flex gap-3 md:gap-4 overflow-x-auto snap-x snap-mandatory scrollbar-none overscroll-x-contain scroll-px-4 -mx-4 px-4 pb-1">
        {children}
      </ul>
      <button type="button" onClick={() => step(-1)} aria-label={prev}
        className="carousel-arrow hidden pointer-fine:grid absolute top-[38%] -start-3 -translate-y-1/2 z-10 opacity-0 group-hover/rail:opacity-100 focus-visible:opacity-100">
        <span className="rtl:-scale-x-100" aria-hidden="true">‹</span>
      </button>
      <button type="button" onClick={() => step(1)} aria-label={next}
        className="carousel-arrow hidden pointer-fine:grid absolute top-[38%] -end-3 -translate-y-1/2 z-10 opacity-0 group-hover/rail:opacity-100 focus-visible:opacity-100">
        <span className="rtl:-scale-x-100" aria-hidden="true">›</span>
      </button>
    </div>
  );
}
