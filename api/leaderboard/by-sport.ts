import type { ApiRequest, ApiResponse } from '../_lib/types.js'
import { getUserIdFromRequest } from '../_lib/auth.js'
import { supabaseAdmin } from '../_lib/supabaseAdmin.js'
import type { Sport } from '../../src/lib/gamification/xp.js'

export type SportPlayerRow = {
  user_id: string
  display_name: string | null
  distance_m: number
}

// Ranks players by raw lifetime distance within a single sport, computed
// live from activities rather than a stored total — there's no per-sport
// distance column anywhere, and this is the only place that needs one.
// Runs server-side with the service role because activities is RLS-locked
// to "select own row only"; a leaderboard necessarily needs every user's
// rows, same as the existing combined `leaderboard` view does for XP.
export default async function handler(req: ApiRequest, res: ApiResponse) {
  const userId = await getUserIdFromRequest(req)
  if (!userId) {
    res.status(401).json({ error: 'Not authenticated' })
    return
  }

  const [{ data: activities }, { data: players }] = await Promise.all([
    supabaseAdmin.from('activities').select('user_id, sport, distance_m'),
    supabaseAdmin.from('player_state').select('user_id, display_name'),
  ])

  const nameByUser = new Map((players ?? []).map((p) => [p.user_id, p.display_name as string | null]))
  const totalsByUser = new Map<string, Record<Sport, number>>()

  for (const activity of activities ?? []) {
    const sport = activity.sport as Sport
    const entry = totalsByUser.get(activity.user_id) ?? { run: 0, ride: 0 }
    entry[sport] += activity.distance_m
    totalsByUser.set(activity.user_id, entry)
  }

  function rowsFor(sport: Sport): SportPlayerRow[] {
    return Array.from(totalsByUser.entries())
      .map(([id, totals]) => ({ user_id: id, display_name: nameByUser.get(id) ?? null, distance_m: totals[sport] }))
      .filter((row) => row.distance_m > 0)
      .sort((a, b) => b.distance_m - a.distance_m)
  }

  res.status(200).json({ run: rowsFor('run'), ride: rowsFor('ride') })
}
