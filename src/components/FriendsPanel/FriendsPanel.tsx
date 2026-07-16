import { useState } from 'react'
import { Check, Search, X } from 'lucide-react'
import type { FriendshipRow, PlayerRow } from '../../hooks/useLeaderboard'

type Props = {
  players: PlayerRow[]
  friendships: FriendshipRow[]
  userId: string | null
  sendRequest: (displayName: string) => Promise<void>
  respondToRequest: (requesterId: string, accept: boolean) => Promise<void>
}

function FriendsPanel({ players, friendships, userId, sendRequest, respondToRequest }: Props) {
  const [query, setQuery] = useState('')
  const [pendingAction, setPendingAction] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)

  const friendIds = new Set(
    friendships
      .filter((f) => f.status === 'accepted')
      .map((f) => (f.requester_id === userId ? f.addressee_id : f.requester_id)),
  )
  const outgoingPendingIds = new Set(
    friendships.filter((f) => f.status === 'pending' && f.requester_id === userId).map((f) => f.addressee_id),
  )
  const incomingRequests = friendships.filter((f) => f.status === 'pending' && f.addressee_id === userId)

  const searchResults =
    query.trim().length > 0
      ? players
          .filter((p) => p.user_id !== userId && p.display_name?.toLowerCase().includes(query.trim().toLowerCase()))
          .slice(0, 8)
      : []

  async function handleAdd(displayName: string) {
    setError(null)
    setPendingAction(displayName)
    try {
      await sendRequest(displayName)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to send request')
    } finally {
      setPendingAction(null)
    }
  }

  async function handleRespond(requesterId: string, accept: boolean) {
    setPendingAction(requesterId)
    try {
      await respondToRequest(requesterId, accept)
    } finally {
      setPendingAction(null)
    }
  }

  return (
    <div className="friends-panel">
      <div className="friends-panel__search">
        <Search size={16} className="friends-panel__search-icon" />
        <input
          type="text"
          placeholder="Find a runner by name..."
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          className="friends-panel__search-input"
        />
      </div>

      {error && <p className="friends-panel__error">{error}</p>}

      {searchResults.length > 0 && (
        <ul className="friends-panel__results">
          {searchResults.map((p) => {
            const isFriend = friendIds.has(p.user_id)
            const isPending = outgoingPendingIds.has(p.user_id)
            return (
              <li key={p.user_id} className="friends-panel__result">
                <span className="friends-panel__result-name">{p.display_name}</span>
                <button
                  type="button"
                  className="friends-panel__add-btn"
                  disabled={isFriend || isPending || pendingAction === p.display_name}
                  onClick={() => p.display_name && handleAdd(p.display_name)}
                >
                  {isFriend ? 'Friends' : isPending ? 'Requested' : 'Add'}
                </button>
              </li>
            )
          })}
        </ul>
      )}

      {incomingRequests.length > 0 && (
        <div className="friends-panel__requests">
          <h3 className="friends-panel__requests-title">Friend requests</h3>
          <ul>
            {incomingRequests.map((req) => {
              const requester = players.find((p) => p.user_id === req.requester_id)
              return (
                <li key={req.id} className="friends-panel__request">
                  <span className="friends-panel__result-name">{requester?.display_name ?? 'Runner'}</span>
                  <div className="friends-panel__request-actions">
                    <button
                      type="button"
                      className="friends-panel__accept-btn"
                      disabled={pendingAction === req.requester_id}
                      onClick={() => handleRespond(req.requester_id, true)}
                      aria-label="Accept"
                    >
                      <Check size={14} />
                    </button>
                    <button
                      type="button"
                      className="friends-panel__decline-btn"
                      disabled={pendingAction === req.requester_id}
                      onClick={() => handleRespond(req.requester_id, false)}
                      aria-label="Decline"
                    >
                      <X size={14} />
                    </button>
                  </div>
                </li>
              )
            })}
          </ul>
        </div>
      )}
    </div>
  )
}

export default FriendsPanel
