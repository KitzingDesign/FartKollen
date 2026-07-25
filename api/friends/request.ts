import type { ApiRequest, ApiResponse } from '../_lib/types.js'
import { getUserIdFromRequest } from '../_lib/auth.js'
import { supabaseAdmin } from '../_lib/supabaseAdmin.js'

export default async function handler(req: ApiRequest, res: ApiResponse) {
  const userId = await getUserIdFromRequest(req)
  if (!userId) {
    res.status(401).json({ error: 'Not authenticated' })
    return
  }

  const { displayName } = (req.body ?? {}) as { displayName?: string }
  if (!displayName?.trim()) {
    res.status(400).json({ error: 'displayName is required' })
    return
  }

  const { data: target } = await supabaseAdmin
    .from('player_state')
    .select('user_id')
    .ilike('display_name', displayName.trim())
    .maybeSingle()

  if (!target) {
    res.status(404).json({ error: 'No player with that display name' })
    return
  }

  if (target.user_id === userId) {
    res.status(400).json({ error: "You can't friend yourself" })
    return
  }

  const { data: existing } = await supabaseAdmin
    .from('friendships')
    .select('id, requester_id, addressee_id, status')
    .or(
      `and(requester_id.eq.${userId},addressee_id.eq.${target.user_id}),and(requester_id.eq.${target.user_id},addressee_id.eq.${userId})`,
    )
    .maybeSingle()

  if (existing) {
    if (existing.status === 'accepted') {
      res.status(409).json({ error: 'Already friends' })
      return
    }
    if (existing.requester_id === target.user_id) {
      // They already asked us — accept it instead of creating a duplicate.
      await supabaseAdmin
        .from('friendships')
        .update({ status: 'accepted', responded_at: new Date().toISOString() })
        .eq('id', existing.id)
      res.status(200).json({ status: 'accepted' })
      return
    }
    res.status(409).json({ error: 'Request already pending' })
    return
  }

  const { error } = await supabaseAdmin
    .from('friendships')
    .insert({ requester_id: userId, addressee_id: target.user_id, status: 'pending' })

  if (error) {
    res.status(500).json({ error: 'Failed to send request' })
    return
  }

  res.status(200).json({ status: 'pending' })
}
