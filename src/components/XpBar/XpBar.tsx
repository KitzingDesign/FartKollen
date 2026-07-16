import { cumulativeXpForLevel } from '../../lib/gamification/xp'
import { useCountUp } from '../../hooks/useCountUp'

type Props = {
  totalXp: number
  level: number
}

function XpBar({ totalXp, level }: Props) {
  const floorXp = cumulativeXpForLevel(level - 1)
  const ceilingXp = cumulativeXpForLevel(level)
  const progress = Math.min(1, Math.max(0, (totalXp - floorXp) / (ceilingXp - floorXp)))
  const animatedXp = useCountUp(totalXp)

  return (
    <div className="xp-bar">
      <div className="xp-bar__label">
        <span className="xp-bar__label-text">Level {level}</span>
        <span className="xp-bar__value">{animatedXp} XP</span>
      </div>
      <div className="xp-bar__track">
        <div className="xp-bar__fill" style={{ width: `${Math.round(progress * 100)}%` }} />
      </div>
      <div className="xp-bar__sublabel">
        {Math.max(0, ceilingXp - totalXp)} XP to level {level + 1}
      </div>
    </div>
  )
}

export default XpBar
