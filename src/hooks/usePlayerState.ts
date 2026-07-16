import { useCallback, useEffect, useState } from 'react'
import { useAuth } from './useAuth'
import { supabase } from '../lib/supabaseClient'

export type PlayerState = {
  total_xp: number
  level: number
  current_streak: number
  longest_streak: number
  total_distance_m: number
  display_name: string | null
}

export function usePlayerState(refreshKey?: number) {
  const { session } = useAuth()
  const [playerState, setPlayerState] = useState<PlayerState | null>(null)
  const [loading, setLoading] = useState(true)

  const refetch = useCallback(async () => {
    if (!session) {
      setPlayerState(null)
      setLoading(false)
      return
    }

    setLoading(true)
    const { data } = await supabase
      .from('player_state')
      .select('total_xp, level, current_streak, longest_streak, total_distance_m, display_name')
      .maybeSingle()

    setPlayerState(data)
    setLoading(false)
  }, [session])

  useEffect(() => {
    refetch()
    // refreshKey deliberately re-triggers this effect after actions like sync
  }, [refetch, refreshKey])

  return { playerState, loading, refetch }
}
