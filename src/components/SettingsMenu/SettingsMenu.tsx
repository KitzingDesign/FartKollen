import { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { Link } from 'react-router-dom'
import { LogOut, RefreshCw, Settings, Waypoints } from 'lucide-react'
import { useAuth } from '../../hooks/useAuth'
import { useSync } from '../../hooks/useSync'

function SettingsMenu() {
  const { signOut } = useAuth()
  const { syncing, syncError, sync } = useSync()
  const [open, setOpen] = useState(false)
  const [coords, setCoords] = useState({ left: 0, bottom: 0 })
  const triggerRef = useRef<HTMLButtonElement>(null)
  const panelRef = useRef<HTMLDivElement>(null)

  function openMenu() {
    const rect = triggerRef.current?.getBoundingClientRect()
    if (rect) {
      setCoords({ left: rect.left, bottom: window.innerHeight - rect.top + 8 })
    }
    setOpen(true)
  }

  useEffect(() => {
    if (!open) return

    function handleClickOutside(event: MouseEvent) {
      const target = event.target as Node
      const insideTrigger = triggerRef.current?.contains(target)
      const insidePanel = panelRef.current?.contains(target)
      if (!insideTrigger && !insidePanel) setOpen(false)
    }

    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [open])

  return (
    <>
      <button
        ref={triggerRef}
        type="button"
        className="settings-menu__trigger"
        onClick={() => (open ? setOpen(false) : openMenu())}
        aria-label="Settings"
      >
        <Settings size={18} />
      </button>

      {open &&
        createPortal(
          <div
            ref={panelRef}
            className="settings-menu__panel"
            style={{ left: coords.left, bottom: coords.bottom }}
          >
            <Link to="/connect-strava" className="settings-menu__item" onClick={() => setOpen(false)}>
              <Waypoints size={16} />
              <span>Connect Strava</span>
            </Link>

            <button type="button" className="settings-menu__item" onClick={() => sync()} disabled={syncing}>
              <RefreshCw size={16} className={syncing ? 'settings-menu__icon--spinning' : undefined} />
              <span>{syncing ? 'Syncing...' : 'Sync now'}</span>
            </button>
            {syncError && <p className="settings-menu__error">{syncError}</p>}

            <button
              type="button"
              className="settings-menu__item settings-menu__item--danger"
              onClick={() => signOut()}
            >
              <LogOut size={16} />
              <span>Log out</span>
            </button>
          </div>,
          document.body,
        )}
    </>
  )
}

export default SettingsMenu
