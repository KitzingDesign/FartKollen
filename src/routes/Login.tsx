import { useState, type FormEvent } from 'react'
import { useAuth } from '../hooks/useAuth'
import RunnerMascot from '../components/RunnerMascot/RunnerMascot'

function Login() {
  const { signIn, signUp } = useAuth()
  const [mode, setMode] = useState<'sign-in' | 'sign-up'>('sign-in')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [displayName, setDisplayName] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)
  const [signedUp, setSignedUp] = useState(false)

  async function handleSubmit(e: FormEvent) {
    e.preventDefault()
    setError(null)
    setSubmitting(true)

    const { error } = mode === 'sign-in' ? await signIn(email, password) : await signUp(email, password, displayName)

    setSubmitting(false)

    if (error) {
      setError(error)
      return
    }

    if (mode === 'sign-up') {
      setSignedUp(true)
    }
    // On successful sign-in, App re-renders into the authenticated shell
    // automatically once the session updates — no navigation needed here.
  }

  return (
    <div className="auth-form">
      <div className="auth-form__brand">
        <RunnerMascot size={48} />
        <div>
          <div className="auth-form__brand-name">Fartkontroll</div>
          <div className="auth-form__brand-tagline">Fart control, the fun kind.</div>
        </div>
      </div>
      <h1>{mode === 'sign-in' ? 'Welcome back' : 'Join the pace patrol'}</h1>

      {signedUp ? (
        <p>Check your email to confirm your account, then log in.</p>
      ) : (
        <form onSubmit={handleSubmit}>
          {mode === 'sign-up' && (
            <label className="auth-form__field">
              Display name
              <input
                type="text"
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
                required
                maxLength={24}
                autoComplete="nickname"
              />
            </label>
          )}
          <label className="auth-form__field">
            Email
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              autoComplete="email"
            />
          </label>
          <label className="auth-form__field">
            Password
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              minLength={6}
              autoComplete={mode === 'sign-in' ? 'current-password' : 'new-password'}
            />
          </label>

          {error && <p className="auth-form__error">{error}</p>}

          <button type="submit" className="btn" disabled={submitting}>
            {submitting ? 'Please wait...' : mode === 'sign-in' ? 'Log in' : 'Sign up'}
          </button>
        </form>
      )}

      {!signedUp && (
        <button
          type="button"
          className="auth-form__toggle"
          onClick={() => {
            setMode(mode === 'sign-in' ? 'sign-up' : 'sign-in')
            setError(null)
          }}
        >
          {mode === 'sign-in' ? "Don't have an account? Sign up" : 'Already have an account? Log in'}
        </button>
      )}
    </div>
  )
}

export default Login
