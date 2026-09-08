import { useState, useEffect } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import { supabase } from '../../lib/supabaseClient'
import { Eye, EyeOff, Shield } from 'lucide-react'
import styles from './Auth.module.css'

export default function ResetPassword() {
  const { updatePassword } = useAuth()
  const navigate = useNavigate()

  const [form, setForm]                 = useState({ password: '', confirm: '' })
  const [error, setError]               = useState('')
  const [success, setSuccess]           = useState('')
  const [loading, setLoading]           = useState(false)
  const [showPassword, setShowPassword] = useState(false)
  const [showConfirm, setShowConfirm]   = useState(false)
  const [validSession, setValidSession] = useState(false)
  const [checking, setChecking]         = useState(true)

  useEffect(() => {
    const { data: { subscription } } = supabase.auth.onAuthStateChange((event) => {
      if (event === 'PASSWORD_RECOVERY') setValidSession(true)
      setChecking(false)
    })
    supabase.auth.getSession().then(({ data: { session } }) => {
      if (session) setValidSession(true)
      setChecking(false)
    })
    return () => subscription.unsubscribe()
  }, [])

  function handle(e) { setForm(f => ({ ...f, [e.target.name]: e.target.value })) }

  async function submit(e) {
    e.preventDefault()
    setError('')
    if (form.password.length < 6)       return setError('Password must be at least 6 characters.')
    if (form.password !== form.confirm) return setError('Passwords do not match.')
    setLoading(true)
    try {
      await updatePassword(form.password)
      setSuccess('Password updated! Redirecting to sign in…')
      setTimeout(() => navigate('/login'), 2500)
    } catch (err) {
      setError(err.message || 'Could not update password. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  if (checking) return <div className="page-loading"><div className="spinner" /></div>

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

        <h2 className={styles.heading}>Choose a new password</h2>
        <p className={styles.sub}>Make it something strong and memorable.</p>

        {error   && <div className="alert alert-error">{error}</div>}
        {success && <div className="alert alert-success">{success}</div>}

        {!validSession && !success && (
          <div className="alert alert-error">
            This reset link is invalid or has expired.{' '}
            <Link to="/forgot-password">Request a new one.</Link>
          </div>
        )}

        {validSession && !success && (
          <form onSubmit={submit} noValidate>
            <div className="form-group">
              <label htmlFor="password">New Password</label>
              <div className={styles.passwordWrapper}>
                <input id="password" name="password" type={showPassword ? 'text' : 'password'}
                  autoComplete="new-password" required placeholder="At least 6 characters"
                  value={form.password} onChange={handle} />
                <button type="button" className={styles.eyeBtn}
                  onClick={() => setShowPassword(v => !v)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}>
                  {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>

            <div className="form-group">
              <label htmlFor="confirm">Confirm New Password</label>
              <div className={styles.passwordWrapper}>
                <input id="confirm" name="confirm" type={showConfirm ? 'text' : 'password'}
                  autoComplete="new-password" required placeholder="Repeat your new password"
                  value={form.confirm} onChange={handle} />
                <button type="button" className={styles.eyeBtn}
                  onClick={() => setShowConfirm(v => !v)}
                  aria-label={showConfirm ? 'Hide password' : 'Show password'}>
                  {showConfirm ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
              {form.confirm && (
                <p className={form.password === form.confirm ? styles.matchOk : styles.matchErr}>
                  {form.password === form.confirm ? 'Passwords match' : 'Passwords do not match'}
                </p>
              )}
            </div>

            <button type="submit" className="btn btn-primary btn-full" disabled={loading}>
              {loading ? 'Updating…' : 'Update Password'}
            </button>
          </form>
        )}

        <p className={styles.footer}>
          <Link to="/login">Back to Sign In</Link>
        </p>
      </div>

      <p className={styles.mission}>
        Helping Papua New Guineans stay safe online — aligned with the PNG National Cyber Security Strategy 2024–2030
      </p>
    </div>
  )
}
