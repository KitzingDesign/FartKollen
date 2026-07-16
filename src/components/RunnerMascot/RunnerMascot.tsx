type Props = {
  size?: number
  className?: string
}

// Flat-vector running figure in a solid accent circle — the app's mascot,
// reused as both the brand mark and the empty-state graphic.
function RunnerMascot({ size = 64, className }: Props) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 100 100"
      className={className}
      role="img"
      aria-label="Fartkontroll running mascot"
    >
      <circle cx="50" cy="50" r="50" fill="var(--color-terracotta)" />
      <g fill="none" stroke="#fdf8f0" strokeWidth="8" strokeLinecap="round" strokeLinejoin="round">
        <path d="M46,58 L34,54 L26,66" />
        <path d="M46,58 L54,72 L66,78" />
        <path d="M56,40 L66,42 L74,34" />
        <path d="M56,40 L46,46 L38,40" />
        <path d="M58,36 L46,58" />
      </g>
      <circle cx="62" cy="30" r="8" fill="#fdf8f0" />
    </svg>
  )
}

export default RunnerMascot
