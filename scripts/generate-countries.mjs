// One-off generator: computes each country's approximate "greatest length"
// (max great-circle distance between any two of its boundary vertices)
// directly from real Natural Earth boundary data, instead of relying on
// recalled/estimated "commonly-cited length" facts — the only way to get
// honest figures for all ~190 countries rather than just a hand-picked
// sample. Run manually with `node scripts/generate-countries.mjs`; not
// invoked by the app itself. Prints tab-separated `iso\tname\tkm` rows,
// sorted ascending, plus a summary count on stderr.
import { readFileSync } from 'node:fs'
import { feature } from 'topojson-client'

const EARTH_RADIUS_KM = 6371

function toRad(deg) {
  return (deg * Math.PI) / 180
}

function haversineKm([lon1, lat1], [lon2, lat2]) {
  const dLat = toRad(lat2 - lat1)
  const dLon = toRad(lon2 - lon1)
  const a =
    Math.sin(dLat / 2) ** 2 + Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) ** 2
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a))
  return EARTH_RADIUS_KM * c
}

function ringPointCount(polygon) {
  return polygon[0]?.length ?? 0
}

function ringCentroid(polygon) {
  const ring = polygon[0]
  let lon = 0
  let lat = 0
  for (const [x, y] of ring) {
    lon += x
    lat += y
  }
  return [lon / ring.length, lat / ring.length]
}

// For MultiPolygon countries, small remote territories (e.g. the
// Netherlands' Caribbean special municipalities, France's Pacific
// holdings, Chile's Easter Island) would otherwise dominate the "greatest
// length" figure — mainland-to-remote-territory distance, nothing like the
// country's intuitive length. A polygon part is dropped only if it's BOTH
// small (under 15% of the largest part's point count) AND far (centroid
// over 1500km from the largest part's centroid) — small-but-nearby parts
// (river delta islands, etc.) and large-but-distant parts (a real second
// landmass) both stay. Genuine multi-island nations (Indonesia, Kiribati,
// the Philippines) are unaffected since none of their islands are small
// relative to their own largest one.
function extractPoints(geometry) {
  if (geometry.type === 'Polygon') {
    const points = []
    for (const ring of geometry.coordinates) points.push(...ring)
    return points
  }

  if (geometry.type === 'MultiPolygon') {
    const polygons = geometry.coordinates
    const main = polygons.reduce((a, b) => (ringPointCount(a) > ringPointCount(b) ? a : b))
    const maxCount = ringPointCount(main)
    const mainCentroid = ringCentroid(main)

    const points = []
    for (const polygon of polygons) {
      const isSmall = ringPointCount(polygon) < maxCount * 0.15
      const isFar = polygon !== main && haversineKm(mainCentroid, ringCentroid(polygon)) > 1500
      if (isSmall && isFar) continue
      for (const ring of polygon) points.push(...ring)
    }
    return points
  }

  return []
}

function maxExtentKm(geometry) {
  const points = extractPoints(geometry)
  const cap = 600
  const sampled = points.length > cap ? points.filter((_, i) => i % Math.ceil(points.length / cap) === 0) : points

  let max = 0
  for (let i = 0; i < sampled.length; i++) {
    for (let j = i + 1; j < sampled.length; j++) {
      const d = haversineKm(sampled[i], sampled[j])
      if (d > max) max = d
    }
  }
  return max
}

// Not sovereign countries — a continent, an uninhabited overseas
// territory, and uncontroversial dependencies of another UN member state
// (no active dispute about their status, unlike Western Sahara, Kosovo,
// Taiwan, Somaliland, or N. Cyprus, which are left as-is rather than
// adjudicated here).
const EXCLUDED_NAMES = new Set([
  'Antarctica',
  'Fr. S. Antarctic Lands',
  'Puerto Rico',
  'Falkland Is.',
  'New Caledonia',
  'Greenland',
  // The 50m resolution surfaces many more small territories than 110m did.
  // Every name below is an uncontroversial non-sovereign dependency of a UN
  // member state (checked individually — some names look similar to real
  // sovereign Caribbean/Pacific nations, e.g. Saint Lucia and St. Kitts and
  // Nevis are genuine UN members and are deliberately NOT in this list).
  'Pitcairn Is.',
  'Norfolk Island',
  'Guernsey',
  'Cook Is.',
  'Sint Maarten',
  'Montserrat',
  'Jersey',
  'Niue',
  'Anguilla',
  'Bermuda',
  'Aruba',
  'American Samoa',
  'St. Pierre and Miquelon',
  'Guam',
  'Isle of Man',
  'British Virgin Is.',
  'Hong Kong',
  'Turks and Caicos Is.',
  'U.S. Virgin Is.',
  'Cayman Is.',
  'Wallis and Futuna Is.',
  'N. Mariana Is.',
  'Saint Helena',
  'Fr. Polynesia',
])

const worldData = JSON.parse(readFileSync('node_modules/world-atlas/countries-50m.json', 'utf-8'))
const geojson = feature(worldData, worldData.objects.countries)

const rows = geojson.features
  .map((f) => ({ iso: f.id, name: f.properties.name, km: Math.round(maxExtentKm(f.geometry)) }))
  .filter((r) => r.km > 0 && !EXCLUDED_NAMES.has(r.name))
  .sort((a, b) => a.km - b.km)

for (const r of rows) {
  // A handful of partially-recognized territories (Kosovo, N. Cyprus,
  // Somaliland) have no official ISO 3166-1 numeric code in this dataset —
  // output an empty iso field for those rather than the literal string
  // "undefined"; the app falls back to matching them by name.
  const iso = r.iso === undefined || r.iso === null ? '' : r.iso
  console.log(`${iso}\t${r.name}\t${r.km}`)
}
console.error(`\nTotal countries: ${rows.length}`)
