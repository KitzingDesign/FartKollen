import { startOfISOWeek } from 'date-fns'
import { supabaseAdmin } from './supabaseAdmin'
import { computeActivityXp, effortDistanceM, streakBonusXp, levelForXp, type Sport } from '../../src/lib/gamification/xp'
import { applyStreakForRun, type StreakState } from '../../src/lib/gamification/streaks'
import { evaluateQuests } from './questEngine'

// Processes every not-yet-processed activity for a user, oldest first, so
// streak logic sees runs in the order they actually happened. Then hands
// off to the quest engine and updates player_state once at the end.
export async function processUnprocessedActivities(userId: string): Promise<void> {
  const { data: activities, error: activitiesError } = await supabaseAdmin
    .from('activities')
    .select('id, distance_m, moving_time_s, avg_pace_s_per_km, start_date, sport')
    .eq('user_id', userId)
    .is('processed_at', null)
    .order('start_date', { ascending: true })

  if (activitiesError || !activities || activities.length === 0) return

  const { data: playerState, error: playerStateError } = await supabaseAdmin
    .from('player_state')
    .select('total_xp, current_streak, longest_streak, last_run_date, total_distance_m')
    .eq('user_id', userId)
    .single()

  if (playerStateError || !playerState) return

  let streakState: StreakState = {
    currentStreak: playerState.current_streak,
    longestStreak: playerState.longest_streak,
    lastRunDate: playerState.last_run_date,
  }
  let totalXp = playerState.total_xp
  let totalDistanceM = playerState.total_distance_m

  const xpEventRows: { user_id: string; activity_id: string | null; amount: number; reason: string }[] = []
  const activityXpUpdates: { id: string; xp_awarded: number }[] = []
  const touchedWeekStarts = new Set<string>()

  for (const activity of activities) {
    const sport = (activity.sport ?? 'run') as Sport
    const runDate = activity.start_date.slice(0, 10)
    streakState = applyStreakForRun(streakState, runDate)

    const runXp = computeActivityXp(activity.distance_m, activity.avg_pace_s_per_km, sport)
    const bonusXp = streakBonusXp(streakState.currentStreak)

    xpEventRows.push({ user_id: userId, activity_id: activity.id, amount: runXp, reason: 'base_distance_and_pace' })
    if (bonusXp > 0) {
      xpEventRows.push({ user_id: userId, activity_id: activity.id, amount: bonusXp, reason: 'streak_bonus' })
    }

    totalXp += runXp + bonusXp
    totalDistanceM += effortDistanceM(activity.distance_m, sport)
    activityXpUpdates.push({ id: activity.id, xp_awarded: runXp + bonusXp })
    touchedWeekStarts.add(startOfISOWeek(new Date(activity.start_date)).toISOString().slice(0, 10))
  }

  if (xpEventRows.length > 0) {
    await supabaseAdmin.from('xp_events').insert(xpEventRows)
  }

  const { xpGained: questXp } = await evaluateQuests(userId, activities, totalDistanceM, touchedWeekStarts)
  totalXp += questXp

  await supabaseAdmin
    .from('player_state')
    .update({
      total_xp: totalXp,
      level: levelForXp(totalXp),
      current_streak: streakState.currentStreak,
      longest_streak: streakState.longestStreak,
      last_run_date: streakState.lastRunDate,
      total_distance_m: totalDistanceM,
      updated_at: new Date().toISOString(),
    })
    .eq('user_id', userId)

  const processedAt = new Date().toISOString()
  for (const update of activityXpUpdates) {
    await supabaseAdmin
      .from('activities')
      .update({ xp_awarded: update.xp_awarded, processed_at: processedAt })
      .eq('id', update.id)
  }
}
