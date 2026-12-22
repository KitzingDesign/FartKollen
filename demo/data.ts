import { startOfISOWeek, subDays } from 'date-fns'
import questTiersSql from '../db/migrations/005_quest_tiers.sql?raw'
import countriesSql from '../db/migrations/007_world_map_fix.sql?raw'
import bikeTiersSql from '../db/migrations/012_bike_achievements.sql?raw'
import bikeWeeklySql from '../db/migrations/013_sport_split_weekly_distance_club.sql?raw'
import {
  computeActivityXp,
  effortDistanceM,
  levelForXp,
  streakBonusXp,
  type Sport,
} from '../src/lib/gamification/xp'
import { applyStreakForRun, type StreakState } from '../src/lib/gamification/streaks'
import {
  evaluateCumulativeDistance,
  evaluateFinisher,
  evaluateSpeedster,
  evaluateWeeklyDistance,
  evaluateWeeklyRuns,
  type QuestCriteria,
} from '../src/lib/gamification/quests'

// Everything here is fictional. Achievements and countries are read from the
// real migrations, and XP/streaks/levels come from the app's own rules, so the
// numbers on screen always add up.

export const DEMO_USER_ID = 'demo-user'

// --- Catalogs, parsed from the seed SQL -------------------------------------

const unquote = (s: string) => s.replaceAll("''", "'")

const QUEST_ROW =
  /^\s*\('(\w+)', '(\w+)', '([^']+)', (\d+), '((?:[^']|'')+)', '((?:[^']|'')+)', '\w+', '(\{.*?\})', (\d+)(?:, '(run|ride)')?\)/gm

const questDefinitions = [questTiersSql, bikeTiersSql, bikeWeeklySql].flatMap((sql) =>
  [...sql.matchAll(QUEST_ROW)].map((m) => ({
    id: m[1],
    code: m[1],
    category: m[2],
    sub_category: m[3],
    tier_order: Number(m[4]),
    title: unquote(m[5]),
    description: unquote(m[6]),
    criteria: JSON.parse(m[7]) as QuestCriteria,
    xp_reward: Number(m[8]),
    sport: (m[9] ?? 'run') as Sport,
    active: true,
  })),
)

const COUNTRY_ROW = /^\s*\((null|'\d+'), '(\w+)', '((?:[^']|'')+)', ([\d.]+)\)/gm

const countries = [...countriesSql.matchAll(COUNTRY_ROW)].map((m) => ({
  iso_numeric: m[1] === 'null' ? null : m[1].slice(1, -1),
  kind: m[2],
  name: unquote(m[3]),
  length_km: Number(m[4]),
}))

// --- Activities: ~9 months of training, ending today ------------------------

// Fixed seed, so every reload shows the same history.
let seed = 42
function random(min: number, max: number) {
  seed = (seed * 16807) % 2147483647
  return min + (seed / 2147483647) * (max - min)
}

type Workout = { sport: Sport; name: string; km: [number, number]; secPerKm: [number, number] }

const WORKOUTS: Workout[] = [
  { sport: 'run', name: 'Easy Morning Run', km: [6, 9], secPerKm: [325, 350] },
  { sport: 'ride', name: 'Lunch Ride', km: [24, 38], secPerKm: [125, 140] },
  { sport: 'run', name: 'Tempo Intervals', km: [8, 9.8], secPerKm: [275, 295] },
  { sport: 'run', name: 'Parkrun', km: [5, 5.2], secPerKm: [256, 280] },
  { sport: 'ride', name: 'Coastal Gravel Loop', km: [42, 65], secPerKm: [120, 135] },
  { sport: 'run', name: 'Sunday Long Run', km: [14, 19], secPerKm: [320, 340] },
  { sport: 'run', name: 'Forest Trail Run', km: [7, 10], secPerKm: [330, 360] },
]

const HISTORY_DAYS = 270
const STREAK_DAYS = 12

const RACES: Record<number, { sport: Sport; name: string; km: number; secPerKm: number }> = {
  38: { sport: 'run', name: 'Autumn Half Marathon', km: 21.2, secPerKm: 312 },
  75: { sport: 'ride', name: 'Metric Century', km: 102.4, secPerKm: 124 },
  96: { sport: 'run', name: 'City 10K', km: 10.1, secPerKm: 279 },
}

const today = new Date()

const activities = Array.from({ length: HISTORY_DAYS }, (_, i) => HISTORY_DAYS - 1 - i).flatMap((daysAgo) => {
  const workout = WORKOUTS[daysAgo % WORKOUTS.length]
  const race = RACES[daysAgo]
  const km = random(...workout.km)
  const secPerKm = random(...workout.secPerKm)
  const isRestDay = random(0, 1) < 0.35
  // An unbroken run of days leading up to today, preceded by a day off.
  if (!race && (daysAgo === STREAK_DAYS || (daysAgo > STREAK_DAYS && isRestDay))) return []

  const { sport, name } = race ?? workout
  const distance_m = Math.round((race?.km ?? km) * 1000)
  const pace = race?.secPerKm ?? secPerKm
  const start = subDays(today, daysAgo)
  // Today's workout must not be in the future, whatever time the demo runs.
  if (daysAgo > 0) start.setHours(7, 15, 0, 0)

  return [
    {
      id: `activity-${daysAgo}`,
      user_id: DEMO_USER_ID,
      name,
      sport,
      distance_m,
      moving_time_s: Math.round((distance_m / 1000) * pace),
      avg_pace_s_per_km: pace,
      start_date: start.toISOString(),
    },
  ]
})

// --- XP, streaks and completed achievements ---------------------------------

const SENTINEL_PERIOD = '1970-01-01'
// Same expression as useQuests, so the current week's keys match.
const weekKey = (date: Date) => startOfISOWeek(date).toISOString().slice(0, 10)

let totalXp = 0
let totalDistanceM = 0
let streak: StreakState = { currentStreak: 0, longestStreak: 0, lastRunDate: null }
const lifetimeKm: Record<Sport, number> = { run: 0, ride: 0 }
const weekTotals = new Map<string, { count: number; km: number }>()
const completed = new Map<string, { quest_id: string; period_start: string; completed_at: string }>()

for (const a of activities) {
  const km = a.distance_m / 1000
  streak = applyStreakForRun(streak, a.start_date.slice(0, 10))
  totalXp += computeActivityXp(a.distance_m, a.avg_pace_s_per_km, a.sport) + streakBonusXp(streak.currentStreak)
  totalDistanceM += effortDistanceM(a.distance_m, a.sport)
  lifetimeKm[a.sport] += km

  const week = weekKey(new Date(a.start_date))
  const totals = weekTotals.get(`${a.sport}:${week}`) ?? { count: 0, km: 0 }
  totals.count += 1
  totals.km += km
  weekTotals.set(`${a.sport}:${week}`, totals)

  for (const quest of questDefinitions) {
    if (quest.sport !== a.sport) continue
    const period_start = quest.category === 'weekly_consistency' ? week : SENTINEL_PERIOD
    const key = `${quest.id}:${period_start}`
    if (completed.has(key) || !isComplete(quest.criteria, km, a.moving_time_s, totals, lifetimeKm[a.sport])) continue
    completed.set(key, { quest_id: quest.id, period_start, completed_at: a.start_date })
    totalXp += quest.xp_reward
  }
}

function isComplete(
  criteria: QuestCriteria,
  km: number,
  movingTimeS: number,
  week: { count: number; km: number },
  lifetime: number,
): boolean {
  switch (criteria.kind) {
    case 'finisher':
      return evaluateFinisher(criteria, km)
    case 'speedster':
      return evaluateSpeedster(criteria, km, movingTimeS)
    case 'weekly_runs':
      return evaluateWeeklyRuns(criteria, week.count)
    case 'weekly_distance':
      return evaluateWeeklyDistance(criteria, week.km)
    case 'cumulative_distance':
      return evaluateCumulativeDistance(criteria, lifetime)
  }
}

const player = {
  user_id: DEMO_USER_ID,
  display_name: 'Alex Berg',
  level: levelForXp(totalXp),
  total_xp: totalXp,
  total_distance_m: totalDistanceM,
  current_streak: streak.currentStreak,
  longest_streak: streak.longestStreak,
}

// --- Other players ----------------------------------------------------------

// Scaled off the demo user so the ranking stays close: [name, xp, run, ride, streak]
const RIVALS: [string, number, number, number, number][] = [
  ['Maja Lind', 1.14, 1.21, 0.62, 21],
  ['Oskar Nyström', 1.05, 0.74, 1.48, 9],
  ['Priya Raman', 0.93, 1.08, 0.31, 6],
  ['Tom Becker', 0.81, 0.52, 1.17, 4],
  ['Elin Sandberg', 0.66, 0.83, 0.2, 8],
  ['Noah Dubois', 0.49, 0.41, 0.55, 2],
  ['Sara Holm', 0.34, 0.44, 0, 3],
  ['Leo Costa', 0.18, 0.12, 0.29, 0],
]

const rivals = RIVALS.map(([display_name, xp, run, ride, current_streak], i) => {
  const total_xp = Math.round(totalXp * xp)
  const runM = Math.round(lifetimeKm.run * run * 1000)
  const rideM = Math.round(lifetimeKm.ride * ride * 1000)
  return {
    user_id: `rival-${i + 1}`,
    display_name,
    level: levelForXp(total_xp),
    total_xp,
    total_distance_m: effortDistanceM(runM, 'run') + effortDistanceM(rideM, 'ride'),
    current_streak,
    sportDistance: { run: runM, ride: rideM },
  }
})

export function sportLeaderboard(sport: Sport) {
  return [
    { user_id: DEMO_USER_ID, display_name: player.display_name, distance_m: Math.round(lifetimeKm[sport] * 1000) },
    ...rivals.map((r) => ({ user_id: r.user_id, display_name: r.display_name, distance_m: r.sportDistance[sport] })),
  ]
    .filter((row) => row.distance_m > 0)
    .sort((a, b) => b.distance_m - a.distance_m)
}

export type Friendship = {
  id: string
  requester_id: string
  addressee_id: string
  status: 'pending' | 'accepted'
}

export const friendships: Friendship[] = [
  { id: 'friendship-1', requester_id: DEMO_USER_ID, addressee_id: 'rival-1', status: 'accepted' },
  { id: 'friendship-2', requester_id: 'rival-3', addressee_id: DEMO_USER_ID, status: 'accepted' },
  { id: 'friendship-3', requester_id: DEMO_USER_ID, addressee_id: 'rival-5', status: 'accepted' },
  { id: 'friendship-4', requester_id: 'rival-2', addressee_id: DEMO_USER_ID, status: 'pending' },
]

export const tables: Record<string, Record<string, unknown>[]> = {
  activities,
  countries,
  friendships,
  leaderboard: [player, ...rivals],
  player_state: [player],
  quest_definitions: questDefinitions,
  strava_connections: [{ strava_athlete_id: 12345678, connected_at: activities[0].start_date }],
  user_quests: [...completed.values()],
}
