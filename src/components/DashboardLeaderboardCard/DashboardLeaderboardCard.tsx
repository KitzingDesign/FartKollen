import { useState } from 'react'
import { useLeaderboard } from '../../hooks/useLeaderboard'
import LeaderboardTable, { renderXpStats, type RankedPlayerRow } from '../LeaderboardTable/LeaderboardTable'

type Tab = 'global' | 'friends'

const CONTEXT_SIZE = 2

function DashboardLeaderboardCard() {
  const { players, friendships, userId, loading } = useLeaderboard()
  const [tab, setTab] = useState<Tab>('global')

  if (loading || players.length === 0) return null

  const globalRows = players.map((p, i) => ({ ...p, rank: i + 1 }))
  const friendIds = new Set(
    friendships
      .filter((f) => f.status === 'accepted')
      .map((f) => (f.requester_id === userId ? f.addressee_id : f.requester_id)),
  )
  const friendRows = players
    .filter((p) => p.user_id === userId || friendIds.has(p.user_id))
    .map((p, i) => ({ ...p, rank: i + 1 }))

  const rows = tab === 'global' ? globalRows : friendRows
  const me = rows.find((r) => r.user_id === userId)
  const nearbyRows = me
    ? rows.filter((r) => r.rank >= me.rank - CONTEXT_SIZE && r.rank <= me.rank + CONTEXT_SIZE)
    : rows.slice(0, CONTEXT_SIZE * 2 + 1)

  return (
    <div className="dashboard-leaderboard-card">
      <div className="dashboard-leaderboard-card__header">
        <h3 className="dashboard-leaderboard-card__title">Leaderboard</h3>
        <div className="leaderboard-tabs leaderboard-tabs--compact">
          <button
            type="button"
            className={`leaderboard-tabs__btn${tab === 'global' ? ' is-active' : ''}`}
            onClick={() => setTab('global')}
          >
            Global
          </button>
          <button
            type="button"
            className={`leaderboard-tabs__btn${tab === 'friends' ? ' is-active' : ''}`}
            onClick={() => setTab('friends')}
          >
            Friends
          </button>
        </div>
      </div>

      <LeaderboardTable<RankedPlayerRow>
        rows={nearbyRows}
        currentUserId={userId}
        renderStats={renderXpStats}
        emptyMessage="No runners yet."
        embedded
      />
    </div>
  )
}

export default DashboardLeaderboardCard
