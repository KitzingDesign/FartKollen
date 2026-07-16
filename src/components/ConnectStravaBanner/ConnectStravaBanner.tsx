import { Link, useLocation } from 'react-router-dom'
import { useAuth } from '../../hooks/useAuth'
import { useStravaConnection } from '../../hooks/useStravaConnection'

function ConnectStravaBanner() {
  const { session } = useAuth()
  const { connection, loading } = useStravaConnection()
  const location = useLocation()

  if (!session || loading || connection) return null
  if (location.pathname === '/connect-strava' || location.pathname === '/login') return null

  return (
    <div className="connect-banner">
      <span>Connect your Strava account to start syncing runs and earning XP.</span>
      <Link to="/connect-strava" className="btn">
        Connect Strava
      </Link>
    </div>
  )
}

export default ConnectStravaBanner
