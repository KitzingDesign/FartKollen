export type Sport = 'run' | 'ride'
export type SportFilter = 'all' | Sport

const XP_PER_KM = 10
const STREAK_BONUS_PER_DAY = 5
const STREAK_BONUS_CAP = 50

// A bike km covers much more ground for the same effort as a run km, so it's
// worth less toward XP, total distance, and country-conquering progress —
// applied once here and reused everywhere those systems touch distance, so
// "effort-equivalent km" stays a single consistent currency across the app.
const EFFORT_MULTIPLIER: Record<Sport, number> = {
  run: 1,
  ride: 0.3,
}

export function effortDistanceM(distanceM: number, sport: Sport): number {
  return distanceM * EFFORT_MULTIPLIER[sport]
}

// Sorted fastest-requirement-first; first tier the pace beats wins.
// Running-specific — bike pace isn't a comparable achievement metric, so
// rides don't earn a pace bonus.
const PACE_BONUS_TIERS = [
  { maxPaceSecPerKm: 5 * 60, bonusXp: 20 }, // sub-5:00/km
  { maxPaceSecPerKm: 6 * 60, bonusXp: 10 }, // sub-6:00/km
]

export function computeActivityXp(distanceM: number, avgPaceSecPerKm: number | null, sport: Sport): number {
  const baseXp = Math.floor((effortDistanceM(distanceM, sport) / 1000) * XP_PER_KM)
  const paceBonus =
    sport === 'run' && avgPaceSecPerKm
      ? (PACE_BONUS_TIERS.find((tier) => avgPaceSecPerKm <= tier.maxPaceSecPerKm)?.bonusXp ?? 0)
      : 0
  return baseXp + paceBonus
}

export function streakBonusXp(currentStreak: number): number {
  return Math.min(currentStreak * STREAK_BONUS_PER_DAY, STREAK_BONUS_CAP)
}

// Cumulative XP required to complete level N (xpForThisLevel(N) = 100*N,
// running sum). A player is "at level N" once they've cleared level N-1's
// requirement but not yet level N's.
export function cumulativeXpForLevel(level: number): number {
  if (level <= 0) return 0
  return (100 * level * (level + 1)) / 2
}

export function levelForXp(totalXp: number): number {
  let level = 1
  while (totalXp >= cumulativeXpForLevel(level)) {
    level += 1
  }
  return level
}
