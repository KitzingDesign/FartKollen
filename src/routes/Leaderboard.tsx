import { useState } from 'react'
import PageHeader from '../components/PageHeader/PageHeader'
import LeaderboardTable from '../components/LeaderboardTable/LeaderboardTable'
import FriendsPanel from '../components/FriendsPanel/FriendsPanel'
import RunnerMascot from '../components/RunnerMascot/RunnerMascot'
import { useLeaderboard } from '../hooks/useLeaderboard'

type Tab = 'global' | 'friends'

function Leaderboard() {
  const { players, friendships, userId, loading, sendRequest, respondToRequest, removeFriend } = useLeaderboard()
  const [tab, setTab] = useState<Tab>('global')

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

  const globalRows = players.map((p, i) => ({ ...p, rank: i + 1 }))

  const friendIds = new Set(
    friendships
      .filter((f) => f.status === 'accepted')
      .map((f) => (f.requester_id === userId ? f.addressee_id : f.requester_id)),
  )
  const friendRows = players
    .filter((p) => p.user_id === userId || friendIds.has(p.user_id))
    .map((p, i) => ({ ...p, rank: i + 1 }))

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

      {tab === 'global' ? (
        <LeaderboardTable rows={globalRows} currentUserId={userId} emptyMessage="No runners on the board yet." />
      ) : (
        <LeaderboardTable
          rows={friendRows}
          currentUserId={userId}
          onRemove={removeFriend}
          emptyMessage="Add friends above to see how you stack up."
        />
      )}
    </div>
  )
}

export default Leaderboard
