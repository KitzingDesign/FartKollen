import { usePlayerState } from '../hooks/usePlayerState'
import WorldMap from '../components/WorldMap/WorldMap'
import CountryProgress from '../components/CountryProgress/CountryProgress'
import PageHeader from '../components/PageHeader/PageHeader'
import RunnerMascot from '../components/RunnerMascot/RunnerMascot'

function Journey() {
  const { playerState, loading } = usePlayerState()

  if (loading) return <p>Loading...</p>

  return (
    <div>
      <PageHeader breadcrumb="The Long Haul" title="Journey" />
      {playerState ? (
        <>
          <WorldMap totalDistanceM={playerState.total_distance_m} />
          <CountryProgress totalDistanceM={playerState.total_distance_m} />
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
