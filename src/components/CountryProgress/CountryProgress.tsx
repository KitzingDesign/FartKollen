import { useEffect, useState } from 'react'
import { Check, ChevronDown, ChevronUp } from 'lucide-react'
import { supabase } from '../../lib/supabaseClient'
import { useCountUp } from '../../hooks/useCountUp'

type CountryRow = {
  name: string
  length_km: number
}

const CLOSEST_COUNT = 5

function CountryProgress({ totalDistanceM }: { totalDistanceM: number }) {
  const [countries, setCountries] = useState<CountryRow[]>([])
  const [loading, setLoading] = useState(true)
  const [showUpcoming, setShowUpcoming] = useState(false)
  const [showConquered, setShowConquered] = useState(false)
  const totalDistanceKm = totalDistanceM / 1000
  const animatedTenths = useCountUp(Math.round(totalDistanceKm * 10))

  useEffect(() => {
    let cancelled = false

    async function load() {
      const { data } = await supabase
        .from('countries')
        .select('name, length_km')
        .order('length_km', { ascending: true })

      if (!cancelled) {
        setCountries(data ?? [])
        setLoading(false)
      }
    }

    load()
    return () => {
      cancelled = true
    }
  }, [])

  if (loading) return <p>Loading countries...</p>
  if (countries.length === 0) return <p>Country list not configured yet.</p>

  const completed = countries.filter((c) => totalDistanceKm >= c.length_km)
  const upcoming = countries.filter((c) => totalDistanceKm < c.length_km)
  const next = upcoming[0] ?? null
  const closest = upcoming.slice(0, CLOSEST_COUNT)

  return (
    <div className="country-progress">
      <p className="country-progress__summary">
        <span className="country-progress__summary-value">{(animatedTenths / 10).toFixed(1)} km</span> covered
        &middot; {completed.length} {completed.length === 1 ? 'country' : 'countries'} conquered
      </p>

      {next && (
        <div className="country-progress__next">
          <div className="country-progress__next-header">
            <h3 className="country-progress__next-title">Next up</h3>
            {upcoming.length > 1 && (
              <button type="button" className="country-progress__toggle" onClick={() => setShowUpcoming((v) => !v)}>
                {showUpcoming ? 'Show less' : 'View more'}
                {showUpcoming ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
              </button>
            )}
          </div>

          {(showUpcoming ? closest : [next]).map((c) => (
            <div key={c.name} className="country-progress__next-row">
              <div className="country-progress__next-label">
                {c.name} ({c.length_km} km)
              </div>
              <div className="country-progress__track">
                <div
                  className="country-progress__fill"
                  style={{ width: `${Math.min(100, (totalDistanceKm / c.length_km) * 100)}%` }}
                />
              </div>
              <div className="country-progress__next-sublabel">
                {Math.max(0, c.length_km - totalDistanceKm).toFixed(1)} km to go
              </div>
            </div>
          ))}
        </div>
      )}

      {completed.length > 0 && (
        <div className="country-progress__conquered">
          <div className="country-progress__next-header">
            <h3 className="country-progress__next-title">
              Conquered <span className="country-progress__count-badge">{completed.length}</span>
            </h3>
            <button type="button" className="country-progress__toggle" onClick={() => setShowConquered((v) => !v)}>
              {showConquered ? 'Show less' : 'View all'}
              {showConquered ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
            </button>
          </div>

          {showConquered && (
            <ul className="country-progress__list">
              {[...completed].reverse().map((c) => (
                <li key={c.name} className="country-progress__list-item">
                  <span className="country-progress__list-check">
                    <Check size={12} strokeWidth={4} />
                  </span>
                  <span className="country-progress__list-name">{c.name}</span>
                  <span className="country-progress__list-length">{c.length_km} km</span>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </div>
  )
}

export default CountryProgress
