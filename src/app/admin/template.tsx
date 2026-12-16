/* A template re-mounts on every navigation, so the CSS entrance below plays on each page change. */
export default function Template({ children }: { children: React.ReactNode }) {
  return <div className="page-enter">{children}</div>;
}
