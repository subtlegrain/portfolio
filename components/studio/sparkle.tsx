type Props = { size?: number; className?: string; color?: string; style?: React.CSSProperties }

/** The four-point sparkle used as the brand mark, bullets and decoration. */
export function Sparkle({ size = 24, className, color = 'currentColor', style }: Props) {
  return (
    <svg aria-hidden="true" width={size} height={size} viewBox="0 0 24 24" className={className} style={style}>
      <path d="M12 0C13 8 16 11 24 12 16 13 13 16 12 24 11 16 8 13 0 12 8 11 11 8 12 0Z" fill={color} />
    </svg>
  )
}

export function ArrowCircle({ dark = false }: { dark?: boolean }) {
  return (
    <span className={dark ? 'arrow-dot arrow-dot--dark' : 'arrow-dot'} aria-hidden="true">
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.3" strokeLinecap="round">
        <path d="M7 17L17 7M9 7h8v8" />
      </svg>
    </span>
  )
}
