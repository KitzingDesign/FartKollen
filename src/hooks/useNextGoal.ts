import { useEffect, useState } from 'react'
import { useQuests } from './useQuests'
import { supabase } from '../lib/supabaseClient'

export type Goal = {
  id: string
  title: string
  description: string
  progress: number
  xpReward?: number
}

type CountryRow = {
  name: string
  length_km: number
}

export function useNextGoal(totalDistanceM: number) {
  const { ladders, loading: questsLoading } = useQuests()
  const [countries, setCountries] = useState<CountryRow[]>([])
  const [countriesLoading, setCountriesLoading] = useState(true)

  useEffect(() => {
    let cancelled = false

    async function load() {
      const { data } = await supabase
        .from('countries')
        .select('name, length_km')
        .order('length_km', { ascending: true })

      if (!cancelled) {
        setCountries(data ?? [])
        setCountriesLoading(false)
      }
    }

    load()
    return () => {
      cancelled = true
    }
  }, [])

  const totalDistanceKm = totalDistanceM / 1000

  const achievementGoals: Goal[] = ladders
    .filter((l) => l.nextTier)
    .map((l) => ({
      id: `achievement-${l.category}-${l.subCategory}`,
      title: l.nextTier!.title,
      description: l.nextTier!.progressLabel,
      progress: l.nextTier!.progress,
      xpReward: l.nextTier!.xpReward,
    }))

  const countryGoals: Goal[] = countries
    .filter((c) => totalDistanceKm < c.length_km)
    .map((c) => ({
      id: `country-${c.name}`,
      title: c.name,
      description: `${totalDistanceKm.toFixed(1)} / ${c.length_km} km covered`,
      progress: c.length_km > 0 ? totalDistanceKm / c.length_km : 0,
    }))

  const allGoals = [...achievementGoals, ...countryGoals].sort((a, b) => b.progress - a.progress)

  return {
    topGoal: allGoals[0] ?? null,
    upcomingGoals: allGoals.slice(1, 5),
    loading: questsLoading || countriesLoading,
  }
}
