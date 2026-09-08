import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import { Eye, EyeOff, Shield } from 'lucide-react'
import styles from './Auth.module.css'

function passwordStrength(pw) {
  if (!pw) return { label: '', level: 0 }
  let score = 0
  if (pw.length >= 8)          score++
  if (/[A-Z]/.test(pw))        score++
  if (/[0-9]/.test(pw))        score++
  if (/[^A-Za-z0-9]/.test(pw)) score++
  const labels = ['', 'Weak', 'Fair', 'Good', 'Strong']
  return { label: labels[score] || 'Weak', level: score }
}

export default function Register() {
  const { signUp } = useAuth()
  const navigate   = useNavigate()

  const [form, setForm]     = useState({ fullName: '', email: '', password: '', confirm: '' })
  const [error, setError]   = useState('')
  const [success, setSuccess] = useState('')
  const [loading, setLoading] = useState(false)
  const [showPassword, setShowPassword] = useState(false)
  const [showConfirm, setShowConfirm]   = useState(false)

  const strength = passwordStrength(form.password)

  function handle(e) { setForm(f => ({ ...f, [e.target.name]: e.target.value })) }

  async function submit(e) {
    e.preventDefault()
    setError('')
    setSuccess('')
    if (!form.fullName.trim())         return setError('Please enter your full name.')
    if (form.password.length < 6)      return setError('Password must be at least 6 characters.')
    if (form.password !== form.confirm) return setError('Passwords do not match.')
    setLoading(true)
    try {
      await signUp(form.email, form.password, form.fullName.trim())
      setSuccess('Account created! Check your email to confirm your address, then sign in.')
      setTimeout(() => navigate('/login'), 3500)
    } catch (err) {
      setError(err.message || 'Registration failed. Please try again.')
    } finally {
      setLoading(false)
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

        <h2 className={styles.heading}>Create your account</h2>
        <p className={styles.sub}>Start your cybersecurity learning journey — it&apos;s free</p>

        {error   && <div className="alert alert-error">{error}</div>}
        {success && <div className="alert alert-success">{success}</div>}

        <form onSubmit={submit} noValidate>
          <div className="form-group">
            <label htmlFor="fullName">Full Name</label>
            <input id="fullName" name="fullName" type="text" autoComplete="name" required
              placeholder="e.g. John Moyor" value={form.fullName} onChange={handle} />
          </div>

          <div className="form-group">
            <label htmlFor="email">Email address</label>
            <input id="email" name="email" type="email" autoComplete="email" required
              placeholder="you@example.com" value={form.email} onChange={handle} />
          </div>

          <div className="form-group">
            <label htmlFor="password">Password</label>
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
            {form.password && (
              <div className={styles.strengthBar}>
                <div className={styles.strengthTrack}>
                  {[1, 2, 3, 4].map(n => (
                    <div key={n} className={`${styles.strengthSegment} ${
                      strength.level >= n ? styles[`strength${strength.label}`] : ''
                    }`} />
                  ))}
                </div>
                <span className={styles.strengthLabel}>{strength.label}</span>
              </div>
            )}
          </div>

          <div className="form-group">
            <label htmlFor="confirm">Confirm Password</label>
            <div className={styles.passwordWrapper}>
              <input id="confirm" name="confirm" type={showConfirm ? 'text' : 'password'}
                autoComplete="new-password" required placeholder="Repeat your password"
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
            {loading ? 'Creating account…' : 'Create Account'}
          </button>
        </form>

        <p className={styles.footer}>
          Already have an account? <Link to="/login">Sign in</Link>
        </p>
      </div>

      <p className={styles.mission}>
        Helping Papua New Guineans stay safe online — aligned with the PNG National Cyber Security Strategy 2024–2030
      </p>
    </div>
  )
}
