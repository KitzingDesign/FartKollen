type Props = {
  level: number
  progress: number // 0-1 fraction toward next level
  size?: number
}

// Conic-gradient progress ring with the level centered in it — doubles as
// an avatar frame per the design system spec.
function LevelRing({ level, progress, size = 64 }: Props) {
  const pct = Math.round(Math.min(1, Math.max(0, progress)) * 100)

  return (
    <div
      className="level-ring"
      style={{
        width: size,
        height: size,
        background: `conic-gradient(var(--primary-fill) ${pct}%, var(--surface-2) ${pct}%)`,
      }}
    >
      <div className="level-ring__inner">
        <span className="level-ring__number">{level}</span>
      </div>
    </div>
  )
}

export default LevelRing
