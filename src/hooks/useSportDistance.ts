import { useEffect, useState } from 'react'
import { useAuth } from './useAuth'
import { supabase } from '../lib/supabaseClient'
import { effortDistanceM, type SportFilter } from '../lib/gamification/xp'

// Effort-equivalent total distance (in meters) per sport filter, computed
// client-side from every synced activity — mirrors the same conversion the
// server applies to player_state.total_distance_m, so switching the filter
// shows a consistent slice of the same "effort km" currency used everywhere
// else (XP, country conquering, distance club tiers).
export function useSportDistance(refreshKey?: number) {
  const { session } = useAuth()
  const [totals, setTotals] = useState<Record<SportFilter, number>>({ all: 0, run: 0, ride: 0 })
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!session) {
      setTotals({ all: 0, run: 0, ride: 0 })
      setLoading(false)
      return
    }

    let cancelled = false

    async function load() {
      setLoading(true)
      const { data } = await supabase.from('activities').select('distance_m, sport')

      if (!cancelled) {
        const rows = data ?? []
        const run = rows
          .filter((r) => r.sport === 'run')
          .reduce((sum, r) => sum + effortDistanceM(r.distance_m, 'run'), 0)
        const ride = rows
          .filter((r) => r.sport === 'ride')
          .reduce((sum, r) => sum + effortDistanceM(r.distance_m, 'ride'), 0)

        setTotals({ all: run + ride, run, ride })
        setLoading(false)
      }
    }

    load()
    return () => {
      cancelled = true
    }
  }, [session, refreshKey])

  return { totals, loading }
}
