import type { ApiRequest, ApiResponse } from '../_lib/types.js'
import { supabaseAdmin } from '../_lib/supabaseAdmin.js'
import { getValidStravaToken } from '../_lib/strava.js'
import { processUnprocessedActivities } from '../_lib/gamificationEngine.js'
import { TRACKED_TYPES, mapStravaActivityToRow, type StravaActivity } from '../_lib/stravaActivities.js'

// Vercel Cron sends this header in production when CRON_SECRET is set on
// the project. Locally (no CRON_SECRET configured) the check is skipped.
export default async function handler(req: ApiRequest, res: ApiResponse) {
  const cronSecret = process.env.CRON_SECRET
  if (cronSecret && req.headers.authorization !== `Bearer ${cronSecret}`) {
    res.status(401).json({ error: 'Unauthorized' })
    return
  }

  const { data: connections } = await supabaseAdmin.from('strava_connections').select('user_id')

  let syncedUsers = 0

  for (const { user_id: userId } of connections ?? []) {
    try {
      const accessToken = await getValidStravaToken(userId)
      const stravaResp = await fetch('https://www.strava.com/api/v3/athlete/activities?per_page=30', {
        headers: { Authorization: `Bearer ${accessToken}` },
      })

      if (!stravaResp.ok) continue

      const activities = (await stravaResp.json()) as StravaActivity[]
      const rows = activities.filter((a) => TRACKED_TYPES.has(a.type)).map((a) => mapStravaActivityToRow(userId, a))

      if (rows.length > 0) {
        await supabaseAdmin.from('activities').upsert(rows, { onConflict: 'strava_activity_id' })
      }

      await processUnprocessedActivities(userId)
      syncedUsers += 1
    } catch {
      // Keep going for other users even if one fails.
    }
  }

  res.status(200).json({ syncedUsers })
}
