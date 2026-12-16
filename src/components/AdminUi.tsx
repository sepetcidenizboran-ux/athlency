export function Tri({ name, label, defaults, textarea }: { name: string; label: string; defaults?: string | null; textarea?: boolean }) {
  let d: Record<string, string> = {};
  try { d = defaults ? JSON.parse(defaults) : {}; } catch {}
  return (
    <fieldset className="grid gap-1"><legend className="label">{label}</legend>
      <div className="grid md:grid-cols-3 gap-2">
        {(["tr", "en", "ar"] as const).map((l) => textarea
          ? <textarea key={l} name={`${name}_${l}`} defaultValue={d[l] ?? ""} placeholder={l.toUpperCase()} rows={3} dir={l === "ar" ? "rtl" : "ltr"} className="input" />
          : <input key={l} name={`${name}_${l}`} defaultValue={d[l] ?? ""} placeholder={l.toUpperCase()} dir={l === "ar" ? "rtl" : "ltr"} className="input" />)}
      </div></fieldset>
  );
}
export function F({ label, name, defaultValue, type = "text", textarea, required, step }: { label: string; name: string; defaultValue?: string | number | null; type?: string; textarea?: boolean; required?: boolean; step?: string }) {
  return <div><label className="label">{label}</label>{textarea ? <textarea name={name} defaultValue={defaultValue ?? ""} rows={3} className="input" /> : <input name={name} type={type} step={step} required={required} defaultValue={defaultValue ?? ""} className="input" />}</div>;
}
export function Sel({ label, name, value, options }: { label: string; name: string; value?: string; options: [string, string][] }) {
  return <div><label className="label">{label}</label><select name={name} defaultValue={value} className="input">{options.map(([v, l]) => <option key={v} value={v}>{l}</option>)}</select></div>;
}
export function Chk({ label, name, checked }: { label: string; name: string; checked?: boolean }) {
  return <label className="flex items-center gap-2 text-sm"><input type="checkbox" name={name} defaultChecked={checked} />{label}</label>;
}
export const H = ({ children }: { children: React.ReactNode }) => <h1 className="display text-2xl mb-4">{children}</h1>;
