import { useCallback, useEffect, useState } from 'react'
import { useAuth } from './useAuth'
import { supabase } from '../lib/supabaseClient'
import type { Sport } from '../lib/gamification/xp'

export type PlayerRow = {
  user_id: string
  display_name: string | null
  level: number
  total_xp: number
  total_distance_m: number
  current_streak: number
}

export type SportPlayerRow = {
  user_id: string
  display_name: string | null
  distance_m: number
}

export type FriendshipRow = {
  id: string
  requester_id: string
  addressee_id: string
  status: 'pending' | 'accepted'
}

const EMPTY_SPORT_PLAYERS: Record<Sport, SportPlayerRow[]> = { run: [], ride: [] }

export function useLeaderboard() {
  const { session } = useAuth()
  const [players, setPlayers] = useState<PlayerRow[]>([])
  const [sportPlayers, setSportPlayers] = useState<Record<Sport, SportPlayerRow[]>>(EMPTY_SPORT_PLAYERS)
  const [friendships, setFriendships] = useState<FriendshipRow[]>([])
  const [loading, setLoading] = useState(true)

  const refetch = useCallback(async () => {
    if (!session) {
      setPlayers([])
      setSportPlayers(EMPTY_SPORT_PLAYERS)
      setFriendships([])
      setLoading(false)
      return
    }

    setLoading(true)
    const [playersRes, friendshipsRes, sportRes] = await Promise.all([
      supabase
        .from('leaderboard')
        .select('user_id, display_name, level, total_xp, total_distance_m, current_streak')
        .order('total_xp', { ascending: false }),
      supabase.from('friendships').select('id, requester_id, addressee_id, status'),
      fetch('/api/leaderboard/by-sport', { headers: { Authorization: `Bearer ${session.access_token}` } }).then(
        (res) => (res.ok ? (res.json() as Promise<Record<Sport, SportPlayerRow[]>>) : EMPTY_SPORT_PLAYERS),
      ),
    ])

    setPlayers(playersRes.data ?? [])
    setFriendships(friendshipsRes.data ?? [])
    setSportPlayers(sportRes)
    setLoading(false)
  }, [session])

  useEffect(() => {
    refetch()
  }, [refetch])

  async function post(path: string, body: unknown) {
    if (!session) return
    const res = await fetch(path, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${session.access_token}` },
      body: JSON.stringify(body),
    })
    const data = await res.json()
    if (!res.ok) throw new Error(data.error ?? 'Request failed')
    await refetch()
  }

  return {
    players,
    sportPlayers,
    friendships,
    userId: session?.user.id ?? null,
    loading,
    sendRequest: (displayName: string) => post('/api/friends/request', { displayName }),
    respondToRequest: (requesterId: string, accept: boolean) => post('/api/friends/respond', { requesterId, accept }),
    removeFriend: (friendUserId: string) => post('/api/friends/remove', { friendUserId }),
  }
}
