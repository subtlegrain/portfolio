type Props = { size?: number; className?: string; color?: string; style?: React.CSSProperties }

/** The site's mark: a solid pointer dot (the redesign replaced the old sparkle). */
export function Sparkle({ size = 24, className, color = 'currentColor', style }: Props) {
  return (
    <svg aria-hidden="true" width={size} height={size} viewBox="0 0 24 24" className={className} style={style}>
      <circle cx="12" cy="12" r="6" fill={color} />
    </svg>
  )
}
