import { useEffect, useState } from 'react'
import { startOfISOWeek } from 'date-fns'
import { useAuth } from './useAuth'
import { supabase } from '../lib/supabaseClient'
import { effortDistanceM, type Sport } from '../lib/gamification/xp'
import type {
  FinisherCriteria,
  SpeedsterCriteria,
  WeeklyRunsCriteria,
  WeeklyDistanceCriteria,
  CumulativeDistanceCriteria,
} from '../lib/gamification/quests'

type QuestDefRow = {
  id: string
  code: string
  category: string
  sub_category: string
  tier_order: number
  title: string
  description: string | null
  xp_reward: number
  criteria: unknown
}

export type QuestTier = {
  id: string
  title: string
  description: string | null
  xpReward: number
}

export type CompletedQuestTier = QuestTier & { completedAt: string }

export type QuestLadder = {
  category: string
  subCategory: string
  completedTiers: CompletedQuestTier[]
  nextTier: (QuestTier & { progress: number; progressLabel: string }) | null
  lockedTiers: QuestTier[]
}

const SENTINEL_PERIOD = '1970-01-01'
const CATEGORY_ORDER = ['weekly_consistency', 'distance_club', 'finisher', 'speedster']

function formatDuration(totalSeconds: number): string {
  const minutes = Math.floor(totalSeconds / 60)
  const seconds = Math.round(totalSeconds % 60)
  const hours = Math.floor(minutes / 60)
  const remMinutes = minutes % 60
  if (hours > 0) {
    return `${hours}:${remMinutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`
  }
  return `${minutes}:${seconds.toString().padStart(2, '0')}`
}

export function useQuests(refreshKey?: number) {
  const { session } = useAuth()
  const [ladders, setLadders] = useState<QuestLadder[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!session) {
      setLadders([])
      setLoading(false)
      return
    }

    let cancelled = false

    async function load() {
      setLoading(true)

      const weekStart = startOfISOWeek(new Date())
      const weekStartStr = weekStart.toISOString().slice(0, 10)

      const [{ data: defs }, { data: completions }, { data: weekActivities }, { data: allActivities }, { data: playerState }] =
        await Promise.all([
          supabase
            .from('quest_definitions')
            .select('id, code, category, sub_category, tier_order, title, description, xp_reward, criteria')
            .eq('active', true)
            .order('tier_order', { ascending: true }),
          supabase.from('user_quests').select('quest_id, period_start, completed_at'),
          supabase.from('activities').select('distance_m, sport').gte('start_date', weekStart.toISOString()),
          supabase.from('activities').select('distance_m, moving_time_s, sport'),
          supabase.from('player_state').select('total_distance_m').maybeSingle(),
        ])

      if (cancelled) return

      const questDefs = (defs ?? []) as QuestDefRow[]
      const completedMap = new Map(
        (completions ?? []).map((c) => [`${c.quest_id}:${c.period_start}`, c.completed_at as string]),
      )
      const activities = allActivities ?? []

      const runsThisWeek = (weekActivities ?? []).length
      const distanceKmThisWeek =
        (weekActivities ?? []).reduce((sum, a) => sum + effortDistanceM(a.distance_m, a.sport as Sport), 0) / 1000
      const totalDistanceKm = (playerState?.total_distance_m ?? 0) / 1000
      // Finisher/Speedster are running-race criteria, so only runs count here.
      const runActivities = activities.filter((a) => a.sport === 'run')
      const longestRunKm = Math.max(0, ...runActivities.map((a) => a.distance_m / 1000))

      function bestTimeForBand(targetKm: number, bandMaxKm: number): number | null {
        const qualifying = runActivities.filter((a) => {
          const km = a.distance_m / 1000
          return km >= targetKm && km <= bandMaxKm
        })
        if (qualifying.length === 0) return null
        return Math.min(...qualifying.map((a) => a.moving_time_s))
      }

      const groups = new Map<string, QuestDefRow[]>()
      for (const quest of questDefs) {
        const key = `${quest.category}::${quest.sub_category}`
        if (!groups.has(key)) groups.set(key, [])
        groups.get(key)!.push(quest)
      }

      const nextLadders: QuestLadder[] = []

      for (const [key, tiers] of groups) {
        const [category, subCategory] = key.split('::')
        const sorted = [...tiers].sort((a, b) => a.tier_order - b.tier_order)
        const periodStart = category === 'weekly_consistency' ? weekStartStr : SENTINEL_PERIOD

        const completedTiers: CompletedQuestTier[] = []
        const lockedTiers: QuestTier[] = []
        let nextDef: QuestDefRow | null = null

        for (const quest of sorted) {
          const completedAt = completedMap.get(`${quest.id}:${periodStart}`)
          if (completedAt) {
            completedTiers.push({
              id: quest.id,
              title: quest.title,
              description: quest.description,
              xpReward: quest.xp_reward,
              completedAt,
            })
          } else if (!nextDef) {
            nextDef = quest
          } else {
            lockedTiers.push({
              id: quest.id,
              title: quest.title,
              description: quest.description,
              xpReward: quest.xp_reward,
            })
          }
        }

        let nextTier: QuestLadder['nextTier'] = null

        if (nextDef) {
          let progress = 0
          let progressLabel = ''

          if (nextDef.category === 'weekly_consistency' && nextDef.sub_category === 'Run Frequency') {
            const criteria = nextDef.criteria as WeeklyRunsCriteria
            progress = criteria.minRuns > 0 ? runsThisWeek / criteria.minRuns : 0
            progressLabel = `${runsThisWeek} / ${criteria.minRuns} runs this week`
          } else if (nextDef.category === 'weekly_consistency' && nextDef.sub_category === 'Weekly Distance') {
            const criteria = nextDef.criteria as WeeklyDistanceCriteria
            progress = criteria.minDistanceKm > 0 ? distanceKmThisWeek / criteria.minDistanceKm : 0
            progressLabel = `${distanceKmThisWeek.toFixed(1)} / ${criteria.minDistanceKm} km this week`
          } else if (nextDef.category === 'distance_club') {
            const criteria = nextDef.criteria as CumulativeDistanceCriteria
            progress = criteria.minDistanceKm > 0 ? totalDistanceKm / criteria.minDistanceKm : 0
            progressLabel = `${totalDistanceKm.toFixed(1)} / ${criteria.minDistanceKm} km lifetime`
          } else if (nextDef.category === 'finisher') {
            const criteria = nextDef.criteria as FinisherCriteria
            progress = criteria.minDistanceKm > 0 ? longestRunKm / criteria.minDistanceKm : 0
            progressLabel = `Longest run: ${longestRunKm.toFixed(1)} / ${criteria.minDistanceKm} km`
          } else if (nextDef.category === 'speedster') {
            const criteria = nextDef.criteria as SpeedsterCriteria
            const best = bestTimeForBand(criteria.targetDistanceKm, criteria.bandMaxDistanceKm)
            progress = best ? criteria.maxTimeS / best : 0
            const targetLabel = formatDuration(criteria.maxTimeS)
            progressLabel = best
              ? `Best: ${formatDuration(best)} — need under ${targetLabel}`
              : `No qualifying run yet — need under ${targetLabel}`
          }

          nextTier = {
            id: nextDef.id,
            title: nextDef.title,
            description: nextDef.description,
            xpReward: nextDef.xp_reward,
            progress: Math.min(1, Math.max(0, progress)),
            progressLabel,
          }
        }

        nextLadders.push({ category, subCategory, completedTiers, nextTier, lockedTiers })
      }

      nextLadders.sort((a, b) => CATEGORY_ORDER.indexOf(a.category) - CATEGORY_ORDER.indexOf(b.category))

      setLadders(nextLadders)
      setLoading(false)
    }

    load()
    return () => {
      cancelled = true
    }
  }, [session, refreshKey])

  return { ladders, loading }
}
