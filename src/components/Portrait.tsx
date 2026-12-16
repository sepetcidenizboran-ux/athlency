export function Portrait({ name, image, className = "", big = false, plain = false }: { name: string; image: string; className?: string; big?: boolean; plain?: boolean }) {
  const initials = name.split(/\s+/).map((w) => w[0]).slice(0, 2).join("").toUpperCase();
  if (/^(https?:|\/)/.test(image)) {
    // eslint-disable-next-line @next/next/no-img-element
    return <img src={image} alt={name} className={`object-cover ${className}`} />;
  }
  const [a, b] = image.split("|");
  return (
    <div role="img" aria-label={name} className={`relative overflow-hidden flex items-center justify-center ${className}`}
      style={{ background: `radial-gradient(circle at 25% 20%, ${a}, ${b ?? "#000"} 75%)` }}>
      <div className="absolute inset-0 opacity-20" style={{ backgroundImage: "repeating-linear-gradient(135deg, #fff 0 2px, transparent 2px 22px)" }} />
      {!plain && <span className={`relative display text-white/95 select-none ${big ? "text-8xl" : "text-5xl"}`} style={{ textShadow: "0 4px 24px rgba(0,0,0,.35)" }}>{initials}</span>}
    </div>
  );
}
