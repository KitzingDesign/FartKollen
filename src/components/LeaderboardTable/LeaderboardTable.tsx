import { UserMinus } from 'lucide-react'
import type { PlayerRow } from '../../hooks/useLeaderboard'

type RankedRow = PlayerRow & { rank: number }

type Props = {
  rows: RankedRow[]
  currentUserId: string | null
  onRemove?: (userId: string) => void
  emptyMessage: string
  embedded?: boolean
}

function LeaderboardTable({ rows, currentUserId, onRemove, emptyMessage, embedded }: Props) {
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
              {row.display_name ?? 'Runner'}
              {isSelf && <span className="leaderboard-table__you">You</span>}
            </span>
            <span className="leaderboard-table__level">Lvl {row.level}</span>
            <span className="leaderboard-table__xp">{row.total_xp.toLocaleString()} XP</span>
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
