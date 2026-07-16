export type StreakState = {
  currentStreak: number
  longestStreak: number
  lastRunDate: string | null // YYYY-MM-DD
}

function daysBetween(a: string, b: string): number {
  const msPerDay = 24 * 60 * 60 * 1000
  return Math.round((new Date(b).getTime() - new Date(a).getTime()) / msPerDay)
}

// Expects runs to be applied in chronological order. A run on the same date
// as the last one doesn't change the streak; the next calendar day extends
// it; any larger gap resets it to 1.
export function applyStreakForRun(state: StreakState, runDate: string): StreakState {
  if (!state.lastRunDate) {
    return { currentStreak: 1, longestStreak: Math.max(1, state.longestStreak), lastRunDate: runDate }
  }

  const gap = daysBetween(state.lastRunDate, runDate)

  if (gap <= 0) {
    return state
  }

  if (gap === 1) {
    const currentStreak = state.currentStreak + 1
    return {
      currentStreak,
      longestStreak: Math.max(state.longestStreak, currentStreak),
      lastRunDate: runDate,
    }
  }

  return { currentStreak: 1, longestStreak: Math.max(state.longestStreak, 1), lastRunDate: runDate }
}
