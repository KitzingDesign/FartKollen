import { useEffect, useState } from 'react'
import { ComposableMap, Geographies, Geography, ZoomableGroup } from 'react-simple-maps'
import { Maximize2, ZoomIn, ZoomOut } from 'lucide-react'
import countries50m from 'world-atlas/countries-50m.json'
import { supabase } from '../../lib/supabaseClient'

type CountryRow = {
  iso_numeric: string | null
  name: string
  length_km: number
}

type MapGeography = {
  rsmKey: string
  id?: string
  properties: { name: string }
}

type TooltipState = {
  x: number
  y: number
  name: string
  lengthKm: number
  conquered: boolean
  remainingKm: number
}

const MIN_ZOOM = 1
const MAX_ZOOM = 8

function WorldMap({ totalDistanceM }: { totalDistanceM: number }) {
  const [countries, setCountries] = useState<CountryRow[]>([])
  const [tooltip, setTooltip] = useState<TooltipState | null>(null)
  const [position, setPosition] = useState<{ coordinates: [number, number]; zoom: number }>({
    coordinates: [0, 0],
    zoom: 1,
  })
  const totalDistanceKm = totalDistanceM / 1000

  useEffect(() => {
    let cancelled = false

    async function load() {
      const { data } = await supabase.from('countries').select('iso_numeric, name, length_km').eq('kind', 'country')

      if (!cancelled) setCountries(data ?? [])
    }

    load()
    return () => {
      cancelled = true
    }
  }, [])

  const byIso = new Map(countries.filter((c) => c.iso_numeric).map((c) => [c.iso_numeric as string, c]))
  const byName = new Map(countries.map((c) => [c.name, c]))

  function lookup(geo: MapGeography): CountryRow | null {
    if (geo.id && byIso.has(geo.id)) return byIso.get(geo.id) ?? null
    return byName.get(geo.properties.name) ?? null
  }

  function zoomIn() {
    setPosition((pos) => ({ ...pos, zoom: Math.min(MAX_ZOOM, pos.zoom * 1.5) }))
  }

  function zoomOut() {
    setPosition((pos) => ({ ...pos, zoom: Math.max(MIN_ZOOM, pos.zoom / 1.5) }))
  }

  function resetView() {
    setPosition({ coordinates: [0, 0], zoom: 1 })
  }

  return (
    <div className="world-map">
      <div className="world-map__controls">
        <button type="button" className="world-map__control" onClick={zoomIn} aria-label="Zoom in">
          <ZoomIn size={16} />
        </button>
        <button type="button" className="world-map__control" onClick={zoomOut} aria-label="Zoom out">
          <ZoomOut size={16} />
        </button>
        <button type="button" className="world-map__control" onClick={resetView} aria-label="Reset view">
          <Maximize2 size={16} />
        </button>
      </div>

      <ComposableMap projection="geoNaturalEarth1" width={800} height={450} className="world-map__svg">
        <ZoomableGroup
          center={position.coordinates}
          zoom={position.zoom}
          minZoom={MIN_ZOOM}
          maxZoom={MAX_ZOOM}
          onMoveEnd={(pos) => setPosition(pos)}
        >
          <Geographies geography={countries50m}>
            {({ geographies }: { geographies: MapGeography[] }) =>
              geographies.map((geo) => {
                const country = lookup(geo)
                const conquered = country ? totalDistanceKm >= country.length_km : false

                function showTooltip(rect: DOMRect) {
                  if (!country) return
                  // Clamped so tapping a country near the left/right edge of
                  // a narrow phone screen doesn't push the tooltip off-screen.
                  const TOOLTIP_HALF_WIDTH = 100
                  const x = Math.min(
                    Math.max(rect.left + rect.width / 2, TOOLTIP_HALF_WIDTH + 8),
                    window.innerWidth - TOOLTIP_HALF_WIDTH - 8,
                  )
                  setTooltip({
                    x,
                    y: rect.top,
                    name: country.name,
                    lengthKm: country.length_km,
                    conquered,
                    remainingKm: Math.max(0, country.length_km - totalDistanceKm),
                  })
                }

                return (
                  <Geography
                    key={geo.rsmKey}
                    geography={geo}
                    className={`world-map__country${conquered ? ' world-map__country--conquered' : ''}`}
                    onMouseEnter={(event) => showTooltip(event.currentTarget.getBoundingClientRect())}
                    onMouseLeave={() => setTooltip(null)}
                    onClick={(event) => {
                      // Hover never fires on touch devices — tap to show,
                      // tap the same country again to dismiss.
                      if (tooltip?.name === country?.name) {
                        setTooltip(null)
                      } else {
                        showTooltip(event.currentTarget.getBoundingClientRect())
                      }
                    }}
                  />
                )
              })
            }
          </Geographies>
        </ZoomableGroup>
      </ComposableMap>

      {tooltip && (
        <div className="world-map__tooltip" style={{ left: tooltip.x, top: tooltip.y }}>
          <div className="world-map__tooltip-name">{tooltip.name}</div>
          <div className="world-map__tooltip-length">{tooltip.lengthKm.toLocaleString()} km</div>
          <div className="world-map__tooltip-status">
            {tooltip.conquered ? 'Conquered' : `${tooltip.remainingKm.toLocaleString()} km to go`}
          </div>
        </div>
      )}
    </div>
  )
}

export default WorldMap
