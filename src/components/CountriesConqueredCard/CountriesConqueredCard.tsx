import { useEffect, useState } from 'react'
import { supabase } from '../../lib/supabaseClient'
import { useCountUp } from '../../hooks/useCountUp'

type CountryRow = {
  name: string
  length_km: number
}

// Ring meter: a single ratio (conquered / total countries) against a limit,
// same conic-gradient technique as LevelRing so every progress ring in the
// app reads as one family. The hole carries the hero number per the dataviz
// figure spec — exactly one focal number, everything else recedes to it.
function CountriesConqueredCard({ totalDistanceM }: { totalDistanceM: number }) {
  const [countries, setCountries] = useState<CountryRow[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let cancelled = false

    async function load() {
      const { data } = await supabase.from('countries').select('name, length_km')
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

  const totalDistanceKm = totalDistanceM / 1000
  const conquered = countries.filter((c) => totalDistanceKm >= c.length_km).length
  const total = countries.length
  const pct = total > 0 ? Math.round((conquered / total) * 100) : 0
  const animatedConquered = useCountUp(conquered)

  if (loading || total === 0) return null

  return (
    <div className="countries-ring-card">
      <h3 className="countries-ring-card__eyebrow">Countries Conquered</h3>
      <div
        className="countries-ring-card__ring"
        style={{ background: `conic-gradient(var(--primary-fill) ${pct}%, var(--surface-2) ${pct}%)` }}
      >
        <div className="countries-ring-card__hole">
          <span className="countries-ring-card__value">{animatedConquered}</span>
          <span className="countries-ring-card__of">of {total}</span>
        </div>
      </div>
    </div>
  )
}

export default CountriesConqueredCard
