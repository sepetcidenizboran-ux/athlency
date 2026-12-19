"use client";
import { useEffect, useRef, useState } from "react";

/*
  The logo intro that plays over the hero before the phone demo.
  The hero <section> is server-rendered with data-intro="play" (content hidden, its CSS animations paused);
  when the video ends — or is skipped, fails, or stalls — this sets data-intro="done": the video fades away and the
  demo rises in, with the hero's own light-up animation starting only then.
  Plays once per full page load: coming back to the home page inside the site doesn't replay it.
*/
let playedThisLoad = false;
// the 9s video plays at 1.5× (about 6s)
const SPEED = 1.5;
export const INTRO_DONE = "athlency:intro-done";

export function HeroIntro({ src, skip }: { src: string; skip: string }) {
  const el = useRef<HTMLDivElement>(null);
  const video = useRef<HTMLVideoElement>(null);
  const [gone, setGone] = useState(false);

  const finish = () => {
    const section = el.current?.parentElement;
    if (!section || section.dataset.intro === "done") return;
    playedThisLoad = true;
    section.dataset.intro = "done";
    window.dispatchEvent(new Event(INTRO_DONE));
  };

  useEffect(() => {
    const v = video.current;
    if (!v) return;
    // already seen on this load, or the visitor asked for less motion: show the demo straight away
    if (playedThisLoad || matchMedia("(prefers-reduced-motion: reduce)").matches) { v.pause(); finish(); return; }
    if (v.ended) { finish(); return; }
    v.defaultPlaybackRate = SPEED; v.playbackRate = SPEED;
    // autoplay can be refused (e.g. battery saver) — never leave the hero blank
    v.play().catch(finish);
    // if the video hasn't started within 3s (slow connection), skip it
    const stall = setTimeout(() => { if (v.currentTime === 0) finish(); }, 3000);
    return () => clearTimeout(stall);
  }, []);

  if (gone) return null;
  return (
    <div ref={el} className="hero-intro" onTransitionEnd={(e) => { if (e.target === el.current && e.propertyName === "opacity") setGone(true); }}>
      {/* the first screenful of the hero: the logo and the skip button are always in view, even when the hero is taller */}
      <div className="hero-intro__screen">
        <video ref={video} src={src} muted playsInline autoPlay preload="auto" onEnded={finish} onError={finish} onPlay={(e) => { e.currentTarget.playbackRate = SPEED; }} aria-hidden="true" />
        <button type="button" className="hero-intro__skip" onClick={finish}>{skip}</button>
      </div>
    </div>
  );
}
