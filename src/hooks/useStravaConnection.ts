import { useCallback, useEffect, useState } from 'react'
import { useAuth } from './useAuth'
import { supabase } from '../lib/supabaseClient'

export type StravaConnection = {
  strava_athlete_id: number
  connected_at: string
}

export function useStravaConnection() {
  const { session } = useAuth()
  const [connection, setConnection] = useState<StravaConnection | null>(null)
  const [loading, setLoading] = useState(true)

  const refetch = useCallback(async () => {
    if (!session) {
      setConnection(null)
      setLoading(false)
      return
    }

    setLoading(true)
    const { data } = await supabase
      .from('strava_connections')
      .select('strava_athlete_id, connected_at')
      .maybeSingle()

    setConnection(data)
    setLoading(false)
  }, [session])

  useEffect(() => {
    refetch()
  }, [refetch])

  return { connection, loading, refetch }
}
