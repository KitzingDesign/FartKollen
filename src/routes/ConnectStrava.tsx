import { useEffect, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { useAuth } from '../hooks/useAuth'
import { useStravaConnection } from '../hooks/useStravaConnection'
import PageHeader from '../components/PageHeader/PageHeader'

function ConnectStrava() {
  const { session } = useAuth()
  const { connection, loading, refetch } = useStravaConnection()
  const [searchParams] = useSearchParams()
  const [connecting, setConnecting] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const connectedParam = searchParams.get('connected')
  const errorParam = searchParams.get('error')

  useEffect(() => {
    if (connectedParam) refetch()
  }, [connectedParam, refetch])

  async function handleConnect() {
    if (!session) return
    setConnecting(true)
    setError(null)

    try {
      const res = await fetch('/api/strava/connect', {
        headers: { Authorization: `Bearer ${session.access_token}` },
      })
      const data = await res.json()

      if (!res.ok) {
        setError(data.error ?? 'Failed to start Strava connection')
        setConnecting(false)
        return
      }

      window.location.href = data.url
    } catch {
      setError('Failed to start Strava connection')
      setConnecting(false)
    }
  }

  return (
    <div>
      <PageHeader breadcrumb="Plumbing" title="Connect Strava" />

      {errorParam && (
        <p className="auth-form__error">Something went wrong connecting to Strava ({errorParam}).</p>
      )}

      {loading ? (
        <p>Checking connection status...</p>
      ) : connection ? (
        <p>Connected to Strava athlete #{connection.strava_athlete_id}. Fartkontroll approved.</p>
      ) : (
        <>
          <p>Link your Strava account so your Garmin runs count for something.</p>
          <button type="button" className="btn" onClick={handleConnect} disabled={connecting}>
            {connecting ? 'Redirecting to Strava...' : 'Connect Strava'}
          </button>
          {error && <p className="auth-form__error">{error}</p>}
        </>
      )}
    </div>
  )
}

export default ConnectStrava
