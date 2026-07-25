import { useState } from 'react'
import { NavLink } from 'react-router-dom'
import { Bike, Crown, Footprints, LayoutDashboard, Map, PanelLeftClose, PanelLeftOpen, Trophy } from 'lucide-react'
import { useAuth } from '../../hooks/useAuth'
import { usePlayerState } from '../../hooks/usePlayerState'
import { useSportView } from '../../hooks/useSportView'
import { cumulativeXpForLevel } from '../../lib/gamification/xp'
import ThemeToggle from '../ThemeToggle/ThemeToggle'
import SettingsMenu from '../SettingsMenu/SettingsMenu'
import RunnerMascot from '../RunnerMascot/RunnerMascot'
import LevelRing from '../LevelRing/LevelRing'

const STORAGE_KEY = 'sidebarCollapsed'

function navLinkClassName({ isActive }: { isActive: boolean }) {
  return isActive ? 'sidebar-nav__link is-active' : 'sidebar-nav__link'
}

function Sidebar() {
  const { session } = useAuth()
  const { playerState } = usePlayerState()
  const { sportView, setSportView } = useSportView()
  const [collapsed, setCollapsed] = useState(() => localStorage.getItem(STORAGE_KEY) === 'true')

  function toggleCollapsed() {
    const next = !collapsed
    setCollapsed(next)
    localStorage.setItem(STORAGE_KEY, String(next))
  }

  const floorXp = playerState ? cumulativeXpForLevel(playerState.level - 1) : 0
  const ceilingXp = playerState ? cumulativeXpForLevel(playerState.level) : 1
  const levelProgress = playerState ? (playerState.total_xp - floorXp) / (ceilingXp - floorXp) : 0

  return (
    <aside className={`sidebar${collapsed ? ' sidebar--collapsed' : ''}`}>
      <button
        type="button"
        className="sidebar__collapse-toggle"
        onClick={toggleCollapsed}
        aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
      >
        {collapsed ? <PanelLeftOpen size={18} /> : <PanelLeftClose size={18} />}
      </button>

      <div className="sidebar__brand">
        <RunnerMascot size={40} />
        <div className="sidebar__brand-text">
          <div className="sidebar__brand-name">Fartkontroll</div>
          <div className="sidebar__brand-tagline">Fart control, the fun kind.</div>
        </div>
      </div>

      {session && (
        <div className="sidebar__profile-row">
          {playerState && <LevelRing level={playerState.level} progress={levelProgress} size={36} />}
          {playerState?.display_name && <div className="sidebar__profile-text">{playerState.display_name}</div>}
        </div>
      )}

      <nav className="sidebar-nav">
        <NavLink to="/" end className={navLinkClassName}>
          <LayoutDashboard size={18} />
          <span>Dashboard</span>
        </NavLink>
        <NavLink to="/leaderboard" className={navLinkClassName}>
          <Crown size={18} />
          <span>Leaderboard</span>
        </NavLink>

        <div className="sidebar-nav__divider" />
        <div className="sidebar-nav__section-label">Run / Bike view</div>

        <div className="sidebar__sport-toggle" role="group" aria-label="Sport view">
          <button
            type="button"
            className={`sidebar__sport-btn${sportView === 'run' ? ' is-active' : ''}`}
            onClick={() => setSportView('run')}
            aria-pressed={sportView === 'run'}
            aria-label="Run view"
          >
            <Footprints size={16} />
            <span>Run</span>
          </button>
          <button
            type="button"
            className={`sidebar__sport-btn${sportView === 'ride' ? ' is-active' : ''}`}
            onClick={() => setSportView('ride')}
            aria-pressed={sportView === 'ride'}
            aria-label="Bike view"
          >
            <Bike size={16} />
            <span>Bike</span>
          </button>
        </div>

        <NavLink to="/achievements" className={navLinkClassName}>
          <Trophy size={18} />
          <span>Achievements</span>
        </NavLink>
        <NavLink to="/journey" className={navLinkClassName}>
          <Map size={18} />
          <span>Journey</span>
        </NavLink>
      </nav>

      <div className="sidebar__footer">
        <ThemeToggle />
        <SettingsMenu />
      </div>
    </aside>
  )
}

export default Sidebar
