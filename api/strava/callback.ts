import type { ApiRequest, ApiResponse } from '../_lib/types.js'
import { verifyState } from '../_lib/stravaState.js'
import { supabaseAdmin } from '../_lib/supabaseAdmin.js'

type StravaTokenResponse = {
  access_token: string
  refresh_token: string
  expires_at: number
  athlete: { id: number }
}

function redirect(res: ApiResponse, path: string) {
  const appUrl = process.env.APP_URL ?? 'http://localhost:5180'
  res.writeHead(302, { Location: `${appUrl}${path}` })
  res.end()
}

export default async function handler(req: ApiRequest, res: ApiResponse) {
  const code = typeof req.query.code === 'string' ? req.query.code : undefined
  const state = typeof req.query.state === 'string' ? req.query.state : undefined
  const stravaError = typeof req.query.error === 'string' ? req.query.error : undefined

  if (stravaError) {
    redirect(res, `/connect-strava?error=${encodeURIComponent(stravaError)}`)
    return
  }

  const userId = state ? verifyState(state) : null
  if (!code || !userId) {
    redirect(res, '/connect-strava?error=invalid_state')
    return
  }

  const clientId = process.env.STRAVA_CLIENT_ID
  const clientSecret = process.env.STRAVA_CLIENT_SECRET
  if (!clientId || !clientSecret) {
    redirect(res, '/connect-strava?error=server_misconfigured')
    return
  }

  const tokenResp = await fetch('https://www.strava.com/api/v3/oauth/token', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      client_id: clientId,
      client_secret: clientSecret,
      code,
      grant_type: 'authorization_code',
    }),
  })

  if (!tokenResp.ok) {
    redirect(res, '/connect-strava?error=token_exchange_failed')
    return
  }

  const tokenData = (await tokenResp.json()) as StravaTokenResponse

  const { error: dbError } = await supabaseAdmin.from('strava_connections').upsert({
    user_id: userId,
    strava_athlete_id: tokenData.athlete.id,
    access_token: tokenData.access_token,
    refresh_token: tokenData.refresh_token,
    expires_at: new Date(tokenData.expires_at * 1000).toISOString(),
    scope: 'read,activity:read_all',
  })

  if (dbError) {
    redirect(res, '/connect-strava?error=db_write_failed')
    return
  }

  redirect(res, '/connect-strava?connected=1')
}
