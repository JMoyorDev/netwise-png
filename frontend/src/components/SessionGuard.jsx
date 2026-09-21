import { useState, useEffect, useCallback, useRef } from 'react'
import { useNavigate, useLocation } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import useIdleTimer from '../hooks/useIdleTimer'
import { Clock, Lock, Eye, EyeOff } from 'lucide-react'
import styles from './SessionGuard.module.css'

// ── Constants ────────────────────────────────────────────────────────────────
const TIMEOUT_MS    = 15 * 60 * 1000
const WARN_AFTER_MS = 13 * 60 * 1000
const WARN_SECS     = (TIMEOUT_MS - WARN_AFTER_MS) / 1000
const STORAGE_KEY   = 'netwise_session_snapshot'

// ── Helpers ──────────────────────────────────────────────────────────────────
function saveSnapshot(pathname, search) {
  try {
    const quizRaw = sessionStorage.getItem('quiz_answers_draft')
    const snapshot = {
      returnTo: pathname + search,
      quizDraft: quizRaw ? JSON.parse(quizRaw) : null,
    }
    sessionStorage.setItem(STORAGE_KEY, JSON.stringify(snapshot))
  } catch { /* ignore */ }
}

export function popSnapshot() {
  try {
    const raw = sessionStorage.getItem(STORAGE_KEY)
    if (!raw) return null
    sessionStorage.removeItem(STORAGE_KEY)
    return JSON.parse(raw)
  } catch {
    return null
  }
}

// ── Component ─────────────────────────────────────────────────────────────────
export default function SessionGuard() {
  const { user, signIn, signOut, profile } = useAuth()
  const navigate  = useNavigate()
  const location  = useLocation()

  const [phase, setPhase]         = useState('idle')
  const [countdown, setCountdown] = useState(WARN_SECS)
  const [password, setPassword]   = useState('')
  const [error, setError]         = useState('')
  const [busy, setBusy]           = useState(false)
  const [showPw, setShowPw]       = useState(false)

  const countdownRef = useRef(null)

  function startCountdown() {
    setCountdown(WARN_SECS)
    countdownRef.current = setInterval(() => {
      setCountdown(s => {
        if (s <= 1) { clearInterval(countdownRef.current); return 0 }
        return s - 1
      })
    }, 1000)
  }

  function stopCountdown() { clearInterval(countdownRef.current) }

  const handleWarn = useCallback(() => {
    setPhase('warning')
    startCountdown()
  }, [])

  const handleTimeout = useCallback(async () => {
    stopCountdown()
    saveSnapshot(location.pathname, location.search)
    await signOut()
    navigate('/login', { replace: true })
  }, [location.pathname, location.search, navigate, signOut])

  const handleActivity = useCallback(() => {
    if (phase === 'warning') { stopCountdown(); setPhase('idle') }
  }, [phase])

  const { resetTimers } = useIdleTimer({
    timeoutMs:   TIMEOUT_MS,
    warnAfterMs: WARN_AFTER_MS,
    onWarn:      handleWarn,
    onTimeout:   handleTimeout,
    onActivity:  handleActivity,
    enabled:     !!user,
  })

  useEffect(() => {
    if (phase === 'warning' && countdown === 0) {
      saveSnapshot(location.pathname, location.search)
      setPhase('locked')
      setPassword('')
      setError('')
    }
  }, [countdown, phase, location.pathname, location.search])

  async function handleReAuth(e) {
    e.preventDefault()
    setError('')
    setBusy(true)
    try {
      await signIn(profile?.email || user?.email, password)
      setPassword('')
      setPhase('idle')
      resetTimers()
      const snapshot = popSnapshot()
      if (snapshot?.returnTo) {
        navigate(snapshot.returnTo, { replace: true })
        if (snapshot.quizDraft) {
          sessionStorage.setItem('quiz_answers_draft', JSON.stringify(snapshot.quizDraft))
        }
      }
    } catch (err) {
      setError(err.message || 'Incorrect password. Please try again.')
    } finally {
      setBusy(false)
    }
  }

  async function handleSignOut() {
    stopCountdown()
    sessionStorage.removeItem(STORAGE_KEY)
    sessionStorage.removeItem('quiz_answers_draft')
    await signOut()
  }

  if (phase === 'idle' || !user) return null

  const mins    = Math.floor(countdown / 60)
  const secs    = String(countdown % 60).padStart(2, '0')
  const urgency = countdown <= 30

  // ── Warning modal ────────────────────────────────────────────────────────
  if (phase === 'warning') {
    return (
      <div className={styles.backdrop} role="dialog" aria-modal="true" aria-label="Session warning">
        <div className={styles.modal}>
          <div className={styles.iconWrap}>
            <Clock size={26} strokeWidth={1.75} color="var(--blue-600)" />
          </div>

          <h2 className={styles.title}>Your session is about to lock</h2>
          <p className={styles.body}>
            You&apos;ve been inactive. You will need to re-enter your password in:
          </p>

          <div className={`${styles.countdown} ${urgency ? styles.urgent : ''}`}>
            {mins}:{secs}
          </div>

          <p className={styles.hint}>Move your mouse or press any key to stay signed in.</p>

          <div className={styles.actions}>
            <button
              className="btn btn-primary"
              onClick={() => { stopCountdown(); setPhase('idle'); resetTimers() }}
            >
              I&apos;m still here
            </button>
            <button className="btn btn-ghost" onClick={handleSignOut}>Sign Out</button>
          </div>
        </div>
      </div>
    )
  }

  // ── Locked modal ──────────────────────────────────────────────────────────
  return (
    <div className={styles.backdrop} role="dialog" aria-modal="true" aria-label="Session locked">
      <div className={styles.modal}>
        <div className={styles.iconWrap}>
          <Lock size={26} strokeWidth={1.75} color="var(--blue-600)" />
        </div>

        <h2 className={styles.title}>Session locked</h2>
        <p className={styles.body}>
          Your session was locked due to inactivity. Re-enter your password to continue right where you left off.
        </p>

        <div className={styles.emailBadge}>
          {profile?.avatar_url
            ? <img src={profile.avatar_url} alt="Avatar" className={styles.emailAvatar} />
            : <span className={styles.emailInitial}>
                {(profile?.full_name || user?.email || '?')[0].toUpperCase()}
              </span>
          }
          <span className={styles.emailText}>{profile?.email || user?.email}</span>
        </div>

        {error && (
          <div className="alert alert-error" style={{ width: '100%', textAlign: 'left' }}>
            {error}
          </div>
        )}

        <form onSubmit={handleReAuth} className={styles.form}>
          <div className="form-group" style={{ width: '100%', marginBottom: '1rem' }}>
            <label htmlFor="reauth-pw">Password</label>
            <div className={styles.pwWrap}>
              <input
                id="reauth-pw"
                type={showPw ? 'text' : 'password'}
                autoComplete="current-password"
                autoFocus
                required
                placeholder="••••••••"
                value={password}
                onChange={e => setPassword(e.target.value)}
              />
              <button
                type="button"
                className={styles.eyeBtn}
                onClick={() => setShowPw(v => !v)}
                aria-label={showPw ? 'Hide password' : 'Show password'}
              >
                {showPw ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>
          </div>

          <button
            type="submit"
            className="btn btn-primary btn-full"
            disabled={busy || !password}
          >
            {busy ? 'Verifying…' : 'Unlock Session'}
          </button>
        </form>

        <button className={`btn btn-ghost ${styles.signOutBtn}`} onClick={handleSignOut}>
          Sign in as a different user
        </button>
      </div>
    </div>
  )
}
