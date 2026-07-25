import { useQuests } from './useQuests'
import type { Sport } from '../lib/gamification/xp'

export type Goal = {
  id: string
  title: string
  description: string
  progress: number
  xpReward?: number
  sport: Sport
}

// Achievement goals only — each ladder is already sport-isolated (useQuests
// with an explicit sport), so a run goal and a ride goal never share
// progress data even though both surface here side by side.
export function useNextGoal() {
  const { ladders: runLadders, loading: runLoading } = useQuests(undefined, 'run')
  const { ladders: rideLadders, loading: rideLoading } = useQuests(undefined, 'ride')

  function toGoals(ladders: typeof runLadders, sport: Sport): Goal[] {
    return ladders
      .filter((l) => l.nextTier)
      .map((l) => ({
        id: `${sport}-${l.category}-${l.subCategory}`,
        title: l.nextTier!.title,
        description: l.nextTier!.progressLabel,
        progress: l.nextTier!.progress,
        xpReward: l.nextTier!.xpReward,
        sport,
      }))
  }

  const allGoals = [...toGoals(runLadders, 'run'), ...toGoals(rideLadders, 'ride')].sort(
    (a, b) => b.progress - a.progress,
  )

  return {
    topGoal: allGoals[0] ?? null,
    upcomingGoals: allGoals.slice(1, 5),
    loading: runLoading || rideLoading,
  }
}
