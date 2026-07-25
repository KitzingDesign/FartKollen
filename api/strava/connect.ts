import type { ApiRequest, ApiResponse } from '../_lib/types.js'
import { getUserIdFromRequest } from '../_lib/auth.js'
import { signState } from '../_lib/stravaState.js'

export default async function handler(req: ApiRequest, res: ApiResponse) {
  const userId = await getUserIdFromRequest(req)
  if (!userId) {
    res.status(401).json({ error: 'Not authenticated' })
    return
  }

  const clientId = process.env.STRAVA_CLIENT_ID
  const redirectUri = process.env.STRAVA_REDIRECT_URI
  if (!clientId || !redirectUri) {
    res.status(500).json({ error: 'Strava OAuth is not configured' })
    return
  }

  const url = new URL('https://www.strava.com/oauth/authorize')
  url.searchParams.set('client_id', clientId)
  url.searchParams.set('redirect_uri', redirectUri)
  url.searchParams.set('response_type', 'code')
  url.searchParams.set('approval_prompt', 'auto')
  url.searchParams.set('scope', 'read,activity:read_all')
  url.searchParams.set('state', signState(userId))

  res.status(200).json({ url: url.toString() })
}
