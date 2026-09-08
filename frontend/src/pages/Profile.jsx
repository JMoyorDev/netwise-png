import { useEffect, useState, useRef } from 'react'
import { Link } from 'react-router-dom'
import { supabase } from '../lib/supabaseClient'
import { useAuth } from '../context/AuthContext'
import { useProgress } from '../hooks/useProgress'
import { useTheme } from '../hooks/useTheme'
import { Eye, EyeOff, Camera, BookOpen, CheckCircle, Award, BarChart3, ArrowRight, Moon, Sun } from 'lucide-react'
import styles from './Profile.module.css'

function getPasswordStrength(password) {
  if (!password) return { score: 0, label: 'Enter a password', color: 'muted' }
  let score = 0
  if (password.length >= 8)            score += 1
  if (/[A-Z]/.test(password))          score += 1
  if (/[0-9]/.test(password))          score += 1
  if (/[^A-Za-z0-9]/.test(password))   score += 1
  if (password.length >= 12)           score += 1
  if (score <= 2) return { score, label: 'Weak',   color: 'error'   }
  if (score <= 4) return { score, label: 'Good',   color: 'warning' }
  return                { score, label: 'Strong', color: 'success' }
}

export default function Profile() {
  const { profile, updateProfile, uploadAvatar, updatePassword } = useAuth()
  const { progressMap } = useProgress()
  const { isDark, toggle } = useTheme()
  const [modules, setModules] = useState([])

  useEffect(() => {
    supabase.from('modules').select('id, title, category, order_index').order('order_index')
      .then(({ data }) => setModules(data || []))
  }, [])

  // Name form
  const [name, setName]         = useState(profile?.full_name || '')
  const [nameMsg, setNameMsg]   = useState({ type: '', text: '' })
  const [nameBusy, setNameBusy] = useState(false)

  async function saveName(e) {
    e.preventDefault()
    if (!name.trim()) return setNameMsg({ type: 'error', text: 'Name cannot be empty.' })
    setNameBusy(true)
    setNameMsg({ type: '', text: '' })
    try {
      await updateProfile({ full_name: name.trim() })
      setNameMsg({ type: 'success', text: 'Display name updated.' })
    } catch (err) {
      setNameMsg({ type: 'error', text: err.message })
    } finally {
      setNameBusy(false)
    }
  }

  // Avatar upload
  const fileRef                       = useRef(null)
  const [preview, setPreview]         = useState(profile?.avatar_url || null)
  const [avatarMsg, setAvatarMsg]     = useState({ type: '', text: '' })
  const [avatarBusy, setAvatarBusy]   = useState(false)

  function pickFile(e) {
    const file = e.target.files?.[0]
    if (!file) return
    if (!file.type.startsWith('image/'))      return setAvatarMsg({ type: 'error', text: 'Please choose an image file.' })
    if (file.size > 2 * 1024 * 1024)          return setAvatarMsg({ type: 'error', text: 'Image must be under 2 MB.' })
    setPreview(URL.createObjectURL(file))
    uploadAvatarFile(file)
  }

  async function uploadAvatarFile(file) {
    setAvatarBusy(true)
    setAvatarMsg({ type: '', text: '' })
    try {
      const url = await uploadAvatar(file)
      await updateProfile({ avatar_url: url })
      setAvatarMsg({ type: 'success', text: 'Profile picture updated.' })
    } catch (err) {
      setAvatarMsg({ type: 'error', text: err.message })
    } finally {
      setAvatarBusy(false)
    }
  }

  async function removeAvatar() {
    setAvatarBusy(true)
    setAvatarMsg({ type: '', text: '' })
    try {
      await updateProfile({ avatar_url: null })
      setPreview(null)
      setAvatarMsg({ type: 'success', text: 'Profile picture removed.' })
    } catch (err) {
      setAvatarMsg({ type: 'error', text: err.message })
    } finally {
      setAvatarBusy(false)
    }
  }

  // Password form
  const [pwForm, setPwForm]   = useState({ current: '', next: '', confirm: '' })
  const [pwMsg, setPwMsg]     = useState({ type: '', text: '' })
  const [pwBusy, setPwBusy]   = useState(false)
  const [showPw, setShowPw]   = useState({ current: false, next: false, confirm: false })
  const passwordStrength = getPasswordStrength(pwForm.next)

  function handlePw(e) { setPwForm(f => ({ ...f, [e.target.name]: e.target.value })) }
  function togglePw(field) { setShowPw(s => ({ ...s, [field]: !s[field] })) }

  async function savePassword(e) {
    e.preventDefault()
    setPwMsg({ type: '', text: '' })
    if (!pwForm.next || pwForm.next.length < 8)
      return setPwMsg({ type: 'error', text: 'Password must be at least 8 characters long.' })
    if (passwordStrength.score < 3)
      return setPwMsg({ type: 'error', text: 'Please choose a stronger password with uppercase letters, numbers, or symbols.' })
    if (pwForm.next !== pwForm.confirm)
      return setPwMsg({ type: 'error', text: 'Passwords do not match.' })
    setPwBusy(true)
    try {
      await updatePassword(pwForm.next)
      setPwForm({ current: '', next: '', confirm: '' })
      setPwMsg({ type: 'success', text: 'Password changed successfully.' })
    } catch (err) {
      setPwMsg({ type: 'error', text: err.message })
    } finally {
      setPwBusy(false)
    }
  }

  const initials = profile?.full_name
    ? profile.full_name.split(' ').map(w => w[0]).slice(0, 2).join('').toUpperCase()
    : '?'

  const joinDate = profile?.created_at
    ? new Date(profile.created_at).toLocaleDateString('en-PG', { year: 'numeric', month: 'long', day: 'numeric' })
    : '—'

  const modulesRead = [...progressMap.values()].filter(progress => progress.module_read).length
  const quizzesPassed = [...progressMap.values()].filter(progress => progress.quiz_passed).length
  const badgesEarned = [...progressMap.values()].filter(progress => progress.badge_earned).length
  const scores = [...progressMap.values()]
    .filter(progress => progress.quiz_score !== null && progress.quiz_score !== undefined)
    .map(progress => progress.quiz_score)
  const averageScore = scores.length ? Math.round(scores.reduce((sum, score) => sum + score, 0) / scores.length) : null
  const completion = modules.length ? Math.round((badgesEarned / modules.length) * 100) : 0
  const nextModule = modules.find(module => !progressMap.get(module.id)?.badge_earned)
  const earnedModules = modules.filter(module => progressMap.get(module.id)?.badge_earned).slice(0, 3)

  return (
    <div className={styles.page}>
      <div className={styles.header}>
        <h2 className={styles.pageTitle}>My Profile</h2>
        <p className={styles.pageSub}>Your learner profile, progress, and account settings</p>
      </div>

      <div className={styles.grid}>

        {/* Learning summary */}
        <section className={`card ${styles.learningCard}`}>
          <div className={styles.learningHeader}>
            <div>
              <h3 className={styles.sectionTitle}>Learning Snapshot</h3>
              <p className={styles.sectionSub}>A quick view of your NetWise journey.</p>
            </div>
            <Link to="/progress" className="btn btn-ghost btn-sm">View Progress <ArrowRight size={14} /></Link>
          </div>
          <div className={styles.statGrid}>
            <ProfileStat Icon={BookOpen} value={modulesRead} label="Modules read" />
            <ProfileStat Icon={CheckCircle} value={quizzesPassed} label="Quizzes passed" />
            <ProfileStat Icon={Award} value={badgesEarned} label="Badges earned" />
            <ProfileStat Icon={BarChart3} value={averageScore !== null ? `${averageScore}%` : '—'} label="Average score" />
          </div>
          <div className={styles.completionBlock}>
            <div className={styles.completionLabel}><span>Course completion</span><strong>{completion}%</strong></div>
            <div className="progress-bar-track"><div className="progress-bar-fill" style={{ width: `${completion}%` }} /></div>
            <span className={styles.completionNote}>{badgesEarned} of {modules.length || '—'} modules completed</span>
          </div>
        </section>

        {/* Next learning action */}
        <section className={`card ${styles.nextCard}`}>
          <h3 className={styles.sectionTitle}>Continue Learning</h3>
          <p className={styles.sectionSub}>Pick up where your learning path needs you next.</p>
          {nextModule ? (
            <div className={styles.nextModule}>
              <span className={styles.nextIcon}><BookOpen size={20} /></span>
              <div className={styles.nextInfo}>
                <span className={styles.nextEyebrow}>{nextModule.category || 'Learning module'}</span>
                <strong>{nextModule.title}</strong>
                <span>{progressMap.get(nextModule.id)?.module_read ? 'Quiz is ready' : 'Start reading'}</span>
              </div>
              <Link to={progressMap.get(nextModule.id)?.module_read ? `/quiz/${nextModule.id}` : `/modules/${nextModule.id}`} className="btn btn-primary btn-sm">
                {progressMap.get(nextModule.id)?.module_read ? 'Take Quiz' : 'Open Module'}
              </Link>
            </div>
          ) : (
            <div className={styles.emptyState}><Award size={22} /><span>All available modules completed. Great work.</span></div>
          )}
        </section>

        {/* Achievements */}
        <section className={`card ${styles.achievementsCard}`}>
          <div className={styles.learningHeader}>
            <div>
              <h3 className={styles.sectionTitle}>Recent Achievements</h3>
              <p className={styles.sectionSub}>Milestones you have earned so far.</p>
            </div>
            <Link to="/badges" className="btn btn-ghost btn-sm">All Badges <ArrowRight size={14} /></Link>
          </div>
          {earnedModules.length ? (
            <div className={styles.achievementList}>
              {earnedModules.map(module => <div className={styles.achievementItem} key={module.id}><span className={styles.achievementIcon}><Award size={17} /></span><span><strong>{module.title}</strong><small>Badge earned</small></span></div>)}
            </div>
          ) : <div className={styles.emptyState}><Award size={22} /><span>Complete a module quiz to earn your first badge.</span></div>}
        </section>

        {/* Avatar card */}
        <section className={`card ${styles.avatarCard}`}>
          <h3 className={styles.sectionTitle}>Profile Picture</h3>
          <div className={styles.avatarArea}>
            <div className={styles.avatarRing}>
              {preview
                ? <img src={preview} alt="Avatar" className={styles.avatarImg} />
                : <span className={styles.avatarInitials}>{initials}</span>
              }
              {avatarBusy && (
                <div className={styles.avatarOverlay}>
                  <div className="spinner" style={{ width: 24, height: 24, margin: 0 }} />
                </div>
              )}
            </div>
            <div className={styles.avatarActions}>
              <button className="btn btn-primary btn-sm" onClick={() => fileRef.current?.click()} disabled={avatarBusy}>
                <Camera size={14} style={{ marginRight: 4 }} />
                {preview ? 'Change Photo' : 'Upload Photo'}
              </button>
              {preview && (
                <button className="btn btn-ghost btn-sm" onClick={removeAvatar} disabled={avatarBusy}>Remove</button>
              )}
              <input ref={fileRef} type="file" accept="image/*" style={{ display: 'none' }} onChange={pickFile} />
              <p className={styles.avatarHint}>JPG, PNG or GIF · max 2 MB</p>
            </div>
          </div>
          {avatarMsg.text && (
            <div className={`alert alert-${avatarMsg.type === 'error' ? 'error' : 'success'}`} style={{ marginTop: '1rem', marginBottom: 0 }}>
              {avatarMsg.text}
            </div>
          )}
        </section>

        {/* Account info card */}
        <section className={`card ${styles.infoCard}`}>
          <h3 className={styles.sectionTitle}>Account Info</h3>
          <dl className={styles.infoList}>
            <div className={styles.infoRow}>
              <dt>Email</dt>
              <dd>{profile?.email || '—'}</dd>
            </div>
            <div className={styles.infoRow}>
              <dt>Role</dt>
              <dd>
                <span className={`chip ${profile?.role === 'admin' ? 'chip-yellow' : 'chip-green'}`}>
                  {profile?.role === 'admin' ? 'Admin' : 'User'}
                </span>
              </dd>
            </div>
            <div className={styles.infoRow}>
              <dt>Member since</dt>
              <dd>{joinDate}</dd>
            </div>
            <div className={styles.infoRow}>
              <dt>User ID</dt>
              <dd className={styles.userId}>{profile?.id || '—'}</dd>
            </div>
          </dl>
        </section>

        {/* Display name card */}
        <section className={`card ${styles.nameCard}`}>
          <h3 className={styles.sectionTitle}>Display Name</h3>
          <p className={styles.sectionSub}>This is the name shown in the sidebar and on your progress.</p>
          {nameMsg.text && (
            <div className={`alert alert-${nameMsg.type === 'error' ? 'error' : 'success'}`}>{nameMsg.text}</div>
          )}
          <form onSubmit={saveName}>
            <div className="form-group">
              <label htmlFor="displayName">Full Name</label>
              <input id="displayName" type="text" value={name} onChange={e => setName(e.target.value)}
                placeholder="e.g. John Moyor" maxLength={80} />
            </div>
            <button type="submit" className="btn btn-primary" disabled={nameBusy}>
              {nameBusy ? 'Saving…' : 'Save Name'}
            </button>
          </form>
        </section>

        {/* Security / Password card */}
        <section className={`card ${styles.passwordCard}`}>
          <h3 className={styles.sectionTitle}>Security</h3>
          <p className={styles.sectionSub}>Protect your account with a strong password.</p>
          {pwMsg.text && (
            <div className={`alert alert-${pwMsg.type === 'error' ? 'error' : 'success'}`}>{pwMsg.text}</div>
          )}
          <form onSubmit={savePassword}>
            <div className="form-group">
              <label htmlFor="pw-next">New Password</label>
              <div className={styles.pwWrap}>
                <input id="pw-next" name="next" type={showPw.next ? 'text' : 'password'}
                  autoComplete="new-password" value={pwForm.next} onChange={handlePw}
                  placeholder="At least 8 characters" />
                <button type="button" className={styles.eyeBtn} onClick={() => togglePw('next')}
                  aria-label={showPw.next ? 'Hide' : 'Show'}>
                  {showPw.next ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
              <div className={styles.strengthRow}>
                <div className={styles.strengthBar}>
                  <span className={`${styles.strengthFill} ${styles[passwordStrength.color]}`}
                    style={{ width: `${(passwordStrength.score / 5) * 100}%` }} />
                </div>
                <span className={`${styles.strengthLabel} ${styles[passwordStrength.color]}`}>
                  {passwordStrength.label}
                </span>
              </div>
            </div>

            <div className="form-group">
              <label htmlFor="pw-confirm">Confirm Password</label>
              <div className={styles.pwWrap}>
                <input id="pw-confirm" name="confirm" type={showPw.confirm ? 'text' : 'password'}
                  autoComplete="new-password" value={pwForm.confirm} onChange={handlePw}
                  placeholder="Re-enter password" />
                <button type="button" className={styles.eyeBtn} onClick={() => togglePw('confirm')}
                  aria-label={showPw.confirm ? 'Hide' : 'Show'}>
                  {showPw.confirm ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
              {pwForm.confirm && (
                <p className={pwForm.next === pwForm.confirm ? styles.matchOk : styles.matchErr}>
                  {pwForm.next === pwForm.confirm ? 'Passwords match' : 'Passwords do not match'}
                </p>
              )}
            </div>

            <div className={styles.securityTips}>
              <div>Use a unique password you do not reuse elsewhere.</div>
              <div>Add uppercase, numbers, or symbols for extra strength.</div>
              <div>Consider enabling 2FA on your email and banking accounts.</div>
            </div>

            <button type="submit" className="btn btn-primary" disabled={pwBusy}>
              {pwBusy ? 'Updating…' : 'Update Password'}
            </button>
          </form>
        </section>

        {/* Preferences card */}
        <section className={`card ${styles.preferencesCard}`}>
          <h3 className={styles.sectionTitle}>Preferences</h3>
          <p className={styles.sectionSub}>Personalize your learning experience.</p>
          <div className={styles.preferenceList}>
            <div className={styles.preferenceItem}>
              <div>
                <div className={styles.preferenceTitle}>Learning reminders</div>
                <div className={styles.preferenceText}>Get helpful nudges to revisit modules and quizzes.</div>
              </div>
              <span className="chip chip-green">Coming soon</span>
            </div>
            <div className={styles.preferenceItem}>
              <div>
                <div className={styles.preferenceTitle}>Theme</div>
                <div className={styles.preferenceText}>{isDark ? 'Dark mode is currently active.' : 'Light mode is currently active.'}</div>
              </div>
              <button type="button" className="btn btn-ghost btn-sm" onClick={toggle}>
                {isDark ? <Sun size={14} /> : <Moon size={14} />}
                {isDark ? 'Light' : 'Dark'}
              </button>
            </div>
            <div className={styles.preferenceItem}>
              <div>
                <div className={styles.preferenceTitle}>Progress visibility</div>
                <div className={styles.preferenceText}>Keep your learning progress private and secure.</div>
              </div>
              <span className="chip chip-green">Private</span>
            </div>
          </div>
        </section>

      </div>
    </div>
  )
}

function ProfileStat({ Icon, value, label }) {
  return (
    <div className={styles.profileStat}>
      <span className={styles.profileStatIcon}><Icon size={16} /></span>
      <strong>{value}</strong>
      <span>{label}</span>
    </div>
  )
}
