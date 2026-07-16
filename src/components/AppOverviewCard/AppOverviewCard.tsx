import { Calendar, Flag, Route, Zap, type LucideIcon } from 'lucide-react'
import { useQuests } from '../../hooks/useQuests'

const CATEGORY_ORDER = ['weekly_consistency', 'distance_club', 'finisher', 'speedster']

const CATEGORY_META: Record<string, { label: string; icon: LucideIcon }> = {
  weekly_consistency: { label: 'Weekly Consistency', icon: Calendar },
  distance_club: { label: 'Distance Club', icon: Route },
  finisher: { label: 'Finisher', icon: Flag },
  speedster: { label: 'Speedster', icon: Zap },
}

function AppOverviewCard() {
  const { ladders, loading } = useQuests()

  if (loading) return null

  const byCategory = new Map<string, { cleared: number; total: number }>()
  for (const ladder of ladders) {
    const entry = byCategory.get(ladder.category) ?? { cleared: 0, total: 0 }
    entry.cleared += ladder.completedTiers.length
    entry.total += ladder.completedTiers.length + (ladder.nextTier ? 1 : 0) + ladder.lockedTiers.length
    byCategory.set(ladder.category, entry)
  }

  return (
    <div className="app-overview-card">
      <h3 className="app-overview-card__title">Your Progress</h3>
      <ul className="app-overview-card__list">
        {CATEGORY_ORDER.filter((category) => byCategory.has(category)).map((category) => {
          const { cleared, total } = byCategory.get(category)!
          const { label, icon: Icon } = CATEGORY_META[category]
          const pct = total > 0 ? Math.min(100, Math.round((cleared / total) * 100)) : 0

          return (
            <li key={category} className="app-overview-card__row">
              <span className="app-overview-card__icon">
                <Icon size={16} />
              </span>
              <div className="app-overview-card__row-main">
                <div className="app-overview-card__row-header">
                  <span className="app-overview-card__row-label">{label}</span>
                  <span className="app-overview-card__row-count">
                    {cleared}/{total}
                  </span>
                </div>
                <div className="app-overview-card__track">
                  <div className="app-overview-card__fill" style={{ width: `${pct}%` }} />
                </div>
              </div>
            </li>
          )
        })}
      </ul>
    </div>
  )
}

export default AppOverviewCard
