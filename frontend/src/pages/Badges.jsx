import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { supabase } from '../lib/supabaseClient'
import { useProgress } from '../hooks/useProgress'
import { ShieldCheck, KeyRound, Brain, Award, CheckCircle, Circle } from 'lucide-react'
import styles from './Badges.module.css'

// Badge definitions — using Lucide icons instead of emoji
const BADGE_META = [
  { Icon: ShieldCheck, color: '#2563eb', title: 'Phishing Fighter',  desc: 'Completed the Phishing Awareness module' },
  { Icon: KeyRound,    color: '#16a34a', title: 'Password Guardian', desc: 'Completed the Password Security module' },
  { Icon: Brain,       color: '#7c3aed', title: 'Social Shield',     desc: 'Completed the Social Engineering module' },
]

export default function Badges() {
  const { progressMap, loading } = useProgress()
  const [modules, setModules]    = useState([])

  useEffect(() => {
    supabase.from('modules').select('id, title, order_index').order('order_index')
      .then(({ data }) => setModules(data || []))
  }, [])

  if (loading) return <div className="page-loading"><div className="spinner" /></div>

  const earned = modules.filter(m => progressMap.get(m.id)?.badge_earned).length

  return (
    <div className={styles.page}>
      <div className={styles.summary}>
        <span className={styles.summaryNum}>{earned}</span>
        <span className={styles.summaryOf}>/ {modules.length}</span>
        <span className={styles.summaryLabel}>badges earned</span>
      </div>

      <div className={styles.grid}>
        {modules.map((mod, idx) => {
          const prog   = progressMap.get(mod.id)
          const isEarned = prog?.badge_earned ?? false
          const read   = prog?.module_read    ?? false
          const passed = prog?.quiz_passed    ?? false
          const meta   = BADGE_META[idx] || { Icon: Award, color: '#64748b', title: mod.title, desc: '' }
          const score  = prog?.quiz_score ?? null

          const stepsComplete = (read ? 1 : 0) + (passed ? 1 : 0) + (isEarned ? 1 : 0)
          const pct = Math.round((stepsComplete / 3) * 100)

          const { Icon: BadgeIcon } = meta

          return (
            <div key={mod.id} className={`card ${styles.badgeCard} ${!isEarned ? styles.locked : ''}`}>
              <div className={styles.badgeIcon} style={{
                borderColor: isEarned ? meta.color : 'var(--border)',
                background:  isEarned ? `${meta.color}15` : 'var(--bg-subtle)',
              }}>
                <BadgeIcon
                  size={28}
                  strokeWidth={1.75}
                  color={isEarned ? meta.color : 'var(--text-muted)'}
                />
              </div>

              <div className={styles.badgeInfo}>
                <div className={styles.badgeName} style={{ color: isEarned ? meta.color : 'var(--text-muted)' }}>
                  {meta.title}
                </div>
                <div className={styles.badgeMod}>{mod.title}</div>
                <div className={styles.badgeDesc}>{meta.desc}</div>

                {isEarned ? (
                  <span className="chip chip-green" style={{ marginTop: '0.5rem' }}>Earned</span>
                ) : (
                  <div className={styles.progress}>
                    <div className={styles.progressSteps}>
                      <Step done={read}    label="Module Read" />
                      <Step done={passed}  label="Quiz Passed" />
                      <Step done={false}   label="Badge Earned" />
                    </div>
                    <div className="progress-bar-track" style={{ marginTop: '0.5rem' }}>
                      <div className="progress-bar-fill" style={{ width: `${pct}%` }} />
                    </div>
                    {score !== null && (
                      <div className={styles.scoreNote}>Last score: {score}%{!passed && ` (need 80%)`}</div>
                    )}
                    <Link to={read ? `/quiz/${mod.id}` : `/modules/${mod.id}`}
                      className="btn btn-ghost btn-sm" style={{ marginTop: '0.75rem' }}>
                      {read ? 'Take Quiz' : 'Read Module'}
                    </Link>
                  </div>
                )}
              </div>
            </div>
          )
        })}

        {modules.length === 0 && (
          <div className="alert alert-info">No modules published yet. Badges will appear here.</div>
        )}
      </div>
    </div>
  )
}

function Step({ done, label }) {
  return (
    <div className={`${styles.step} ${done ? styles.stepDone : ''}`}>
      <span className={styles.stepDot}>
        {done
          ? <CheckCircle size={13} strokeWidth={2} color="var(--green-600)" />
          : <Circle size={13} strokeWidth={1.5} color="var(--text-muted)" />
        }
      </span>
      <span className={styles.stepLabel}>{label}</span>
    </div>
  )
}
