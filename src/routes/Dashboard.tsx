import { useState } from 'react'
import { Navigate } from 'react-router-dom'
import { ChevronDown, ChevronUp } from 'lucide-react'
import { useStravaConnection } from '../hooks/useStravaConnection'
import { usePlayerState } from '../hooks/usePlayerState'
import { useSync } from '../hooks/useSync'
import { cumulativeXpForLevel } from '../lib/gamification/xp'
import ActivityList from '../components/ActivityList/ActivityList'
import XpBar from '../components/XpBar/XpBar'
import PageHeader from '../components/PageHeader/PageHeader'
import RunnerMascot from '../components/RunnerMascot/RunnerMascot'
import LevelRing from '../components/LevelRing/LevelRing'
import DashboardLeaderboardCard from '../components/DashboardLeaderboardCard/DashboardLeaderboardCard'
import AppOverviewCard from '../components/AppOverviewCard/AppOverviewCard'
import NextGoalCard from '../components/NextGoalCard/NextGoalCard'
import CountriesConqueredCard from '../components/CountriesConqueredCard/CountriesConqueredCard'

function Dashboard() {
  const { connection, loading: connectionLoading } = useStravaConnection()
  const { refreshKey } = useSync()
  const { playerState, loading: playerStateLoading } = usePlayerState(refreshKey)
  const [showActivity, setShowActivity] = useState(false)

  if (connectionLoading) return <p>Loading...</p>
  if (!connection) return <Navigate to="/connect-strava" replace />

  const floorXp = playerState ? cumulativeXpForLevel(playerState.level - 1) : 0
  const ceilingXp = playerState ? cumulativeXpForLevel(playerState.level) : 1
  const levelProgress = playerState ? (playerState.total_xp - floorXp) / (ceilingXp - floorXp) : 0

  return (
    <div>
      <PageHeader breadcrumb="Current Run" title="Dashboard" />

      {playerStateLoading ? (
        <p>Loading your stats...</p>
      ) : playerState ? (
        <div className="dashboard-hero">
          <LevelRing level={playerState.level} progress={levelProgress} size={72} />
          <XpBar totalXp={playerState.total_xp} level={playerState.level} />
        </div>
      ) : (
        <div className="empty-state">
          <RunnerMascot size={56} />
          <p>No XP yet. Lace up and fix that.</p>
        </div>
      )}

      <div className="dashboard-top-row">
        <DashboardLeaderboardCard />
        <AppOverviewCard />
      </div>

      {playerState && (
        <div className="dashboard-goal-row">
          <NextGoalCard />
          <CountriesConqueredCard totalDistanceM={playerState.total_distance_m} />
        </div>
      )}

      <div className="dashboard-activity-section">
        <button
          type="button"
          className="dashboard-activity-section__toggle"
          onClick={() => setShowActivity((v) => !v)}
        >
          <span>Recent workouts</span>
          {showActivity ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
        </button>
        {showActivity && <ActivityList refreshKey={refreshKey} />}
      </div>
    </div>
  )
}

export default Dashboard
