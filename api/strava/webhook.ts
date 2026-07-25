import type { ApiRequest, ApiResponse } from '../_lib/types.js'
import { supabaseAdmin } from '../_lib/supabaseAdmin.js'
import { getValidStravaToken } from '../_lib/strava.js'
import { processUnprocessedActivities } from '../_lib/gamificationEngine.js'
import { TRACKED_TYPES, mapStravaActivityToRow, type StravaActivity } from '../_lib/stravaActivities.js'

type StravaWebhookEvent = {
  object_type: string
  object_id: number
  aspect_type: string
  owner_id: number
}

export default async function handler(req: ApiRequest, res: ApiResponse) {
  if (req.method === 'GET') {
    const mode = req.query['hub.mode']
    const token = req.query['hub.verify_token']
    const challenge = req.query['hub.challenge']

    if (mode === 'subscribe' && token === process.env.STRAVA_WEBHOOK_VERIFY_TOKEN) {
      res.status(200).json({ 'hub.challenge': challenge })
      return
    }

    res.status(403).json({ error: 'Verification failed' })
    return
  }

  if (req.method !== 'POST') {
    res.status(405).json({ error: 'Method not allowed' })
    return
  }

  const event = req.body as StravaWebhookEvent

  if (event?.object_type === 'activity' && (event.aspect_type === 'create' || event.aspect_type === 'update')) {
    try {
      const { data: connection } = await supabaseAdmin
        .from('strava_connections')
        .select('user_id')
        .eq('strava_athlete_id', event.owner_id)
        .maybeSingle()

      if (connection) {
        const userId = connection.user_id
        const accessToken = await getValidStravaToken(userId)

        const activityResp = await fetch(`https://www.strava.com/api/v3/activities/${event.object_id}`, {
          headers: { Authorization: `Bearer ${accessToken}` },
        })

        if (activityResp.ok) {
          const activity = (await activityResp.json()) as StravaActivity

          if (TRACKED_TYPES.has(activity.type)) {
            await supabaseAdmin
              .from('activities')
              .upsert(mapStravaActivityToRow(userId, activity), { onConflict: 'strava_activity_id' })

            await processUnprocessedActivities(userId)
          }
        }
      }
    } catch {
      // Swallow errors — Strava doesn't act on our response body, and the
      // "Sync now" button plus the cron backfill are safety nets if a
      // webhook delivery fails to process.
    }
  }

  res.status(200).json({ received: true })
}
