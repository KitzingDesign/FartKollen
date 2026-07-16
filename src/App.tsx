import { Navigate, Route, Routes } from 'react-router-dom'
import Login from './routes/Login'
import Dashboard from './routes/Dashboard'
import ConnectStrava from './routes/ConnectStrava'
import Achievements from './routes/Achievements'
import Journey from './routes/Journey'
import Leaderboard from './routes/Leaderboard'
import Sidebar from './components/Sidebar/Sidebar'
import ConnectStravaBanner from './components/ConnectStravaBanner/ConnectStravaBanner'
import RunnerMascot from './components/RunnerMascot/RunnerMascot'
import { useAuth } from './hooks/useAuth'
import { SyncProvider } from './hooks/useSync'
import { SportViewProvider } from './hooks/useSportView'

function App() {
  const { session, loading } = useAuth()

  if (loading) {
    return (
      <div className="app-loading">
        <RunnerMascot size={48} />
      </div>
    )
  }

  if (!session) {
    return (
      <div className="auth-shell">
        <Login />
      </div>
    )
  }

  return (
    <SportViewProvider>
      <SyncProvider>
        <div className="app-shell">
          <Sidebar />
          <main className="app-main">
            <ConnectStravaBanner />
            <Routes>
              <Route path="/" element={<Dashboard />} />
              <Route path="/achievements" element={<Achievements />} />
              <Route path="/journey" element={<Journey />} />
              <Route path="/leaderboard" element={<Leaderboard />} />
              <Route path="/connect-strava" element={<ConnectStrava />} />
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </main>
        </div>
      </SyncProvider>
    </SportViewProvider>
  )
}

export default App
