import type { ApiRequest, ApiResponse } from '../_lib/types.js'
import { getUserIdFromRequest } from '../_lib/auth.js'
import { supabaseAdmin } from '../_lib/supabaseAdmin.js'

export default async function handler(req: ApiRequest, res: ApiResponse) {
  const userId = await getUserIdFromRequest(req)
  if (!userId) {
    res.status(401).json({ error: 'Not authenticated' })
    return
  }

  const { requesterId, accept } = (req.body ?? {}) as { requesterId?: string; accept?: boolean }
  if (!requesterId || typeof accept !== 'boolean') {
    res.status(400).json({ error: 'requesterId and accept are required' })
    return
  }

  const { data: existing } = await supabaseAdmin
    .from('friendships')
    .select('id')
    .eq('requester_id', requesterId)
    .eq('addressee_id', userId)
    .eq('status', 'pending')
    .maybeSingle()

  if (!existing) {
    res.status(404).json({ error: 'No pending request from that player' })
    return
  }

  if (accept) {
    await supabaseAdmin
      .from('friendships')
      .update({ status: 'accepted', responded_at: new Date().toISOString() })
      .eq('id', existing.id)
  } else {
    await supabaseAdmin.from('friendships').delete().eq('id', existing.id)
  }

  res.status(200).json({ status: accept ? 'accepted' : 'declined' })
}
