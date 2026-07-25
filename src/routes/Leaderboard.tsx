import { useState } from 'react'
import PageHeader from '../components/PageHeader/PageHeader'
import LeaderboardTable, {
  renderDistanceStats,
  renderXpStats,
  type RankedPlayerRow,
  type RankedSportRow,
} from '../components/LeaderboardTable/LeaderboardTable'
import FriendsPanel from '../components/FriendsPanel/FriendsPanel'
import RunnerMascot from '../components/RunnerMascot/RunnerMascot'
import { useLeaderboard } from '../hooks/useLeaderboard'
import type { Sport } from '../lib/gamification/xp'

type Tab = 'global' | 'friends'

function Leaderboard() {
  const { players, sportPlayers, friendships, userId, loading, sendRequest, respondToRequest, removeFriend } =
    useLeaderboard()
  const [tab, setTab] = useState<Tab>('global')
  const [sportBoard, setSportBoard] = useState<Sport>('run')

  if (loading) return <p>Loading...</p>

  if (players.length === 0) {
    return (
      <div>
        <PageHeader breadcrumb="Bragging Rights" title="Leaderboard" />
        <div className="empty-state">
          <RunnerMascot size={56} />
          <p>No runners on the board yet.</p>
        </div>
      </div>
    )
  }

  const sportLabel = sportBoard === 'ride' ? 'Bike' : 'Run'

  const friendIds = new Set(
    friendships
      .filter((f) => f.status === 'accepted')
      .map((f) => (f.requester_id === userId ? f.addressee_id : f.requester_id)),
  )
  const isRelevant = (id: string) => id === userId || friendIds.has(id)

  const totalRows = (tab === 'global' ? players : players.filter((p) => isRelevant(p.user_id))).map((p, i) => ({
    ...p,
    rank: i + 1,
  }))
  const sportRows = (
    tab === 'global' ? sportPlayers[sportBoard] : sportPlayers[sportBoard].filter((p) => isRelevant(p.user_id))
  ).map((p, i) => ({ ...p, rank: i + 1 }))

  return (
    <div>
      <PageHeader breadcrumb="Bragging Rights" title="Leaderboard" />

      <div className="leaderboard-tabs">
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

      {tab === 'friends' && (
        <FriendsPanel
          players={players}
          friendships={friendships}
          userId={userId}
          sendRequest={sendRequest}
          respondToRequest={respondToRequest}
        />
      )}

      <section className="leaderboard-section">
        <h2 className="leaderboard-section__title">Total (Run + Bike)</h2>
        <LeaderboardTable<RankedPlayerRow>
          rows={totalRows}
          currentUserId={userId}
          renderStats={renderXpStats}
          onRemove={tab === 'friends' ? removeFriend : undefined}
          emptyMessage={tab === 'friends' ? 'Add friends above to see how you stack up.' : 'No runners on the board yet.'}
        />
      </section>

      <section className="leaderboard-section leaderboard-section--secondary">
        <div className="leaderboard-section__header">
          <h2 className="leaderboard-section__title">{sportLabel} Leaderboard</h2>
          <div className="leaderboard-tabs leaderboard-tabs--compact">
            <button
              type="button"
              className={`leaderboard-tabs__btn${sportBoard === 'run' ? ' is-active' : ''}`}
              onClick={() => setSportBoard('run')}
            >
              Run
            </button>
            <button
              type="button"
              className={`leaderboard-tabs__btn${sportBoard === 'ride' ? ' is-active' : ''}`}
              onClick={() => setSportBoard('ride')}
            >
              Bike
            </button>
          </div>
        </div>
        <LeaderboardTable<RankedSportRow>
          rows={sportRows}
          currentUserId={userId}
          renderStats={renderDistanceStats}
          onRemove={tab === 'friends' ? removeFriend : undefined}
          emptyMessage={
            tab === 'friends'
              ? `None of your friends have logged a ${sportLabel.toLowerCase()} yet.`
              : `No ${sportLabel.toLowerCase()} activity on the board yet.`
          }
        />
      </section>
    </div>
  )
}

export default Leaderboard
