import { supabaseAdmin } from './supabaseAdmin.js'

type StravaTokenResponse = {
  access_token: string
  refresh_token: string
  expires_at: number
}

const REFRESH_MARGIN_MS = 5 * 60 * 1000

// Returns a valid Strava access token for this user, refreshing (and
// persisting the rotated refresh token) if the current one is near expiry.
export async function getValidStravaToken(userId: string): Promise<string> {
  const { data, error } = await supabaseAdmin
    .from('strava_connections')
    .select('access_token, refresh_token, expires_at')
    .eq('user_id', userId)
    .single()

  if (error || !data) {
    throw new Error('No Strava connection for this user')
  }

  const expiresAt = new Date(data.expires_at).getTime()
  if (expiresAt - Date.now() > REFRESH_MARGIN_MS) {
    return data.access_token
  }

  const clientId = process.env.STRAVA_CLIENT_ID
  const clientSecret = process.env.STRAVA_CLIENT_SECRET
  if (!clientId || !clientSecret) {
    throw new Error('Strava OAuth is not configured')
  }

  const resp = await fetch('https://www.strava.com/api/v3/oauth/token', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      client_id: clientId,
      client_secret: clientSecret,
      refresh_token: data.refresh_token,
      grant_type: 'refresh_token',
    }),
  })

  if (!resp.ok) {
    throw new Error('Failed to refresh Strava token')
  }

  const tokenData = (await resp.json()) as StravaTokenResponse

  const { error: updateError } = await supabaseAdmin
    .from('strava_connections')
    .update({
      access_token: tokenData.access_token,
      refresh_token: tokenData.refresh_token,
      expires_at: new Date(tokenData.expires_at * 1000).toISOString(),
    })
    .eq('user_id', userId)

  if (updateError) {
    throw new Error('Failed to persist refreshed Strava token')
  }

  return tokenData.access_token
}
