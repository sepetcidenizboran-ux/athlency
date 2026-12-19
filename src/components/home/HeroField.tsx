"use client";
import { useEffect, useRef } from "react";
import { WORLD_COLS, WORLD_ROWS, WORLD_STEP, WORLD_TOP } from "@/lib/world-dots";

/*
  Living world map behind the hero's phone demo. A dotted map of the world; it listens to the demo:
  - every new pick (service type, athlete, occasion) lights up a fan somewhere in the world; the athlete glows in their city
    (the city fades back to a small ember when the next fan lights up)
  - order received → a line flies from the fan to the athlete; preparing → the athlete's point pulses;
    delivered → a line flies back from the athlete to the fan and lands with a burst
  - colour follows the service type (video violet · signed gold · social pink · event teal)
  - now and then a random spot on the map twinkles, so the map feels live
  - even with nothing going on, slow light waves roll across the map and the dots sway gently
  Canvas 2D; dots are batched into a few brightness steps per frame (reduced motion: one still buffer).
  Paused while off screen or in a background tab; reduced-motion users get still frames.
*/
export const DEMO_EVENT = "athlency:demo";
export type DemoSignal = { type: string; athlete?: string; name?: string; occ?: string; typed: number; phase: "pick" | "order" | "done"; step: number };

type RGB = [number, number, number];
type LL = [number, number]; // [lon, lat]
const HUE: Record<string, RGB> = { video: [167, 139, 250], signed: [245, 185, 66], social: [244, 114, 182], event: [45, 212, 191] };

// where the demo athletes play (others: Istanbul)
const HOME: Record<string, LL> = {
  "Alperen Şengün": [-95.37, 29.76], // Houston
  "Kenan Yıldız": [7.69, 45.07],     // Turin
};
const ISTANBUL: LL = [28.98, 41.01];
// fans around the world
const FANS: LL[] = [
  [-74.0, 40.7], [-118.2, 34.05], [-79.4, 43.65], [-99.13, 19.43], [-46.63, -23.55], [-58.38, -34.6], [-0.13, 51.5], [2.35, 48.86],
  [13.4, 52.52], [-3.7, 40.42], [4.9, 52.37], [12.5, 41.9], [37.62, 55.75], [55.27, 25.2], [46.72, 24.71], [31.24, 30.04],
  [21.01, 52.23], [44.79, 41.72], [51.39, 35.69], [38.76, 9.03], [15.27, -4.44], [-7.59, 33.57], [-0.19, 5.6], [116.4, 39.9],
  [121.47, 31.23], [120.98, 14.6], [100.5, 13.75], [-17.45, 14.69], [-21.9, 64.15], [10.75, 59.91], [24.94, 60.17], [30.52, 50.45],
  [3.38, 6.52], [36.82, -1.29], [28.05, -26.2], [72.88, 19.08], [49.87, 40.41], [139.69, 35.69], [126.98, 37.57], [103.82, 1.35],
  [151.21, -33.87], [51.53, 25.29], [76.95, 43.24], [23.73, 37.98], [-87.63, 41.88], [18.07, 59.33], [-9.14, 38.72], [32.85, 39.93],
];
// every land dot of the map, in degrees
const LAND: LL[] = [];
WORLD_ROWS.forEach((hex, r) => {
  for (let c = 0; c < WORLD_COLS; c++) {
    if ((parseInt(hex[c >> 2], 16) >> (3 - (c & 3))) & 1) LAND.push([-180 + c * WORLD_STEP + (r % 2) + 0.5, WORLD_TOP - r * WORLD_STEP]);
  }
});

type Arc = { a: LL; b: LL; t0: number; dur: number; landed: boolean; out: number };
type Ring = { at: LL; t: number; s: number; c: RGB };
type Ember = { at: LL; t: number };

export function HeroField() {
  const cv = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = cv.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;
    const section = canvas.closest("section") ?? document.body;
    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const map = document.createElement("canvas");
    const mctx = map.getContext("2d");
    if (!mctx) return;

    let W = 0, H = 0, dpr = 1;
    const view = { s: 4, lon0: 0, lat0: 8, ax: 0, ay: 0 };
    const phone = { x: 0, y: 0, w: 0, h: 0 };
    const copy = { x: 0, y: 0, w: 0, h: 0 }; // headline + form column: fans are not lit underneath it
    const sig: DemoSignal = { type: "", typed: 0, phase: "pick", step: 0 };
    const col: RGB = [...HUE.video];
    let athlete: LL = ISTANBUL, fan: LL = FANS[0];
    let fanT = 0, energy = 0, working = false;
    const arcs: Arc[] = [];
    const rings: Ring[] = [], embers: Ember[] = [], sparks: Ember[] = [];
    let lastSpark = 0, lastPulse = 0;

    const P = ([lon, lat]: LL) => [view.ax + (lon - view.lon0) * view.s, view.ay - (lat - view.lat0) * view.s] as const;
    const behindPhone = (x: number, y: number) => x > phone.x - 12 && x < phone.x + phone.w + 12 && y > phone.y - 12 && y < phone.y + phone.h + 12;
    const onScreenPt = (x: number, y: number) => x > 24 && x < W - 24 && y > 24 && y < H - 24;

    const layout = () => {
      const c = canvas.getBoundingClientRect();
      const el = section.querySelector(".to-phone");
      if (el) { const r = el.getBoundingClientRect(); phone.x = r.left - c.left; phone.y = r.top - c.top; phone.w = r.width; phone.h = r.height; }
      const cp = W >= 1024 ? section.querySelector(".hero-copy") : null;
      if (cp) { const r = cp.getBoundingClientRect(); copy.x = r.left - c.left; copy.y = r.top - c.top; copy.w = r.width; copy.h = r.height; } else copy.w = 0;
      if (W >= 768) {
        // the whole world across the hero, a little larger than the width so it fills the height too
        view.s = Math.max(W / 360, (H * 0.85) / 128); view.lon0 = 0; view.lat0 = 8; view.ax = W / 2; view.ay = H / 2;
      } else {
        // phones: a closer map centred on Istanbul, just above the phone
        view.s = (W * 1.8) / 360; view.lon0 = ISTANBUL[0]; view.lat0 = ISTANBUL[1]; view.ax = W / 2; view.ay = Math.max(60, phone.y - 50);
      }
      // map dots, drawn once
      map.width = canvas.width; map.height = canvas.height;
      mctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      mctx.clearRect(0, 0, W, H);
      mctx.fillStyle = "rgba(200,190,255,.3)";
      rad = Math.max(0.7, Math.min(1.5, view.s * 0.3));
      const seen: number[] = [];
      for (const p of LAND) {
        const [x, y] = P(p);
        if (x < -4 || x > W + 4 || y < -4 || y > H + 4) continue;
        seen.push(x, y);
        mctx.beginPath(); mctx.arc(x, y, rad, 0, Math.PI * 2); mctx.fill();
      }
      dots = Float32Array.from(seen);
    };
    // the map at rest is never quite still: two slow light waves roll across the continents and the dots sway a little.
    // Dots are sorted into a few brightness steps so each step is a single fill.
    let dots = new Float32Array(0), rad = 1;
    const STEPS = 6, buckets: number[][] = Array.from({ length: STEPS }, () => []);
    // the waves are slow, so the dot layer is redrawn into its buffer ~30 times a second; frames in between reuse it
    let dotsAt = 0;
    const drawDots = (now: number) => {
      if (now - dotsAt < 32 && now >= dotsAt) return;
      dotsAt = now;
      mctx.clearRect(0, 0, W, H);
      for (const b of buckets) b.length = 0;
      const t1 = now * 0.0011, t2 = now * 0.0007, t3 = now * 0.0016;
      for (let i = 0; i < dots.length; i += 2) {
        const x = dots[i], y = dots[i + 1];
        const w = 0.6 * (0.5 + 0.5 * Math.sin(x * 0.011 + y * 0.005 - t1)) + 0.4 * (0.5 + 0.5 * Math.sin(x * 0.004 - y * 0.012 + t2));
        buckets[Math.min(STEPS - 1, (w * STEPS) | 0)].push(x + Math.sin(y * 0.05 + t3) * 0.6, y + Math.sin(x * 0.03 - t3) * 0.8);
      }
      for (let s = 0; s < STEPS; s++) {
        const b = buckets[s];
        if (!b.length) continue;
        mctx.fillStyle = `rgba(200,190,255,${(0.16 + s * 0.055).toFixed(3)})`;
        mctx.beginPath();
        for (let i = 0; i < b.length; i += 2) { mctx.moveTo(b[i] + rad, b[i + 1]); mctx.arc(b[i], b[i + 1], rad, 0, Math.PI * 2); }
        mctx.fill();
      }
    };
    const resize = () => {
      const w = canvas.clientWidth, h = canvas.clientHeight;
      if (!w || !h) return;
      dpr = Math.min(devicePixelRatio || 1, 1.5);
      canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      W = w; H = h;
      layout();
      if (reduce) draw(performance.now());
    };

    // a new fan: somewhere visible, not behind the phone, not too close to the athlete or the last fan
    const newFan = (now: number) => {
      const [ax, ay] = P(athlete), [lx, ly] = P(fan);
      const ok = FANS.filter((f) => {
        const [x, y] = P(f);
        const underCopy = x > copy.x - 16 && x < copy.x + copy.w + 16 && y > copy.y - 16 && y < copy.y + copy.h + 16;
        return f !== fan && onScreenPt(x, y) && !behindPhone(x, y) && !underCopy && Math.hypot(x - ax, y - ay) > 80 && Math.hypot(x - lx, y - ly) > 60;
      });
      const pool = ok.length ? ok : FANS.filter((f) => f !== fan);
      if (fanT) embers.push({ at: fan, t: now });
      if (embers.length > 8) embers.shift();
      fan = pool[Math.floor(Math.random() * pool.length)]; fanT = now;
      rings.push({ at: fan, t: now, s: 1, c: [...(HUE[sig.type] ?? col)] });
    };

    const onSignal = (e: Event) => {
      const s = (e as CustomEvent<DemoSignal>).detail, now = performance.now();
      layout();
      const home = (s.name && HOME[s.name]) || ISTANBUL;
      if (home !== athlete) { athlete = home; rings.push({ at: athlete, t: now, s: 0.8, c: [255, 255, 255] }); }
      const picked = s.type !== sig.type || s.athlete !== sig.athlete || s.occ !== sig.occ;
      Object.assign(sig, s);
      if (s.phase === "pick") {
        working = false;
        for (const a of arcs) if (!a.out) a.out = now;
        if (picked) newFan(now);
        else energy = Math.min(1, energy + 0.25); // typing: the fan's light flickers up
      }
      if (s.phase === "order") {
        if (s.step === 1 && !arcs.some((a) => a.b === athlete && !a.out)) arcs.push({ a: fan, b: athlete, t0: now, dur: 1100, landed: false, out: 0 });
        working = s.step === 2;
        if (s.step >= 3 && !arcs.some((a) => a.a === athlete && !a.out)) arcs.push({ a: athlete, b: fan, t0: now, dur: 1100, landed: false, out: 0 });
      }
      if (reduce) { col.splice(0, 3, ...(HUE[sig.type] ?? HUE.video)); for (const a of arcs) a.t0 = -1e9; draw(now); }
    };

    const rgba = (c: RGB, a: number) => `rgba(${c[0] | 0},${c[1] | 0},${c[2] | 0},${Math.max(0, Math.min(1, a)).toFixed(3)})`;
    const glow = (x: number, y: number, r: number, c: RGB, a: number) => {
      if (!(r > 0)) return; // the frame clock can sit a hair behind an event's timestamp
      const g = ctx.createRadialGradient(x, y, 0, x, y, r);
      g.addColorStop(0, rgba(c, a)); g.addColorStop(1, rgba(c, 0));
      ctx.fillStyle = g; ctx.fillRect(x - r, y - r, r * 2, r * 2);
    };
    const dot = (x: number, y: number, r: number, c: RGB, a: number) => { ctx.fillStyle = rgba(c, a); ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill(); };
    // a raised curve between two points; t = how much of it is drawn
    const curve = (a: LL, b: LL) => {
      const [x1, y1] = P(a), [x2, y2] = P(b), d = Math.hypot(x2 - x1, y2 - y1);
      return { x1, y1, x2, y2, cx: (x1 + x2) / 2, cy: Math.min(y1, y2) - d * 0.32 };
    };
    const at = (q: ReturnType<typeof curve>, t: number) => {
      const u = 1 - t;
      return [u * u * q.x1 + 2 * u * t * q.cx + t * t * q.x2, u * u * q.y1 + 2 * u * t * q.cy + t * t * q.y2] as const;
    };

    const draw = (now: number) => {
      const target = HUE[sig.type] ?? HUE.video;
      for (let i = 0; i < 3; i++) col[i] += (target[i] - col[i]) * 0.06;
      ctx.clearRect(0, 0, W, H);
      if (!reduce) drawDots(now);
      ctx.drawImage(map, 0, 0, W, H);

      // twinkles: a random land dot lights up for a moment
      if (!reduce && now - lastSpark > 260) {
        lastSpark = now;
        const p = LAND[Math.floor(Math.random() * LAND.length)], [x, y] = P(p);
        if (onScreenPt(x, y)) sparks.push({ at: p, t: now });
      }
      for (let i = sparks.length - 1; i >= 0; i--) {
        const age = (now - sparks[i].t) / 1400;
        if (age >= 1) { sparks.splice(i, 1); continue; }
        const [x, y] = P(sparks[i].at), a = Math.sin(age * Math.PI);
        dot(x, y, 1.6, [255, 255, 255], 0.55 * a);
      }
      // earlier fans: small embers that fade
      for (let i = embers.length - 1; i >= 0; i--) {
        const age = (now - embers[i].t) / 9000;
        if (age >= 1) { embers.splice(i, 1); continue; }
        const [x, y] = P(embers[i].at);
        dot(x, y, 2, col, 0.6 * (1 - age));
      }
      // arcs
      for (let i = arcs.length - 1; i >= 0; i--) {
        const arc = arcs[i];
        const fade = arc.out ? 1 - (now - arc.out) / 700 : 1;
        if (fade <= 0) { arcs.splice(i, 1); continue; }
        const raw = Math.max(0, Math.min(1, (now - arc.t0) / arc.dur)), t = 1 - Math.pow(1 - raw, 3);
        const q = curve(arc.a, arc.b), n = 48;
        ctx.lineWidth = 1.6; ctx.lineCap = "round";
        const g = ctx.createLinearGradient(q.x1, q.y1, q.x2, q.y2);
        g.addColorStop(0, rgba(col, 0.15 * fade)); g.addColorStop(1, rgba(col, 0.85 * fade));
        ctx.strokeStyle = g;
        ctx.beginPath(); ctx.moveTo(q.x1, q.y1);
        for (let k = 1; k <= n * t; k++) { const [x, y] = at(q, k / n); ctx.lineTo(x, y); }
        const [hx, hy] = at(q, t); ctx.lineTo(hx, hy); ctx.stroke();
        if (raw < 1) { glow(hx, hy, 14, col, 0.8 * fade); dot(hx, hy, 2.4, [255, 255, 255], fade); }
        else if (!arc.landed) { arc.landed = true; rings.push({ at: arc.b, t: now, s: arc.a === athlete ? 1.6 : 1.1, c: [...col] }); }
      }
      // the athlete: steady white light with a colour halo; pulses while "preparing"
      {
        const [x, y] = P(athlete), pulse = working ? 0.5 + 0.5 * Math.sin(now / 160) : 0;
        glow(x, y, 26 + pulse * 14, col, 0.45 + pulse * 0.3);
        dot(x, y, 3.2, [255, 255, 255], 0.95);
        if (working && now - lastPulse > 700) { lastPulse = now; rings.push({ at: athlete, t: now, s: 0.6, c: [...col] }); }
      }
      // the fan: lit in the service colour, breathing gently, flickering up while the name is typed
      {
        const [x, y] = P(fan), born = Math.max(0, Math.min(1, (now - fanT) / 500)), breathe = 0.5 + 0.5 * Math.sin(now / 600);
        glow(x, y, (20 + breathe * 6 + energy * 10) * born, col, (0.5 + energy * 0.3) * born);
        dot(x, y, 3 * born, col, 1);
        dot(x, y, 1.4 * born, [255, 255, 255], 0.9);
        energy *= 0.94;
      }
      // ripples
      for (let i = rings.length - 1; i >= 0; i--) {
        const r = rings[i], age = (now - r.t) / 1300;
        if (age >= 1 || reduce) { rings.splice(i, 1); continue; }
        const [x, y] = P(r.at), e = 1 - Math.pow(1 - age, 2);
        ctx.strokeStyle = rgba(r.c, (1 - age) * 0.7); ctx.lineWidth = 1.5;
        ctx.beginPath(); ctx.arc(x, y, 4 + e * 34 * r.s, 0, Math.PI * 2); ctx.stroke();
      }
    };

    let raf = 0, onScreen = false;
    const frame = (now: number) => { draw(now); raf = requestAnimationFrame(frame); };
    const run = () => {
      const go = onScreen && !document.hidden && !reduce;
      if (go && !raf) raf = requestAnimationFrame(frame);
      if (!go && raf) { cancelAnimationFrame(raf); raf = 0; }
    };

    const ro = new ResizeObserver(resize); ro.observe(canvas);
    const io = new IntersectionObserver(([e]) => { onScreen = e.isIntersecting; run(); }); io.observe(canvas);
    document.addEventListener("visibilitychange", run);
    window.addEventListener(DEMO_EVENT, onSignal);
    resize();
    return () => {
      cancelAnimationFrame(raf); ro.disconnect(); io.disconnect();
      document.removeEventListener("visibilitychange", run); window.removeEventListener(DEMO_EVENT, onSignal);
    };
  }, []);

  return <canvas ref={cv} className="hero-field" aria-hidden="true" />;
}
