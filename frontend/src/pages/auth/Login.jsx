import { useState } from 'react'
import { Link, useNavigate, useLocation } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import { Eye, EyeOff, Shield } from 'lucide-react'
import styles from './Auth.module.css'

export default function Login() {
  const { signIn, signInWithGoogle } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const from = location.state?.from?.pathname || null

  const [form, setForm]           = useState({ email: '', password: '' })
  const [remember, setRemember]   = useState(true)
  const [error, setError]         = useState('')
  const [loading, setLoading]     = useState(false)
  const [googleLoading, setGoogleLoading] = useState(false)
  const [showPassword, setShowPassword]   = useState(false)

  function handle(e) { setForm(f => ({ ...f, [e.target.name]: e.target.value })) }

  async function submit(e) {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      await signIn(form.email, form.password, remember)
      setTimeout(() => navigate(from || '/dashboard'), 100)
    } catch (err) {
      setError(err.message || 'Login failed. Please check your credentials.')
    } finally {
      setLoading(false)
    }
  }

  async function handleGoogleSignIn(promptAccountSelection = false) {
    setError('')
    setGoogleLoading(true)
    try {
      await signInWithGoogle(from || '/dashboard', promptAccountSelection)
    } catch (err) {
      setError(err.message || 'Google sign-in failed. Please try again.')
    } finally {
      setGoogleLoading(false)
    }
  }

  return (
    <div className={styles.page}>
      <div className={styles.card}>
        <div className={styles.brand}>
          <div className={styles.logo}>
            <Shield size={28} color="#ffffff" strokeWidth={2} />
          </div>
          <h1 className={styles.brandName}>NetWise PNG</h1>
          <p className={styles.tagline}>Free Cybersecurity Education for Papua New Guinea</p>
        </div>

        <h2 className={styles.heading}>Welcome back</h2>
        <p className={styles.sub}>Sign in to continue learning</p>

        {error && <div className="alert alert-error">{error}</div>}

        <form onSubmit={submit} noValidate>
          <div className="form-group">
            <label htmlFor="email">Email address</label>
            <input id="email" name="email" type="email" autoComplete="email" required
              placeholder="you@example.com" value={form.email} onChange={handle} />
          </div>

          <div className="form-group">
            <div className={styles.labelRow}>
              <label htmlFor="password">Password</label>
              <Link to="/forgot-password" className={styles.forgotLink}>Forgot password?</Link>
            </div>
            <div className={styles.passwordWrapper}>
              <input id="password" name="password" type={showPassword ? 'text' : 'password'}
                autoComplete="current-password" required placeholder="••••••••"
                value={form.password} onChange={handle} />
              <button type="button" className={styles.eyeBtn}
                onClick={() => setShowPassword(v => !v)}
                aria-label={showPassword ? 'Hide password' : 'Show password'}>
                {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>
          </div>

          <div className={styles.rememberRow}>
            <label className={styles.rememberLabel}>
              <input type="checkbox" checked={remember}
                onChange={e => setRemember(e.target.checked)}
                className={styles.rememberCheck} />
              Remember me on this device
            </label>
          </div>

          <button type="submit" className="btn btn-primary btn-full" disabled={loading || googleLoading}>
            {loading ? 'Signing in…' : 'Sign In'}
          </button>
        </form>

        <div className={styles.divider}>or</div>

        <button type="button" className={styles.googleBtn}
          onClick={() => handleGoogleSignIn(false)} disabled={loading || googleLoading}>
          <span className={styles.googleIcon}>G</span>
          {googleLoading ? 'Redirecting…' : 'Continue with Google'}
        </button>

        <button type="button" className={styles.googleBtnSecondary}
          onClick={() => handleGoogleSignIn(true)} disabled={loading || googleLoading}>
          Sign in with a different Google account
        </button>

        <p className={styles.footer}>
          Don&apos;t have an account?{' '}
          <Link to="/register">Create one for free</Link>
        </p>
      </div>

      <p className={styles.mission}>
        Helping Papua New Guineans stay safe online — aligned with the PNG National Cyber Security Strategy 2024–2030
      </p>
    </div>
  )
}
