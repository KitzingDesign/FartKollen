import { createClient } from '@supabase/supabase-js'
import WebSocket from 'ws'

const supabaseUrl = process.env.VITE_SUPABASE_URL
const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY

if (!supabaseUrl || !serviceRoleKey) {
  throw new Error('Missing VITE_SUPABASE_URL / SUPABASE_SERVICE_ROLE_KEY env vars')
}

// Service-role client: bypasses RLS, server-side only, never exposed to the browser.
// This client never opens a realtime channel, but supabase-js constructs a
// RealtimeClient unconditionally, and that constructor throws immediately on
// Node < 22 without a WebSocket implementation supplied — hence the `ws` transport.
export const supabaseAdmin = createClient(supabaseUrl, serviceRoleKey, {
  auth: { autoRefreshToken: false, persistSession: false },
  realtime: { transport: WebSocket },
})
