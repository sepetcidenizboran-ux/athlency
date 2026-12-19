"use client";
import Link from "next/link";
import { INTRO_DONE } from "./HeroIntro";
import { DEMO_EVENT, type DemoSignal } from "./HeroField";
import { useCallback, useEffect, useRef, useState } from "react";

/*
  "Try an order" hero: the visitor picks what they want (personal video, digitally signed item, social media post,
  event appearance), a real athlete who offers it, and the details; then watches a demo order play out on a phone:
  received → athlete prepares → delivered, ending in a preview of that kind of deliverable.
  Until the visitor touches anything, the demo plays itself through all four types ("attract mode").
  Nothing is stored or charged; the final button goes to the real checkout / request page for that service.
*/

export const DEMO_TYPES = ["video", "signed", "social", "event"] as const;
export type DemoType = (typeof DEMO_TYPES)[number];
export type DemoService = { id: string; name: string; price: string; buyHref: string; days: number | null };
export type DemoAthlete = { id: string; name: string; sport: string; image: string; offers: Partial<Record<DemoType, DemoService>> };
type TypeCopy = { label: string; s3: string; ph: string; sample: string; line: string; t2: string; t3: string; ready: string };
export type TryLabels = {
  kicker: string; title: string; titleHi: string; sub: string; s1: string; s2: string;
  types: Record<DemoType, TypeCopy>;
  occasions: { id: string; label: string; msg: string }[];
  go: string; again: string; buy: string; demo: string; t1: string; services: string; order: string;
  forTo: string; partner: string; likes: string; caption: string; confirmed: string; addCal: string;
  auto: string; days: string; pay: string; verified: string;
};

type Phase = "pick" | "order" | "done";
const STEP_MS = [0, 1300, 3100]; // order timeline: received, preparing, delivered
const DONE_MS = 3900;
// attract mode pacing
const AUTO_START = 1600, TYPE_MS = 75, AFTER_TYPE = 700, SHOW_RESULT = 4800;

export const ICON: Record<DemoType, React.ReactNode> = {
  video: <><rect x="3" y="5" width="18" height="14" rx="3" /><path d="m10.5 9.5 4 2.5-4 2.5z" /></>,
  signed: <><path d="M3 17c3-6 5-9 6-6s-1 7 2 4 3-6 5-3 2 2 5 0" /><path d="M3 21h18" /></>,
  social: <><rect x="4" y="4" width="16" height="16" rx="5" /><circle cx="12" cy="12" r="3.5" /><circle cx="16.8" cy="7.2" r=".6" fill="currentColor" /></>,
  event: <><rect x="3.5" y="5" width="17" height="15" rx="2.5" /><path d="M3.5 10h17M8 3v4M16 3v4" /></>,
};
const Svg = ({ children, size = 18 }: { children: React.ReactNode; size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{children}</svg>
);
const Check = () => <Svg size={12}><path d="m5 12 5 5 9-10" strokeWidth="3.2" /></Svg>;
const EMPTY: Record<DemoType, string> = { video: "", signed: "", social: "", event: "" };

export function TryOrderHero({ athletes, labels: l, locale }: { athletes: DemoAthlete[]; labels: TryLabels; locale: string }) {
  const types = DEMO_TYPES.filter((t) => athletes.some((a) => a.offers[t]));
  const [type, setType] = useState<DemoType>(types[0] ?? "video");
  const offering = athletes.filter((a) => a.offers[type]).slice(0, 4);
  const [aId, setAId] = useState<string | undefined>(offering[0]?.id);
  const athlete = offering.find((a) => a.id === aId) ?? offering[0];
  const service = athlete?.offers[type];
  const [vals, setVals] = useState<Record<DemoType, string>>(EMPTY);
  const [occ, setOcc] = useState(l.occasions[0].id);
  const [phase, setPhase] = useState<Phase>("pick");
  const [step, setStep] = useState(0);
  const [auto, setAuto] = useState(true);   // attract mode until the visitor takes over
  const [visible, setVisible] = useState(false);
  const autoIdx = useRef(0);
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);
  const autoTimers = useRef<ReturnType<typeof setTimeout>[]>([]);
  const root = useRef<HTMLDivElement>(null);
  const phone = useRef<HTMLDivElement>(null);

  const clear = () => { timers.current.forEach(clearTimeout); timers.current = []; };
  const clearAuto = () => { autoTimers.current.forEach(clearTimeout); autoTimers.current = []; };
  useEffect(() => () => { clear(); clearAuto(); }, []);
  // tell the hero background what the demo is doing, so it can react
  const typed = vals[type].length;
  useEffect(() => {
    window.dispatchEvent(new CustomEvent<DemoSignal>(DEMO_EVENT, { detail: { type, athlete: athlete?.id, name: athlete?.name, occ, typed, phase, step } }));
  }, [type, athlete?.id, athlete?.name, occ, typed, phase, step]);
  // any change while a demo is showing goes back to the editable preview
  const back = () => { clear(); setPhase("pick"); setStep(0); };

  const play = useCallback((reduce: boolean) => {
    clear();
    if (reduce) { setStep(3); setPhase("done"); return; }
    setPhase("order"); setStep(1);
    timers.current.push(setTimeout(() => setStep(2), STEP_MS[1]));
    timers.current.push(setTimeout(() => setStep(3), STEP_MS[2]));
    timers.current.push(setTimeout(() => setPhase("done"), DONE_MS));
  }, []);

  const run = () => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    play(reduce);
    // on phones the device sits below the form: bring it into view
    const r = phone.current?.getBoundingClientRect();
    if (r && (r.top < 0 || r.bottom > innerHeight)) phone.current?.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "center" });
  };

  // the first click, focus or key press inside the hero ends attract mode and hands over a clean form
  // (not pointerdown: a finger that just scrolls the page past the hero must not stop the demo)
  const takeOver = () => {
    if (!auto) return;
    clearAuto(); back(); setAuto(false); setVals(EMPTY);
  };

  // attract mode runs only while the phone is on screen and the tab is visible; it restarts the current type on return
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) { setAuto(false); return; }
    const el = phone.current; if (!el) return;
    let onScreen = false;
    // …and not while the logo intro is still playing over the hero
    const update = () => setVisible(onScreen && !document.hidden && !el.closest("[data-intro=\"play\"]"));
    const io = new IntersectionObserver(([e]) => { onScreen = e.isIntersecting; update(); }, { threshold: 0.5 });
    io.observe(el); document.addEventListener("visibilitychange", update); window.addEventListener(INTRO_DONE, update);
    return () => { io.disconnect(); document.removeEventListener("visibilitychange", update); window.removeEventListener(INTRO_DONE, update); };
  }, []);

  useEffect(() => {
    if (!auto || !visible || !types.length) return;
    const at = (ms: number, fn: () => void) => autoTimers.current.push(setTimeout(fn, ms));
    const cycle = (first: boolean) => {
      const k = autoIdx.current % types.length;
      const t = types[k];
      const pool = athletes.filter((a) => a.offers[t]);
      const a = pool[Math.floor(autoIdx.current / types.length + k) % pool.length];
      const text = l.types[t].sample;
      let ms = first ? AUTO_START : 0;
      at(ms, () => { clear(); setPhase("pick"); setStep(0); setType(t); setAId(a.id); setVals({ ...EMPTY }); });
      ms += 500;
      for (let i = 1; i <= text.length; i++) { const v = text.slice(0, i); at(ms + i * TYPE_MS, () => setVals({ ...EMPTY, [t]: v })); }
      ms += text.length * TYPE_MS + AFTER_TYPE;
      at(ms, () => play(false));
      ms += DONE_MS + SHOW_RESULT;
      at(ms, () => { autoIdx.current += 1; cycle(false); });
    };
    cycle(true);
    return clearAuto;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [auto, visible]);

  if (!athlete || !service) return null;
  const tc = l.types[type];
  const val = vals[type].trim() || tc.ph;
  const occasion = l.occasions.find((o) => o.id === occ) ?? l.occasions[0];
  const fill = (s: string) => s.replace("{name}", athlete.name).replace("{to}", val).replace("{occ}", occasion.label);

  return (
    <div ref={root} onClickCapture={takeOver} onFocusCapture={takeOver} onKeyDownCapture={takeOver}
      className="relative max-w-7xl mx-auto px-4 pt-10 pb-24 md:pt-14 md:pb-28 grid gap-10 lg:gap-16 lg:grid-cols-[minmax(0,1fr)_auto] lg:items-center">
      <div className="hero-copy max-w-xl">
        <p className="text-xs md:text-sm font-semibold uppercase tracking-[0.18em] text-white/70 rtl:tracking-normal">{l.kicker}</p>
        <h1 id="hero-h" className="mt-3 text-[clamp(2rem,4.2vw,3.35rem)] font-extrabold leading-[1.06] tracking-tight text-balance">
          {l.title} <span className="text-[#b9a6ff]">{l.titleHi}</span>
        </h1>
        <p className="mt-3 text-base md:text-lg text-white/75 max-w-[44ch]">{l.sub}</p>

        <div className="to-panel-box mt-6" data-auto={auto}>
          <ol className="to-steps">
            <li>
              <p className="to-step__label"><span className="to-num">1</span>{l.s1}</p>
              <div className="grid grid-cols-2 sm:flex sm:flex-wrap gap-1.5">
                {types.map((t) => (
                  <button key={t} type="button" aria-pressed={t === type} className="to-type"
                    onClick={() => { back(); setType(t); if (!athletes.find((a) => a.id === aId)?.offers[t]) setAId(athletes.find((a) => a.offers[t])?.id); }}>
                    <Svg size={17}>{ICON[t]}</Svg>{l.types[t].label}
                  </button>
                ))}
              </div>
            </li>
            <li>
              <p className="to-step__label"><span className="to-num">2</span>{l.s2}</p>
              <div className="flex flex-wrap gap-1.5">
                {offering.map((a) => (
                  <button key={a.id} type="button" aria-pressed={a.id === athlete.id} onClick={() => { back(); setAId(a.id); }} className="to-chip to-chip--ath">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={a.image} alt="" width={26} height={26} className="w-[26px] h-[26px] rounded-full object-cover object-top" />
                    <span className="text-start leading-tight"><span className="block">{a.name}</span><span className="block text-[0.68rem] font-medium opacity-70">{a.offers[type]!.price}</span></span>
                  </button>
                ))}
              </div>
            </li>
            <li>
              <p className="to-step__label"><span className="to-num">3</span>{tc.s3}</p>
              <div className="flex flex-wrap gap-1.5 items-center">
                <label className="to-input">
                  <span className="sr-only">{tc.s3}</span>
                  <input value={vals[type]} onChange={(e) => { back(); const v = e.target.value.slice(0, 20); setVals((x) => ({ ...x, [type]: v })); }}
                    placeholder={tc.ph} maxLength={20} autoComplete="off" />
                </label>
                {type === "video" && l.occasions.map((o) => (
                  <button key={o.id} type="button" aria-pressed={o.id === occ} onClick={() => { back(); setOcc(o.id); }} className="to-chip to-chip--sm">{o.label}</button>
                ))}
              </div>
            </li>
          </ol>

          <div className="mt-4 flex flex-wrap gap-2.5">
            {phase === "done" && !auto ? (
              <>
                <Link href={service.buyHref} className="hero-btn hero-btn--primary">{l.buy.replace("{price}", service.price)}<span className="rtl:-scale-x-100 inline-block" aria-hidden="true">→</span></Link>
                <button type="button" onClick={back} className="hero-btn hero-btn--ghost">{l.again}</button>
              </>
            ) : (
              <button type="button" onClick={run} disabled={phase === "order" && !auto} className="hero-btn hero-btn--primary disabled:opacity-60">
                {l.go}<span className="rtl:-scale-x-100 inline-block" aria-hidden="true">→</span>
              </button>
            )}
          </div>
        </div>
      </div>

      {/* ── the phone, with trust badges floating beside it ── */}
      <div className="to-phone-wrap">
        <div className="to-stage">
          <ul className="to-badges" aria-label={l.services}>
            {service.days ? <li className="to-badge" style={{ "--i": 0 } as React.CSSProperties}><Svg size={15}><circle cx="12" cy="12" r="8.5" /><path d="M12 7.5V12l3 2" /></Svg>{l.days.replace("{n}", String(service.days))}</li> : null}
            <li className="to-badge" style={{ "--i": 1 } as React.CSSProperties}><Svg size={15}><rect x="4.5" y="10.5" width="15" height="10" rx="2" /><path d="M8 10.5V8a4 4 0 0 1 8 0v2.5" /></Svg>{l.pay}</li>
            <li className="to-badge" style={{ "--i": 2 } as React.CSSProperties}><Svg size={15}><path d="M12 3 4.5 6v5.5c0 4.4 3.1 8 7.5 9.5 4.4-1.5 7.5-5.1 7.5-9.5V6z" /><path d="m9 12 2 2 4-4" /></Svg>{l.verified}</li>
          </ul>
          <div ref={phone} className="to-phone" data-phase={phase}>
            <div className="to-screen">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img key={athlete.id} src={athlete.image} alt="" className="to-bg" />
              <div className="to-status"><span>9:41</span><span className="to-demo">{l.demo}</span></div>

              {phase === "pick" && (
                <div key={`${athlete.id}-${type}`} className="to-panel to-panel--pick">
                  <p className="text-[0.7rem] font-semibold uppercase tracking-[0.14em] text-[#b9a6ff] rtl:tracking-normal">{athlete.sport}</p>
                  <p className="text-2xl font-extrabold leading-tight">{athlete.name}</p>
                  <div className="to-card mt-3">
                    <p className="flex items-center gap-1.5 text-[0.7rem] uppercase tracking-[0.12em] text-white/55 rtl:tracking-normal"><Svg size={13}>{ICON[type]}</Svg>{l.services}</p>
                    <p className="font-semibold leading-snug mt-0.5">{service.name}</p>
                    <p className="text-sm text-white/70 mt-1 truncate">{fill(tc.line)}</p>
                    <p className="font-bold mt-2">{service.price}</p>
                  </div>
                </div>
              )}

              {phase === "order" && (
                <div className="to-panel to-panel--order" aria-live={auto ? "off" : "polite"}>
                  <p className="text-[0.7rem] uppercase tracking-[0.12em] text-white/55 rtl:tracking-normal">{l.order}</p>
                  <p className="font-mono text-sm mt-0.5">ATH-DEMO42</p>
                  <ol className="to-timeline mt-4">
                    {[l.t1, fill(tc.t2), tc.t3].map((t, i) => (
                      <li key={i} data-on={step > i} data-now={step === 2 && i === 1}>
                        <span className="to-dot">{step > i && (i !== 1 || step > 2) ? <Check /> : null}</span>{t}
                      </li>
                    ))}
                  </ol>
                </div>
              )}

              {phase === "done" && (
                <>
                  {type === "video" && <VideoPreview key={occ + val} message={occasion.msg.replace("{to}", val)} />}
                  {type === "signed" && <PhotoPreview key={val} dedication={l.forTo.replace("{to}", val)} name={athlete.name} />}
                  {type === "social" && <SocialPreview athlete={athlete} brand={val} l={l} locale={locale} />}
                  {type === "event" && <EventPreview athlete={athlete} event={val} l={l} locale={locale} />}
                  <div className="to-toast" role={auto ? undefined : "status"}><span className="to-toast__icon" aria-hidden="true">A</span><span><b>Athlency</b><br />{fill(tc.ready)}</span></div>
                </>
              )}
            </div>
          </div>
        </div>
        <p className="to-autonote" data-on={auto} aria-hidden={!auto}><span className="live-dot" aria-hidden="true" />{l.auto}</p>
      </div>
    </div>
  );
}

/* subtitles: the message one sentence (or clause) at a time, with a progress bar; loops */
function VideoPreview({ message }: { message: string }) {
  const chunks = message.split(/(?<=[.!?،,])\s+/).filter(Boolean);
  const [i, setI] = useState(0);
  useEffect(() => { const t = setInterval(() => setI((x) => (x + 1) % chunks.length), 2000); return () => clearInterval(t); }, [chunks.length]);
  return (
    <div className="to-video">
      <span className="to-play" aria-hidden="true"><svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor"><path d="M8 5.5v13l11-6.5z" /></svg></span>
      <p key={i} className="to-sub">{chunks[i]}</p>
      <span className="to-progress" style={{ "--d": `${chunks.length * 2}s` } as React.CSSProperties}><span /></span>
    </div>
  );
}

/* signed photo: a dedication line + a signature drawn over the athlete's photo */
function PhotoPreview({ dedication, name }: { dedication: string; name: string }) {
  return (
    <div className="to-photo">
      <p className="to-dedic">{dedication}</p>
      <svg viewBox="0 0 220 90" className="to-sign" aria-label={name} role="img">
        <path pathLength={1} d="M14 62 C24 30 46 18 42 48 C40 68 28 78 52 60 C64 50 70 38 74 56 C78 70 90 66 98 50 C104 38 110 56 120 56 C134 56 140 34 152 44 C164 54 176 50 190 38 M40 76 C90 70 150 68 200 58" />
      </svg>
    </div>
  );
}

/* social post: the athlete's feed post naming the brand as a paid partner; likes count up */
function SocialPreview({ athlete, brand, l, locale }: { athlete: DemoAthlete; brand: string; l: TryLabels; locale: string }) {
  const [likes, setLikes] = useState(0);
  useEffect(() => {
    const target = 12480, t0 = performance.now(); let raf = 0;
    const tick = (t: number) => { const k = Math.min(1, (t - t0) / 1800); setLikes(Math.round(target * (1 - Math.pow(1 - k, 3)))); if (k < 1) raf = requestAnimationFrame(tick); };
    raf = requestAnimationFrame(tick); return () => cancelAnimationFrame(raf);
  }, []);
  const tag = brand.replace(/\s+/g, "");
  return (
    <div className="to-social">
      <div className="flex items-center gap-2 px-3 pt-9 pb-2">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={athlete.image} alt="" className="w-8 h-8 rounded-full object-cover object-top ring-2 ring-[#b9a6ff]" />
        <div className="min-w-0 leading-tight">
          <p className="text-[0.8rem] font-bold truncate">{athlete.name}</p>
          <p className="text-[0.65rem] text-white/60 truncate">{l.partner.replace("{brand}", brand)}</p>
        </div>
      </div>
      <div className="to-social__img">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={athlete.image} alt="" />
        <span className="to-social__tag">{brand}</span>
      </div>
      <div className="flex gap-3 px-3 pt-2.5">
        <svg className="to-heart" width="20" height="20" viewBox="0 0 24 24" fill="#ff3b5c" aria-hidden="true"><path d="M12 20.5s-7.5-4.4-7.5-10A4.5 4.5 0 0 1 12 7.6a4.5 4.5 0 0 1 7.5 2.9c0 5.6-7.5 10-7.5 10Z" /></svg>
        <Svg size={20}><path d="M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.6A8 8 0 1 1 21 12Z" /></Svg>
        <Svg size={20}><path d="m21 3-9.5 9.5M21 3l-6.5 18-3-8.5L3 9.5z" /></Svg>
      </div>
      <p className="px-3 pt-1.5 text-[0.75rem] font-bold">{likes.toLocaleString(locale)} {l.likes}</p>
      <p className="px-3 pt-0.5 text-[0.72rem] leading-snug text-white/85 line-clamp-2"><b>{athlete.name}</b> {l.caption.replace("{brand}", brand)} <span className="text-[#b9a6ff]">#{tag}</span></p>
    </div>
  );
}

/* event: a confirmation card with the date three weeks out and an add-to-calendar button */
function EventPreview({ athlete, event, l, locale }: { athlete: DemoAthlete; event: string; l: TryLabels; locale: string }) {
  const d = new Date(Date.now() + 21 * 864e5);
  const month = d.toLocaleDateString(locale, { month: "short" });
  const when = d.toLocaleDateString(locale, { weekday: "long", day: "numeric", month: "long" });
  return (
    <div className="to-event">
      <div className="to-event__card">
        <div className="flex items-center gap-3">
          <div className="to-event__date"><span>{month}</span><b>{d.getDate()}</b></div>
          <div className="min-w-0">
            <p className="flex items-center gap-1 text-[0.7rem] font-bold uppercase tracking-[0.1em] text-emerald-300 rtl:tracking-normal"><Check />{l.confirmed}</p>
            <p className="font-bold leading-snug mt-0.5 line-clamp-2">{event}</p>
          </div>
        </div>
        <div className="flex items-center gap-2 mt-3 pt-3 border-t border-white/10">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={athlete.image} alt="" className="w-7 h-7 rounded-full object-cover object-top" />
          <p className="text-[0.78rem] text-white/80 leading-tight min-w-0"><b className="text-white">{athlete.name}</b><br />{when}</p>
        </div>
        <span className="to-event__btn"><Svg size={15}>{ICON.event}</Svg>{l.addCal}</span>
      </div>
    </div>
  );
}
