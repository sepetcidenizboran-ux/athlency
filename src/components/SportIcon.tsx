/*
  Sport icons: one monoline set drawn on a 24px grid in the same stroke as the rest of the site's icons
  (replaces the emoji in the sport filters). They take the text colour, so a selected chip turns them white.
*/
const P: Record<string, React.ReactNode> = {
  football: <><circle cx="12" cy="12" r="9" /><path d="m12 7.6 4.2 3-1.6 4.9H9.4l-1.6-4.9z" /><path d="M12 7.6V3.2M16.2 10.6l4.3-1.3M14.6 15.5l2.6 3.6M9.4 15.5l-2.6 3.6M7.8 10.6 3.5 9.3" /></>,
  volleyball: <><circle cx="12" cy="12" r="9" /><path d="M12 12c0-3.6 1.6-6.6 4.6-8.2M12 12c3.1 1.8 5 4.6 5.3 8M12 12c-3.1 1.8-6.4 1.9-9.2.2M7.4 4.2c2.6 1.5 4.3 4.3 4.6 7.8M20.9 13.2c-2.9 1-6 .7-8.9-1.2M8.9 20.4c-.6-2.9.4-6 3.1-8.4" /></>,
  basketball: <><circle cx="12" cy="12" r="9" /><path d="M3 12h18M12 3v18M5.6 5.6a9 9 0 0 1 0 12.8M18.4 5.6a9 9 0 0 0 0 12.8" /></>,
  tennis: <><circle cx="12" cy="12" r="9" /><path d="M5.8 5.4a9.5 9.5 0 0 1 0 13.2M18.2 5.4a9.5 9.5 0 0 0 0 13.2" /></>,
  athletics: <><path d="M5 20V8M19 20V8M3.5 8h17M5 12.5h14" /><path d="M3.5 20h3M17.5 20h3" /></>,
  swimming: <><circle cx="16.5" cy="6.5" r="2" /><path d="m4 12.5 5-3.5 3.5 3" /><path d="M2.5 16c1.6 0 1.6-1.3 3.2-1.3s1.6 1.3 3.2 1.3 1.6-1.3 3.2-1.3 1.6 1.3 3.2 1.3 1.6-1.3 3.2-1.3 1.6 1.3 2.9 1.3M2.5 20c1.6 0 1.6-1.3 3.2-1.3s1.6 1.3 3.2 1.3 1.6-1.3 3.2-1.3 1.6 1.3 3.2 1.3 1.6-1.3 3.2-1.3 1.6 1.3 2.9 1.3" /></>,
  boxing: <><path d="M7 15.5V8a5 5 0 0 1 5-5h1.5A4.5 4.5 0 0 1 18 7.5v5a3 3 0 0 1-3 3H7z" /><path d="M7 11.5H5.5A1.5 1.5 0 0 1 4 10V9a2 2 0 0 1 2-2h1M7.5 15.5v5h9v-5M11 8h4" /></>,
  motorsport: <><path d="M5 21V3.5" /><path d="M5 4h14v9H5" /><path d="M5 8.5h14M9.7 4v9M14.3 4v9" /><path d="M5 4h4.7v4.5H5zM14.3 4H19v4.5h-4.7zM9.7 8.5h4.6V13H9.7z" fill="currentColor" stroke="none" /></>,
  handball: <><path d="M3 20V5h18v15" /><path d="M3 10h18M3 15h18M8 5v15M13 5v15M18 5v15" opacity=".55" /><path d="M2 20h20" /></>,
  wrestling: <><circle cx="12" cy="12" r="9" /><circle cx="12" cy="12" r="3.5" /><path d="M9 12h6" /></>,
  taekwondo: <><path d="M3 9.5h18v3H3z" /><path d="M10.5 9.5h3v3h-3z" fill="currentColor" stroke="none" /><path d="m10.8 12.5-2.6 8M13.2 12.5l2.6 8" /></>,
  cycling: <><circle cx="5.5" cy="16" r="3.8" /><circle cx="18.5" cy="16" r="3.8" /><path d="m5.5 16 4-7.5h6.5l2.5 7.5M9.5 8.5 12 16H5.5M16 8.5l-1-3h-2.5" /></>,
  gymnastics: <><path d="M8 3v9M16 3v9" /><circle cx="8" cy="15.5" r="3.5" /><circle cx="16" cy="15.5" r="3.5" /></>,
  golf: <><path d="M9 20V3l8 3.5L9 10" /><path d="M4 20.5c3-1.3 13-1.3 16 0" /></>,
  esports: <><path d="M7 8h10a4.5 4.5 0 0 1 4.5 4.5v1.8a3.2 3.2 0 0 1-5.8 1.9L14.6 15H9.4l-1.1 1.2a3.2 3.2 0 0 1-5.8-1.9v-1.8A4.5 4.5 0 0 1 7 8z" /><path d="M7.5 10.5v3.5M5.75 12.25h3.5" /><circle cx="15.5" cy="11.2" r=".6" fill="currentColor" /><circle cx="17.5" cy="13.2" r=".6" fill="currentColor" /></>,
  weightlifting: <><path d="M2 12h20" /><rect x="5" y="7" width="2.5" height="10" rx=".8" /><rect x="16.5" y="7" width="2.5" height="10" rx=".8" /><path d="M3.5 9.5v5M20.5 9.5v5" /></>,
  "table-tennis": <><circle cx="10" cy="10" r="6.5" /><path d="m14.6 14.6 5.2 5.2" strokeWidth="2.6" /><circle cx="19" cy="5" r="1.6" /></>,
  skiing: <><path d="m3 20 6.5-11 4 6.5 2.5-4 5 8.5z" /><path d="M9.5 9 8 11.5l1.5.8 1.4-.8" /></>,
};
const FALLBACK = <><circle cx="12" cy="12" r="9" /><path d="M12 7v10M7 12h10" /></>;

export function SportIcon({ slug, size = 18, className = "" }: { slug: string; size?: number; className?: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"
      aria-hidden="true" className={`shrink-0 ${className}`}>
      {P[slug] ?? FALLBACK}
    </svg>
  );
}
