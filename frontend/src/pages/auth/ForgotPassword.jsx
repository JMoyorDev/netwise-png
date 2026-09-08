import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import { Shield } from 'lucide-react'
import styles from './Auth.module.css'

export default function ForgotPassword() {
  const { resetPassword } = useAuth()

  const [email, setEmail]     = useState('')
  const [error, setError]     = useState('')
  const [success, setSuccess] = useState('')
  const [loading, setLoading] = useState(false)

  async function submit(e) {
    e.preventDefault()
    setError('')
    setSuccess('')
    setLoading(true)
    try {
      await resetPassword(email.trim())
      setSuccess('Check your inbox — we sent a password reset link.')
    } catch (err) {
      setError(err.message || 'Could not send reset email. Please try again.')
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

        <h2 className={styles.heading}>Reset your password</h2>
        <p className={styles.sub}>
          Enter the email address on your account and we&apos;ll send you a reset link.
        </p>

        {error   && <div className="alert alert-error">{error}</div>}
        {success && <div className="alert alert-success">{success}</div>}

        {!success && (
          <form onSubmit={submit} noValidate>
            <div className="form-group">
              <label htmlFor="email">Email address</label>
              <input id="email" name="email" type="email" autoComplete="email" required
                placeholder="you@example.com" value={email}
                onChange={e => setEmail(e.target.value)} />
            </div>
            <button type="submit" className="btn btn-primary btn-full" disabled={loading}>
              {loading ? 'Sending…' : 'Send Reset Link'}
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
