/**
 * The mark: an "S" drawn as a retrieval path. A query enters at the top node,
 * passes through the passage it ranks in the middle, and ends at the answer,
 * the lime node. It draws itself once on load (CSS) and replays on hover.
 */
export function Logo({ size = 36 }: { size?: number }) {
  return (
    <svg className="logo" width={size} height={size} viewBox="0 0 40 40" aria-hidden="true">
      <rect className="logo-bg" x="0" y="0" width="40" height="40" rx="12" />
      <path className="logo-path" d="M28.5 9.5C21 6.5 11.5 8.5 12 14.5C12.6 21 27.8 18.6 28 25.6C28.2 31.8 18 33 11.5 30.5" pathLength="1" />
      <circle className="logo-n1" cx="28.5" cy="9.5" r="2.6" />
      <circle className="logo-n2" cx="20" cy="18.6" r="2.2" />
      <circle className="logo-n3" cx="11.5" cy="30.5" r="3.6" />
    </svg>
  )
}
