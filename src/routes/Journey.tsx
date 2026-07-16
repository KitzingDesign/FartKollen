import { useState } from 'react'
import { usePlayerState } from '../hooks/usePlayerState'
import { useSportDistance } from '../hooks/useSportDistance'
import WorldMap from '../components/WorldMap/WorldMap'
import CountryProgress from '../components/CountryProgress/CountryProgress'
import PageHeader from '../components/PageHeader/PageHeader'
import RunnerMascot from '../components/RunnerMascot/RunnerMascot'
import SportToggle from '../components/SportToggle/SportToggle'
import type { SportFilter } from '../lib/gamification/xp'

function Journey() {
  const { playerState, loading } = usePlayerState()
  const [filter, setFilter] = useState<SportFilter>('all')
  const { totals, loading: distanceLoading } = useSportDistance()

  if (loading) return <p>Loading...</p>

  return (
    <div>
      <PageHeader breadcrumb="The Long Haul" title="Journey" />
      {playerState ? (
        <>
          <SportToggle value={filter} onChange={setFilter} />
          {!distanceLoading && (
            <>
              <WorldMap totalDistanceM={totals[filter]} />
              <CountryProgress totalDistanceM={totals[filter]} />
            </>
          )}
        </>
      ) : (
        <div className="empty-state">
          <RunnerMascot size={56} />
          <p>Connect Strava and sync a run to hit the road.</p>
        </div>
      )}
    </div>
  )
}

export default Journey
