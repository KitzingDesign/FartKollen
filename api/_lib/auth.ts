import type { ApiRequest } from './types.js'
import { supabaseAdmin } from './supabaseAdmin.js'

// Verifies the caller's Supabase access token and returns their user id.
// Never trust a client-supplied user id directly — always derive it from
// a verified token, otherwise anyone could act on another user's behalf.
export async function getUserIdFromRequest(req: ApiRequest): Promise<string | null> {
  const authHeader = req.headers.authorization
  if (!authHeader?.startsWith('Bearer ')) return null

  const token = authHeader.slice('Bearer '.length)
  const { data, error } = await supabaseAdmin.auth.getUser(token)
  if (error || !data.user) return null

  return data.user.id
}
