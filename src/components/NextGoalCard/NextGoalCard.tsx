import { useState } from 'react'
import { Bike, ChevronDown, ChevronUp, Footprints } from 'lucide-react'
import { useNextGoal } from '../../hooks/useNextGoal'
import type { Sport } from '../../lib/gamification/xp'

function SportTag({ sport }: { sport: Sport }) {
  return (
    <span className={`next-goal-card__sport-tag next-goal-card__sport-tag--${sport}`}>
      {sport === 'ride' ? <Bike size={12} /> : <Footprints size={12} />}
      {sport === 'ride' ? 'Bike' : 'Run'}
    </span>
  )
}

function NextGoalCard() {
  const { topGoal, upcomingGoals, loading } = useNextGoal()
  const [expanded, setExpanded] = useState(false)

  if (loading || !topGoal) return null

  const pct = Math.min(100, Math.round(topGoal.progress * 100))

  return (
    <div className="next-goal-card">
      <div className="next-goal-card__header">
        <h3 className="next-goal-card__eyebrow">Next goal</h3>
        {upcomingGoals.length > 0 && (
          <button type="button" className="next-goal-card__toggle" onClick={() => setExpanded((v) => !v)}>
            {expanded ? 'Show less' : 'View more'}
            {expanded ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
          </button>
        )}
      </div>

      <div className="next-goal-card__highlight">
        <div className="next-goal-card__title-row">
          <div className="next-goal-card__title">{topGoal.title}</div>
          <SportTag sport={topGoal.sport} />
        </div>
        <p className="next-goal-card__description">{topGoal.description}</p>
        <div className="next-goal-card__track">
          <div className="next-goal-card__fill" style={{ width: `${pct}%` }} />
        </div>
        <div className="next-goal-card__meta">
          <span>{pct}% there</span>
          {topGoal.xpReward !== undefined && <span>+{topGoal.xpReward} XP</span>}
        </div>
      </div>

      {expanded && (
        <ul className="next-goal-card__list">
          {upcomingGoals.map((goal) => {
            const goalPct = Math.min(100, Math.round(goal.progress * 100))
            return (
              <li key={goal.id} className="next-goal-card__list-item">
                <SportTag sport={goal.sport} />
                <span className="next-goal-card__list-title">{goal.title}</span>
                <div className="next-goal-card__track next-goal-card__track--compact">
                  <div className="next-goal-card__fill" style={{ width: `${goalPct}%` }} />
                </div>
                <span className="next-goal-card__list-pct">{goalPct}%</span>
              </li>
            )
          })}
        </ul>
      )}
    </div>
  )
}

export default NextGoalCard
