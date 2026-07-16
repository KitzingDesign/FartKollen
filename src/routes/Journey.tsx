import { usePlayerState } from '../hooks/usePlayerState'
import { useSportDistance } from '../hooks/useSportDistance'
import { useSportView } from '../hooks/useSportView'
import WorldMap from '../components/WorldMap/WorldMap'
import CountryProgress from '../components/CountryProgress/CountryProgress'
import PageHeader from '../components/PageHeader/PageHeader'
import RunnerMascot from '../components/RunnerMascot/RunnerMascot'

function Journey() {
  const { playerState, loading } = usePlayerState()
  const { sportView } = useSportView()
  const { totals, loading: distanceLoading } = useSportDistance()

  if (loading) return <p>Loading...</p>

  return (
    <div>
      <PageHeader breadcrumb="The Long Haul" title="Journey" />
      {playerState ? (
        <>
          {!distanceLoading && (
            <>
              <WorldMap totalDistanceM={totals[sportView]} />
              <CountryProgress totalDistanceM={totals[sportView]} />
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
