import type { ReactNode } from 'react'
import { UserMinus } from 'lucide-react'
import type { PlayerRow, SportPlayerRow } from '../../hooks/useLeaderboard'

export function renderXpStats(row: PlayerRow) {
  return (
    <>
      <span className="leaderboard-table__level">Lvl {row.level}</span>
      <span className="leaderboard-table__xp">{row.total_xp.toLocaleString()} XP</span>
    </>
  )
}

export function renderDistanceStats(row: SportPlayerRow) {
  return <span className="leaderboard-table__xp">{(row.distance_m / 1000).toFixed(1)} km</span>
}

type RankedRow = { user_id: string; display_name: string | null; rank: number }

export type RankedPlayerRow = PlayerRow & { rank: number }
export type RankedSportRow = SportPlayerRow & { rank: number }

type Props<T extends RankedRow> = {
  rows: T[]
  currentUserId: string | null
  renderStats: (row: T) => ReactNode
  onRemove?: (userId: string) => void
  emptyMessage: string
  embedded?: boolean
}

function LeaderboardTable<T extends RankedRow>({
  rows,
  currentUserId,
  renderStats,
  onRemove,
  emptyMessage,
  embedded,
}: Props<T>) {
  if (rows.length === 0) {
    return <p className="leaderboard-table__empty">{emptyMessage}</p>
  }

  return (
    <ul className={`leaderboard-table${embedded ? ' leaderboard-table--embedded' : ''}`}>
      {rows.map((row) => {
        const isSelf = row.user_id === currentUserId
        return (
          <li
            key={row.user_id}
            className={`leaderboard-table__row${isSelf ? ' leaderboard-table__row--self' : ''}`}
          >
            <span className="leaderboard-table__rank">#{row.rank}</span>
            <span className="leaderboard-table__name">
              <span className="leaderboard-table__name-text">{row.display_name ?? 'Runner'}</span>
              {isSelf && <span className="leaderboard-table__you">You</span>}
            </span>
            {renderStats(row)}
            {onRemove && !isSelf && (
              <button
                type="button"
                className="leaderboard-table__remove"
                onClick={() => onRemove(row.user_id)}
                aria-label={`Remove ${row.display_name ?? 'runner'} as a friend`}
              >
                <UserMinus size={14} />
              </button>
            )}
          </li>
        )
      })}
    </ul>
  )
}

export default LeaderboardTable
