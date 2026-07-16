import { endOfISOWeek } from 'date-fns'
import { supabaseAdmin } from './supabaseAdmin'
import { effortDistanceM, type Sport } from '../../src/lib/gamification/xp'
import {
  evaluateFinisher,
  evaluateSpeedster,
  evaluateWeeklyRuns,
  evaluateWeeklyDistance,
  evaluateCumulativeDistance,
  syntheticDistanceClubTiersCrossed,
  type FinisherCriteria,
  type SpeedsterCriteria,
  type WeeklyRunsCriteria,
  type WeeklyDistanceCriteria,
  type CumulativeDistanceCriteria,
} from '../../src/lib/gamification/quests'

type QuestDefinition = {
  id: string
  code: string
  category: string
  sub_category: string
  criteria: unknown
  xp_reward: number
  sport: Sport | null
}

type ProcessedActivity = {
  id: string
  distance_m: number
  moving_time_s: number
  sport: Sport
}

const SENTINEL_PERIOD = '1970-01-01'
const LAST_SEEDED_DISTANCE_CLUB_KM = 10000

// Evaluates every quest category against a batch of newly-processed
// activities, writes the resulting xp_events + user_quests rows itself, and
// returns the total XP gained so the caller can fold it into player_state.
export async function evaluateQuests(
  userId: string,
  processedActivities: ProcessedActivity[],
  totalDistanceM: number,
  touchedWeekStarts: Set<string>,
): Promise<{ xpGained: number }> {
  const { data: questDefs } = await supabaseAdmin
    .from('quest_definitions')
    .select('id, code, category, sub_category, criteria, xp_reward, sport')
    .eq('active', true)

  const defs = (questDefs ?? []) as QuestDefinition[]

  const { data: completions } = await supabaseAdmin
    .from('user_quests')
    .select('quest_id, period_start')
    .eq('user_id', userId)

  const completedKeys = new Set((completions ?? []).map((c) => `${c.quest_id}:${c.period_start}`))

  const xpEventRows: { user_id: string; activity_id: string | null; amount: number; reason: string }[] = []
  const userQuestInserts: { user_id: string; quest_id: string; period_start: string }[] = []
  let xpGained = 0

  function award(quest: QuestDefinition, periodStart: string, activityId: string | null) {
    const key = `${quest.id}:${periodStart}`
    if (completedKeys.has(key)) return
    completedKeys.add(key)
    xpGained += quest.xp_reward
    xpEventRows.push({
      user_id: userId,
      activity_id: activityId,
      amount: quest.xp_reward,
      reason: `quest:${quest.code}`,
    })
    userQuestInserts.push({ user_id: userId, quest_id: quest.id, period_start: periodStart })
  }

  // Finisher + Speedster: check every newly-processed activity against
  // every not-yet-earned tier in its ladder, awarding every tier the
  // activity satisfies (not just the first). Each tier is tagged with the
  // sport it applies to (running race distances/times vs. bike-appropriate
  // ones) — an activity only ever matches ladders tagged for its own sport.
  const finisherDefs = defs.filter((d) => d.category === 'finisher')
  const speedsterDefs = defs.filter((d) => d.category === 'speedster')

  for (const activity of processedActivities) {
    const distanceKm = activity.distance_m / 1000

    for (const quest of finisherDefs) {
      if (quest.sport !== activity.sport) continue
      if (evaluateFinisher(quest.criteria as FinisherCriteria, distanceKm)) {
        award(quest, SENTINEL_PERIOD, activity.id)
      }
    }

    for (const quest of speedsterDefs) {
      if (quest.sport !== activity.sport) continue
      if (evaluateSpeedster(quest.criteria as SpeedsterCriteria, distanceKm, activity.moving_time_s)) {
        award(quest, SENTINEL_PERIOD, activity.id)
      }
    }
  }

  // Weekly Consistency: recompute each touched week's totals fresh — there's
  // no stored "progress" to reset, it's always derived from that week's
  // activities — and award every not-yet-earned tier for that specific week.
  const runFrequencyDefs = defs.filter(
    (d) => d.category === 'weekly_consistency' && d.sub_category === 'Run Frequency',
  )
  const weeklyDistanceDefs = defs.filter(
    (d) => d.category === 'weekly_consistency' && d.sub_category === 'Weekly Distance',
  )

  for (const weekStartStr of touchedWeekStarts) {
    const weekStart = new Date(weekStartStr)
    const weekEnd = endOfISOWeek(weekStart)

    const { data: weekActivities } = await supabaseAdmin
      .from('activities')
      .select('distance_m, sport')
      .eq('user_id', userId)
      .gte('start_date', weekStart.toISOString())
      .lte('start_date', weekEnd.toISOString())

    const runs = weekActivities ?? []
    const runsCount = runs.length
    const distanceKmThisWeek = runs.reduce((sum, r) => sum + effortDistanceM(r.distance_m, r.sport as Sport), 0) / 1000

    for (const quest of runFrequencyDefs) {
      if (evaluateWeeklyRuns(quest.criteria as WeeklyRunsCriteria, runsCount)) {
        award(quest, weekStartStr, null)
      }
    }

    for (const quest of weeklyDistanceDefs) {
      if (evaluateWeeklyDistance(quest.criteria as WeeklyDistanceCriteria, distanceKmThisWeek)) {
        award(quest, weekStartStr, null)
      }
    }
  }

  // Distance Club: seeded tiers first, then synthetic tiers beyond 10,000km.
  const totalDistanceKm = totalDistanceM / 1000
  const distanceClubDefs = defs.filter((d) => d.category === 'distance_club')

  for (const quest of distanceClubDefs) {
    if (evaluateCumulativeDistance(quest.criteria as CumulativeDistanceCriteria, totalDistanceKm)) {
      award(quest, SENTINEL_PERIOD, null)
    }
  }

  const syntheticTiers = syntheticDistanceClubTiersCrossed(LAST_SEEDED_DISTANCE_CLUB_KM, totalDistanceKm)
  if (syntheticTiers.length > 0) {
    // Synthetic tiers have no quest_definitions row (they're generated, not
    // seeded), so they can't use the user_quests FK — dedupe against
    // xp_events instead, since "already crossed this threshold" is
    // trivially re-derivable from total_distance_m alone.
    const { data: existingSyntheticEvents } = await supabaseAdmin
      .from('xp_events')
      .select('reason')
      .eq('user_id', userId)
      .like('reason', 'quest:distance_club_synthetic_%')

    const alreadyAwarded = new Set((existingSyntheticEvents ?? []).map((e) => e.reason))

    for (const tier of syntheticTiers) {
      const reason = `quest:distance_club_synthetic_${tier.minDistanceKm}`
      if (alreadyAwarded.has(reason)) continue
      xpGained += tier.xpReward
      xpEventRows.push({ user_id: userId, activity_id: null, amount: tier.xpReward, reason })
    }
  }

  if (xpEventRows.length > 0) {
    await supabaseAdmin.from('xp_events').insert(xpEventRows)
  }

  if (userQuestInserts.length > 0) {
    await supabaseAdmin.from('user_quests').insert(userQuestInserts)
  }

  return { xpGained }
}
