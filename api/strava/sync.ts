import type { ApiRequest, ApiResponse } from '../_lib/types.js'
import { getUserIdFromRequest } from '../_lib/auth.js'
import { getValidStravaToken } from '../_lib/strava.js'
import { supabaseAdmin } from '../_lib/supabaseAdmin.js'
import { processUnprocessedActivities } from '../_lib/gamificationEngine.js'
import { TRACKED_TYPES, mapStravaActivityToRow, type StravaActivity } from '../_lib/stravaActivities.js'

export default async function handler(req: ApiRequest, res: ApiResponse) {
  const userId = await getUserIdFromRequest(req)
  if (!userId) {
    res.status(401).json({ error: 'Not authenticated' })
    return
  }

  let accessToken: string
  try {
    accessToken = await getValidStravaToken(userId)
  } catch {
    res.status(400).json({ error: 'No active Strava connection' })
    return
  }

  const stravaResp = await fetch('https://www.strava.com/api/v3/athlete/activities?per_page=30', {
    headers: { Authorization: `Bearer ${accessToken}` },
  })

  if (!stravaResp.ok) {
    res.status(502).json({ error: 'Failed to fetch activities from Strava' })
    return
  }

  const activities = (await stravaResp.json()) as StravaActivity[]
  const rows = activities.filter((a) => TRACKED_TYPES.has(a.type)).map((a) => mapStravaActivityToRow(userId, a))

  if (rows.length > 0) {
    const { error } = await supabaseAdmin.from('activities').upsert(rows, { onConflict: 'strava_activity_id' })

    if (error) {
      res.status(500).json({ error: 'Failed to store activities' })
      return
    }
  }

  await processUnprocessedActivities(userId)

  res.status(200).json({ synced: rows.length })
}
