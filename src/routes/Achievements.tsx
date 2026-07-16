import { useState } from 'react'
import { useQuests } from '../hooks/useQuests'
import AchievementCard from '../components/AchievementCard/AchievementCard'
import PageHeader from '../components/PageHeader/PageHeader'
import SportToggle from '../components/SportToggle/SportToggle'
import type { SportFilter } from '../lib/gamification/xp'

const CATEGORY_LABELS: Record<string, string> = {
  weekly_consistency: 'Weekly Consistency',
  distance_club: 'Distance Club',
  finisher: 'Finisher',
  speedster: 'Speedster',
}

function Achievements() {
  const [filter, setFilter] = useState<SportFilter>('all')
  const { ladders, loading } = useQuests(undefined, filter)

  const categories = Array.from(new Set(ladders.map((l) => l.category)))

  return (
    <div>
      <PageHeader breadcrumb="Bragging Rights" title="Achievements" />
      <SportToggle value={filter} onChange={setFilter} />
      {loading && <p>Loading achievements...</p>}
      {!loading && categories.map((category) => (
        <section key={category} className="achievement-category">
          <h2 className="achievement-category__title">{CATEGORY_LABELS[category] ?? category}</h2>
          <div className="achievement-category__list">
            {ladders
              .filter((l) => l.category === category)
              .map((ladder) => (
                <AchievementCard key={`${ladder.category}-${ladder.subCategory}`} ladder={ladder} />
              ))}
          </div>
        </section>
      ))}
    </div>
  )
}

export default Achievements
