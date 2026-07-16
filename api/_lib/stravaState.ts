import crypto from 'node:crypto'

// Signs a user id into an opaque OAuth `state` value so the callback can
// trust which app user initiated the connection, without a client being
// able to forge a state for someone else's user id.
export function signState(userId: string): string {
  const secret = process.env.APP_STATE_SECRET
  if (!secret) throw new Error('Missing APP_STATE_SECRET env var')

  const signature = crypto.createHmac('sha256', secret).update(userId).digest('hex')
  return `${userId}.${signature}`
}

export function verifyState(state: string): string | null {
  const secret = process.env.APP_STATE_SECRET
  if (!secret) throw new Error('Missing APP_STATE_SECRET env var')

  const [userId, signature] = state.split('.')
  if (!userId || !signature) return null

  const expected = crypto.createHmac('sha256', secret).update(userId).digest('hex')
  const signatureBuf = Buffer.from(signature)
  const expectedBuf = Buffer.from(expected)

  if (signatureBuf.length !== expectedBuf.length) return null
  if (!crypto.timingSafeEqual(signatureBuf, expectedBuf)) return null

  return userId
}
