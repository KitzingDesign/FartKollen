import { DEMO_USER_ID, friendships, sportLeaderboard, tables } from './data'

// In-memory stand-in for src/lib/supabaseClient.ts, covering just the calls
// the app makes. No network requests, no credentials, nothing persisted.

type Row = Record<string, unknown>

class Query implements PromiseLike<{ data: Row[]; error: null }> {
  private rows: Row[]

  constructor(table: string) {
    if (!tables[table]) throw new Error(`Demo mode has no data for table "${table}"`)
    this.rows = [...tables[table]]
  }

  select() {
    return this
  }

  eq(column: string, value: unknown) {
    this.rows = this.rows.filter((r) => r[column] === value)
    return this
  }

  gte(column: string, value: string) {
    this.rows = this.rows.filter((r) => (r[column] as string) >= value)
    return this
  }

  order(column: string, { ascending = true } = {}) {
    const direction = ascending ? 1 : -1
    this.rows.sort((a, b) => {
      const [x, y] = [a[column] as string | number, b[column] as string | number]
      return x === y ? 0 : x > y ? direction : -direction
    })
    return this
  }

  async maybeSingle() {
    return { data: this.rows[0] ?? null, error: null }
  }

  then<A, B = never>(
    onFulfilled?: ((value: { data: Row[]; error: null }) => A | PromiseLike<A>) | null,
    onRejected?: ((reason: unknown) => B | PromiseLike<B>) | null,
  ) {
    return Promise.resolve({ data: this.rows, error: null }).then(onFulfilled, onRejected)
  }
}

// --- Auth: signed in on load. Logging out shows the login page, and any
// credentials (or a reload) sign back in. -----------------------------------

const session = { access_token: 'demo', user: { id: DEMO_USER_ID } }
type Listener = (event: string, session: unknown) => void
const listeners = new Set<Listener>()

function emit(event: string, value: unknown) {
  listeners.forEach((listener) => listener(event, value))
}

async function signIn() {
  emit('SIGNED_IN', session)
  return { error: null }
}

export const supabase = {
  from: (table: string) => new Query(table),
  auth: {
    getSession: async () => ({ data: { session } }),
    onAuthStateChange(listener: Listener) {
      listeners.add(listener)
      return { data: { subscription: { unsubscribe: () => listeners.delete(listener) } } }
    },
    signUp: signIn,
    signInWithPassword: signIn,
    signInWithOAuth: signIn,
    async signOut() {
      emit('SIGNED_OUT', null)
      return { error: null }
    },
  },
}

// --- API routes -------------------------------------------------------------

function removeFriendship(userId: string) {
  const index = friendships.findIndex((f) => f.requester_id === userId || f.addressee_id === userId)
  if (index >= 0) friendships.splice(index, 1)
}

async function handleApi(path: string, body: Row): Promise<unknown> {
  switch (path) {
    case '/api/leaderboard/by-sport':
      return { run: sportLeaderboard('run'), ride: sportLeaderboard('ride') }
    case '/api/strava/sync':
      await new Promise((resolve) => setTimeout(resolve, 900))
      return {}
    case '/api/friends/request': {
      const target = tables.leaderboard.find((p) => p.display_name === body.displayName)
      const targetId = target?.user_id as string
      const incoming = friendships.find((f) => f.requester_id === targetId)
      if (incoming) incoming.status = 'accepted'
      else
        friendships.push({
          id: `friendship-${targetId}`,
          requester_id: DEMO_USER_ID,
          addressee_id: targetId,
          status: 'pending',
        })
      return {}
    }
    case '/api/friends/respond': {
      const request = friendships.find((f) => f.requester_id === body.requesterId)
      if (request && body.accept) request.status = 'accepted'
      else removeFriendship(body.requesterId as string)
      return {}
    }
    case '/api/friends/remove':
      removeFriendship(body.friendUserId as string)
      return {}
    default:
      return null
  }
}

const realFetch = window.fetch.bind(window)

window.fetch = async (input, init) => {
  if (typeof input !== 'string' || !input.startsWith('/api/')) return realFetch(input, init)
  const result = await handleApi(input, init?.body ? JSON.parse(init.body as string) : {})
  return result === null
    ? Response.json({ error: 'Not available in demo mode' }, { status: 404 })
    : Response.json(result)
}
