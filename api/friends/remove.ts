import type { ApiRequest, ApiResponse } from '../_lib/types.js'
import { getUserIdFromRequest } from '../_lib/auth.js'
import { supabaseAdmin } from '../_lib/supabaseAdmin.js'

export default async function handler(req: ApiRequest, res: ApiResponse) {
  const userId = await getUserIdFromRequest(req)
  if (!userId) {
    res.status(401).json({ error: 'Not authenticated' })
    return
  }

  const { friendUserId } = (req.body ?? {}) as { friendUserId?: string }
  if (!friendUserId) {
    res.status(400).json({ error: 'friendUserId is required' })
    return
  }

  await supabaseAdmin
    .from('friendships')
    .delete()
    .or(
      `and(requester_id.eq.${userId},addressee_id.eq.${friendUserId}),and(requester_id.eq.${friendUserId},addressee_id.eq.${userId})`,
    )

  res.status(200).json({ status: 'removed' })
}
