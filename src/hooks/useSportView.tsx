import { createContext, useContext, useState, type ReactNode } from 'react'
import type { Sport } from '../lib/gamification/xp'

const STORAGE_KEY = 'sportView'

type SportViewContextValue = {
  sportView: Sport
  setSportView: (sport: Sport) => void
}

const SportViewContext = createContext<SportViewContextValue | undefined>(undefined)

export function SportViewProvider({ children }: { children: ReactNode }) {
  const [sportView, setSportViewState] = useState<Sport>(() =>
    localStorage.getItem(STORAGE_KEY) === 'ride' ? 'ride' : 'run',
  )

  function setSportView(next: Sport) {
    setSportViewState(next)
    localStorage.setItem(STORAGE_KEY, next)
  }

  return <SportViewContext.Provider value={{ sportView, setSportView }}>{children}</SportViewContext.Provider>
}

export function useSportView() {
  const ctx = useContext(SportViewContext)
  if (!ctx) throw new Error('useSportView must be used within a SportViewProvider')
  return ctx
}
