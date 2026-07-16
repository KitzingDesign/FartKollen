import { useState, type FormEvent } from 'react'
import { Eye, EyeOff } from 'lucide-react'
import { useAuth } from '../hooks/useAuth'
import RunnerMascot from '../components/RunnerMascot/RunnerMascot'

function GoogleIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 18 18" aria-hidden="true">
      <path
        fill="#4285F4"
        d="M17.64 9.2c0-.64-.06-1.25-.16-1.84H9v3.48h4.84a4.14 4.14 0 0 1-1.8 2.72v2.26h2.9c1.7-1.57 2.68-3.87 2.68-6.62Z"
      />
      <path
        fill="#34A853"
        d="M9 18c2.43 0 4.47-.8 5.96-2.18l-2.9-2.26c-.8.54-1.83.86-3.06.86-2.35 0-4.34-1.59-5.05-3.72H.94v2.33A9 9 0 0 0 9 18Z"
      />
      <path
        fill="#FBBC05"
        d="M3.95 10.7A5.4 5.4 0 0 1 3.67 9c0-.59.1-1.17.28-1.7V4.97H.94A9 9 0 0 0 0 9c0 1.45.35 2.83.94 4.03l3.01-2.33Z"
      />
      <path
        fill="#EA4335"
        d="M9 3.58c1.32 0 2.51.46 3.44 1.35l2.58-2.58A8.63 8.63 0 0 0 9 0 9 9 0 0 0 .94 4.97l3.01 2.33C4.66 5.17 6.65 3.58 9 3.58Z"
      />
    </svg>
  )
}

function Login() {
  const { signIn, signUp, signInWithGoogle } = useAuth()
  const [mode, setMode] = useState<'sign-in' | 'sign-up'>('sign-in')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [displayName, setDisplayName] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)
  const [googleSubmitting, setGoogleSubmitting] = useState(false)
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
  }

  async function handleGoogleSignIn() {
    setError(null)
    setGoogleSubmitting(true)
    const { error } = await signInWithGoogle()
    setGoogleSubmitting(false)
    if (error) {
      setError(error)
    }
  }

  function toggleMode() {
    setMode((current) => (current === 'sign-in' ? 'sign-up' : 'sign-in'))
    setError(null)
    setSignedUp(false)
    setShowPassword(false)
    setPassword('')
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

      <div className="auth-form__top">
        <div>
          <h1>{mode === 'sign-in' ? 'Sign in to your account' : 'Create your account'}</h1>
          <p className="auth-form__subtitle">
            {mode === 'sign-in'
              ? 'Use your email and password, or continue quickly with Google.'
              : 'Sign up with email, or continue with Google to get started faster.'}
          </p>
        </div>
      </div>

      {signedUp ? (
        <p className="auth-form__message">Check your email to confirm your account, then log in.</p>
      ) : (
        <>
          <button
            type="button"
            className="auth-form__oauth"
            onClick={handleGoogleSignIn}
            disabled={googleSubmitting || submitting}
          >
            <GoogleIcon />
            {googleSubmitting ? 'Redirecting...' : 'Continue with Google'}
          </button>

          <div className="auth-form__divider">
            <span>or</span>
          </div>

          <form onSubmit={handleSubmit}>
            {mode === 'sign-up' && (
              <label className="auth-form__field">
                <span>Display name</span>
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
              <span>Email</span>
              <input
                type="email"
                inputMode="email"
                autoCapitalize="none"
                autoCorrect="off"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                autoComplete="email"
              />
            </label>

            <label className="auth-form__field">
              <span>Password</span>
              <div className="auth-form__password-field">
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  minLength={6}
                  autoComplete={mode === 'sign-in' ? 'current-password' : 'new-password'}
                />
                <button
                  type="button"
                  className="auth-form__password-toggle"
                  onClick={() => setShowPassword((v) => !v)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
            </label>

            {error && <p className="auth-form__error">{error}</p>}

            <button type="submit" className="btn" disabled={submitting || googleSubmitting}>
              {submitting ? 'Please wait...' : mode === 'sign-in' ? 'Log in' : 'Sign up'}
            </button>
          </form>
        </>
      )}

      {!signedUp && (
        <button type="button" className="auth-form__toggle" onClick={toggleMode}>
          {mode === 'sign-in' ? "Don’t have an account? Sign up" : 'Already have an account? Log in'}
        </button>
      )}
    </div>
  )
}

export default Login
