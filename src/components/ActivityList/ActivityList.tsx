import { useEffect, useState } from 'react'
import { Bike, Footprints } from 'lucide-react'
import { supabase } from '../../lib/supabaseClient'
import SportToggle from '../SportToggle/SportToggle'
import type { Sport, SportFilter } from '../../lib/gamification/xp'

type Activity = {
  id: string
  name: string
  distance_m: number
  moving_time_s: number
  avg_pace_s_per_km: number | null
  start_date: string
  sport: Sport
}

function formatPace(secPerKm: number | null) {
  if (!secPerKm) return '—'
  const min = Math.floor(secPerKm / 60)
  const sec = Math.round(secPerKm % 60)
  return `${min}:${sec.toString().padStart(2, '0')} /km`
}

function ActivityList({ refreshKey }: { refreshKey: number }) {
  const [activities, setActivities] = useState<Activity[]>([])
  const [loading, setLoading] = useState(true)
  const [filter, setFilter] = useState<SportFilter>('all')

  useEffect(() => {
    let cancelled = false

    async function load() {
      setLoading(true)
      const { data } = await supabase
        .from('activities')
        .select('id, name, distance_m, moving_time_s, avg_pace_s_per_km, start_date, sport')
        .order('start_date', { ascending: false })

      if (!cancelled) {
        setActivities(data ?? [])
        setLoading(false)
      }
    }

    load()
    return () => {
      cancelled = true
    }
  }, [refreshKey])

  if (loading) return <p>Loading activities...</p>
  if (activities.length === 0) return <p>No activities synced yet. Hit "Sync now" to pull in your recent runs.</p>

  const visible = filter === 'all' ? activities : activities.filter((a) => a.sport === filter)

  return (
    <div>
      <SportToggle value={filter} onChange={setFilter} />

      {visible.length === 0 ? (
        <p>No activities in this filter yet.</p>
      ) : (
        <ul className="activity-list">
          {visible.map((a) => (
            <li key={a.id} className="activity-list__item">
              <span className="activity-list__icon">
                {a.sport === 'ride' ? <Bike size={16} /> : <Footprints size={16} />}
              </span>
              <div className="activity-list__body">
                <div className="activity-list__name">{a.name}</div>
                <div className="activity-list__meta">
                  {new Date(a.start_date).toLocaleDateString()} &middot; {(a.distance_m / 1000).toFixed(2)} km
                  &middot; {formatPace(a.avg_pace_s_per_km)}
                </div>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}

export default ActivityList
