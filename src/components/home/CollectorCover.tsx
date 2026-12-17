/*
  "Collector card" cover drawn in code: the athlete's name set big in the display face over the markings of their own
  sport. Replaces generated artwork, so every card is specific to one athlete. When the athlete has a real photo it is
  shown in the brand duotone instead, so any photo sits in the same world.
*/
type Kind = "ATHLETE" | "CLUB" | string;

/* top-down court markings, drawn on a 400×300 field and bled off the card edge */
const COURTS: Record<string, React.ReactNode> = {
  football: <><rect x="10" y="10" width="380" height="280" /><path d="M200 10v280" /><circle cx="200" cy="150" r="48" /><rect x="10" y="80" width="60" height="140" /><rect x="10" y="115" width="22" height="70" /><rect x="330" y="80" width="60" height="140" /><rect x="368" y="115" width="22" height="70" /><path d="M70 120a32 32 0 0 1 0 60M330 120a32 32 0 0 0 0 60" /></>,
  volleyball: <><rect x="20" y="40" width="360" height="220" /><path d="M200 30v240" strokeWidth="4" /><path d="M140 40v220M260 40v220" /><path d="M200 22v8M200 270v8" /></>,
  basketball: <><rect x="10" y="20" width="380" height="260" /><path d="M200 20v260" /><circle cx="200" cy="150" r="36" /><rect x="10" y="110" width="90" height="80" /><circle cx="100" cy="150" r="36" /><path d="M10 40h40a130 130 0 0 1 0 220H10" /><rect x="300" y="110" width="90" height="80" /><circle cx="300" cy="150" r="36" /><path d="M390 40h-40a130 130 0 0 0 0 220h40" /></>,
  tennis: <><rect x="20" y="30" width="360" height="240" /><path d="M20 60h360M20 240h360" /><path d="M200 30v240" strokeWidth="4" /><path d="M110 60v180M290 60v180M110 150h180" /></>,
  swimming: <><rect x="10" y="20" width="380" height="260" /><path d="M10 72h380M10 124h380M10 176h380M10 228h380" strokeDasharray="10 8" /><path d="M40 20v260M360 20v260" /></>,
};
const courtFor = (sport: string) => COURTS[sport] ?? COURTS.football;

/** split a name into the small line and the big line (surname for athletes, club name for clubs) */
function splitName(name: string, kind: Kind) {
  const w = name.trim().split(/\s+/);
  if (w.length < 2) return ["", name];
  if (kind === "CLUB") return [w.slice(1).join(" "), w[0]];
  return [w.slice(0, -1).join(" "), w[w.length - 1]];
}

export function CollectorCover({ name, image, sport, sportLabel, kind = "ATHLETE", stamp, signed = false, size = "md", className = "" }: {
  name: string; image: string; sport: string; sportLabel?: string; kind?: Kind; stamp?: string; signed?: boolean;
  size?: "sm" | "md" | "lg"; className?: string;
}) {
  const photo = /^(https?:|\/)/.test(image);
  const [small, big] = splitName(name, kind);
  return (
    <div className={`cc cc--${size} ${photo ? "cc--photo" : ""} ${className}`} role="img" aria-label={name}>
      {photo ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={image} alt="" loading="lazy" decoding="async" className="cc__img" />
      ) : (
        <svg className="cc__court" viewBox="0 0 400 300" preserveAspectRatio="xMidYMid slice" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">{courtFor(sport)}</svg>
      )}
      {(stamp || sportLabel) && size !== "sm" && (
        <span className="cc__top">{stamp && <span className="cc__stamp">{stamp}</span>}{sportLabel && <span className="cc__sport">{sportLabel}</span>}</span>
      )}
      {signed && size !== "sm" && (
        <svg viewBox="0 0 220 90" className="cc__sign" fill="none" aria-hidden="true">
          <path d="M14 62 C24 30 46 18 42 48 C40 68 28 78 52 60 C64 50 70 38 74 56 C78 70 90 66 98 50 C104 38 110 56 120 56 C134 56 140 34 152 44 C164 54 176 50 190 38 M40 76 C90 70 150 68 200 58" />
        </svg>
      )}
      <span className="cc__name" aria-hidden="true">
        {size !== "sm" && small && <span className="cc__first">{small}</span>}
        <span className="cc__last">{size === "sm" ? name.split(/\s+/).map((x) => x[0]).slice(0, 2).join("") : big}</span>
      </span>
    </div>
  );
}
