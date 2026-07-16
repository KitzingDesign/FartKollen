import { useState } from 'react'
import { Award, ChevronDown, ChevronUp, Lock, Sparkles } from 'lucide-react'
import type { QuestLadder } from '../../hooks/useQuests'

function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString()
}

function AchievementCard({ ladder }: { ladder: QuestLadder }) {
  const [expanded, setExpanded] = useState(false)
  const latestCompleted = ladder.completedTiers[ladder.completedTiers.length - 1] ?? null
  const canExpand = ladder.completedTiers.length > 0 || ladder.lockedTiers.length > 0

  return (
    <div className="achievement-card">
      <div className="achievement-card__header">
        <h3 className="achievement-card__title">{ladder.subCategory}</h3>
        {canExpand && (
          <button type="button" className="achievement-card__toggle" onClick={() => setExpanded((v) => !v)}>
            {expanded ? 'Show less' : 'Show all'}
            {expanded ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
          </button>
        )}
      </div>

      {!expanded && (
        <>
          {latestCompleted && (
            <div className="achievement-card__row">
              <span className="achievement-card__badge achievement-card__badge--earned">
                <Award size={18} />
              </span>
              <div className="achievement-card__row-body">
                <div className="achievement-card__label">Latest achievement</div>
                <div className="achievement-card__value">{latestCompleted.title}</div>
                {latestCompleted.description && (
                  <div className="achievement-card__requirement">{latestCompleted.description}</div>
                )}
              </div>
              <div className="achievement-card__date">Achieved {formatDate(latestCompleted.completedAt)}</div>
            </div>
          )}

          {ladder.nextTier && (
            <div className="achievement-card__row achievement-card__row--next">
              <span className="achievement-card__badge">
                <Lock size={16} />
              </span>
              <div className="achievement-card__row-body">
                <div className="achievement-card__label">Next up</div>
                <div className="achievement-card__value">
                  {ladder.nextTier.title} &middot; {ladder.nextTier.xpReward} XP
                </div>
                {ladder.nextTier.description && (
                  <div className="achievement-card__requirement">{ladder.nextTier.description}</div>
                )}
                <div className="achievement-card__track">
                  <div
                    className="achievement-card__fill"
                    style={{ width: `${Math.round(ladder.nextTier.progress * 100)}%` }}
                  />
                </div>
                <div className="achievement-card__sublabel">{ladder.nextTier.progressLabel}</div>
              </div>
            </div>
          )}

          {!latestCompleted && !ladder.nextTier && <p className="achievement-card__empty">Nothing here yet.</p>}
        </>
      )}

      {expanded && (
        <div className="achievement-card__full-list">
          {ladder.completedTiers.map((tier) => (
            <div key={tier.id} className="achievement-card__row">
              <span className="achievement-card__badge achievement-card__badge--earned">
                <Sparkles size={16} />
              </span>
              <div className="achievement-card__row-body">
                <div className="achievement-card__value">{tier.title}</div>
                {tier.description && <div className="achievement-card__requirement">{tier.description}</div>}
              </div>
              <div className="achievement-card__date">Achieved {formatDate(tier.completedAt)}</div>
            </div>
          ))}

          {ladder.nextTier && (
            <div className="achievement-card__row achievement-card__row--next">
              <span className="achievement-card__badge">
                <Lock size={16} />
              </span>
              <div className="achievement-card__row-body">
                <div className="achievement-card__value">
                  {ladder.nextTier.title} &middot; {ladder.nextTier.xpReward} XP
                </div>
                {ladder.nextTier.description && (
                  <div className="achievement-card__requirement">{ladder.nextTier.description}</div>
                )}
                <div className="achievement-card__track">
                  <div
                    className="achievement-card__fill"
                    style={{ width: `${Math.round(ladder.nextTier.progress * 100)}%` }}
                  />
                </div>
                <div className="achievement-card__sublabel">{ladder.nextTier.progressLabel}</div>
              </div>
            </div>
          )}

          {ladder.lockedTiers.map((tier) => (
            <div key={tier.id} className="achievement-card__row achievement-card__row--locked">
              <span className="achievement-card__badge">
                <Lock size={14} />
              </span>
              <div className="achievement-card__row-body">
                <div className="achievement-card__value">
                  {tier.title} &middot; {tier.xpReward} XP
                </div>
                {tier.description && <div className="achievement-card__requirement">{tier.description}</div>}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

export default AchievementCard
