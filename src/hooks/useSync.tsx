import { createContext, useContext, useState, type ReactNode } from 'react'
import { useAuth } from './useAuth'

type SyncContextValue = {
  refreshKey: number
  syncing: boolean
  syncError: string | null
  sync: () => Promise<void>
}

const SyncContext = createContext<SyncContextValue | undefined>(undefined)

export function SyncProvider({ children }: { children: ReactNode }) {
  const { session } = useAuth()
  const [refreshKey, setRefreshKey] = useState(0)
  const [syncing, setSyncing] = useState(false)
  const [syncError, setSyncError] = useState<string | null>(null)

  async function sync() {
    if (!session) return
    setSyncing(true)
    setSyncError(null)

    try {
      const res = await fetch('/api/strava/sync', {
        headers: { Authorization: `Bearer ${session.access_token}` },
      })
      const data = await res.json()

      if (!res.ok) {
        setSyncError(data.error ?? 'Sync failed — please try again')
        return
      }

      setRefreshKey((key) => key + 1)
    } catch {
      setSyncError('Sync failed — check your connection and try again')
    } finally {
      setSyncing(false)
    }
  }

  return <SyncContext.Provider value={{ refreshKey, syncing, syncError, sync }}>{children}</SyncContext.Provider>
}

export function useSync() {
  const ctx = useContext(SyncContext)
  if (!ctx) throw new Error('useSync must be used within a SyncProvider')
  return ctx
}
