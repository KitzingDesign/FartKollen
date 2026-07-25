import express from 'express'
import type { ApiRequest, ApiResponse } from '../api/_lib/types'
import stravaConnect from '../api/strava/connect'
import stravaCallback from '../api/strava/callback'
import stravaSync from '../api/strava/sync'
import stravaWebhook from '../api/strava/webhook'
import cronDailySync from '../api/cron/daily-sync'
import friendsRequest from '../api/friends/request'
import friendsRespond from '../api/friends/respond'
import friendsRemove from '../api/friends/remove'
import leaderboardBySport from '../api/leaderboard/by-sport'

// Dev-only host for the Vercel-style handlers in api/. Vercel deploys those
// files as serverless functions directly; this Express server exists purely
// so the same handler code is testable locally without a Vercel account.
const app = express()
app.use(express.json())

function mount(path: string, handler: (req: ApiRequest, res: ApiResponse) => unknown) {
  app.all(path, (req, res) => handler(req as unknown as ApiRequest, res as unknown as ApiResponse))
}

mount('/api/strava/connect', stravaConnect)
mount('/api/strava/callback', stravaCallback)
mount('/api/strava/sync', stravaSync)
mount('/api/strava/webhook', stravaWebhook)
mount('/api/cron/daily-sync', cronDailySync)
mount('/api/friends/request', friendsRequest)
mount('/api/friends/respond', friendsRespond)
mount('/api/friends/remove', friendsRemove)
mount('/api/leaderboard/by-sport', leaderboardBySport)

const port = 3001
app.listen(port, () => {
  console.log(`[dev-api] listening on :${port}`)
})
