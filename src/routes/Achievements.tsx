import { useQuests } from '../hooks/useQuests'
import { useSportView } from '../hooks/useSportView'
import AchievementCard from '../components/AchievementCard/AchievementCard'
import PageHeader from '../components/PageHeader/PageHeader'

const CATEGORY_LABELS: Record<string, string> = {
  weekly_consistency: 'Weekly Consistency',
  distance_club: 'Distance Club',
  finisher: 'Finisher',
  speedster: 'Speedster',
}

function Achievements() {
  const { sportView } = useSportView()
  const { ladders, loading } = useQuests(undefined, sportView)

  const categories = Array.from(new Set(ladders.map((l) => l.category)))

  return (
    <div>
      <PageHeader breadcrumb="Bragging Rights" title="Achievements" />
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
