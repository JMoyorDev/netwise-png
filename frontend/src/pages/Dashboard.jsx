import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { supabase } from '../lib/supabaseClient'
import { useAuth } from '../context/AuthContext'
import { useProgress } from '../hooks/useProgress'
import { BookOpen, CheckCircle, FlaskConical, Award, Lock, BookMarked, Clock } from 'lucide-react'
import styles from './Dashboard.module.css'

export default function Dashboard() {
  const { profile } = useAuth()
  const { progressMap, loading } = useProgress()
  const [modules, setModules] = useState([])

  useEffect(() => {
    supabase.from('modules').select('id, title, category, order_index').order('order_index')
      .then(({ data }) => setModules(data || []))
  }, [])

  const totalModules  = modules.length
  const badgesEarned  = [...progressMap.values()].filter(p => p.badge_earned).length
  const modulesRead   = [...progressMap.values()].filter(p => p.module_read).length
  const quizzesPassed = [...progressMap.values()].filter(p => p.quiz_passed).length
  const overallPct    = totalModules > 0 ? Math.round((badgesEarned / totalModules) * 100) : 0
  const nextModule    = modules.find(mod => !(progressMap.get(mod.id)?.badge_earned))

  if (loading) return <div className="page-loading"><div className="spinner" /><span>Loading your dashboard…</span></div>

  return (
    <div className={styles.page}>
      <div className={`card ${styles.heroCard}`}>
        <div className={styles.heroContent}>
          <div className={styles.heroEyebrow}>Learning momentum</div>
          <h3 className={styles.heroTitle}>Keep your cyber safety journey moving forward</h3>
          <p className={styles.heroText}>
            {badgesEarned > 0
              ? `You've earned ${badgesEarned} badge${badgesEarned !== 1 ? 's' : ''} and are ${overallPct}% of the way through your PNG-focused learning path.`
              : 'Start your first module to build practical habits for staying safe from scams, fake messages and online fraud.'}
          </p>
        </div>
        <div className={styles.heroActionCard}>
          <div className={styles.heroMetric}>{overallPct}%</div>
          <div className={styles.heroMiniLabel}>course progress</div>
          <Link to={nextModule ? `/modules/${nextModule.id}` : '/modules'} className="btn btn-primary btn-sm">
            {nextModule ? `Continue` : 'Explore modules'}
          </Link>
        </div>
      </div>

      <div className={styles.statsGrid}>
        <StatCard Icon={BookOpen}     label="Modules Available" value={totalModules}  color="blue" />
        <StatCard Icon={CheckCircle}  label="Modules Read"      value={modulesRead}   color="green" />
        <StatCard Icon={FlaskConical} label="Quizzes Passed"    value={quizzesPassed} color="yellow" />
        <StatCard Icon={Award}        label="Badges Earned"     value={badgesEarned}  color="green" />
      </div>

      <div className={`card ${styles.overallCard}`}>
        <div className={styles.overallHeader}>
          <h3>Overall Completion</h3>
          <span className={styles.overallPct}>{overallPct}%</span>
        </div>
        <div className="progress-bar-track">
          <div className="progress-bar-fill" style={{ width: `${overallPct}%` }} />
        </div>
        <p className={styles.overallNote}>
          {badgesEarned} of {totalModules} module{totalModules !== 1 ? 's' : ''} fully completed.
        </p>
      </div>

      <div className={`card ${styles.modulesCard}`}>
        <div className={styles.cardHeaderRow}>
          <h3 className={styles.cardTitle}>Your Learning Progress</h3>
          <span className={styles.cardTag}>{modules.length} modules</span>
        </div>

        {modules.length === 0 ? (
          <div className="alert alert-info">No modules available yet.</div>
        ) : (
          <div className={styles.moduleList}>
            {modules.map((mod, idx) => {
              const prog   = progressMap.get(mod.id)
              const read   = prog?.module_read  ?? false
              const passed = prog?.quiz_passed  ?? false
              const badge  = prog?.badge_earned ?? false
              const score  = prog?.quiz_score   ?? null
              const pct    = badge ? 100 : passed ? 66 : read ? 33 : 0

              const prevMod  = modules[idx - 1]
              const prevProg = prevMod ? progressMap.get(prevMod.id) : null
              const locked   = idx > 0 && !prevProg?.badge_earned

              return (
                <div key={mod.id} className={styles.moduleRow}>
                  <div className={styles.moduleInfo}>
                    <div className={styles.moduleTopLine}>
                      <span className={styles.moduleIndex}>0{idx + 1}</span>
                      <div className={styles.moduleTitle}>{mod.title}</div>
                    </div>
                    <div className={styles.moduleMeta}>
                      {locked ? (
                        <span className="chip chip-gray">
                          <Lock size={10} style={{ marginRight: 3 }} />Locked
                        </span>
                      ) : badge ? (
                        <span className="chip chip-green">Badge Earned</span>
                      ) : read ? (
                        <span className="chip chip-yellow">Read</span>
                      ) : (
                        <span className="chip chip-gray">
                          <Clock size={10} style={{ marginRight: 3 }} />Upcoming
                        </span>
                      )}
                      {!locked && (
                        <>
                          <span className={read ? 'chip chip-green' : 'chip chip-gray'}>
                            <BookMarked size={10} style={{ marginRight: 3 }} />
                            {read ? 'Read' : 'Unread'}
                          </span>
                          <span className={passed ? 'chip chip-green' : 'chip chip-gray'}>
                            <CheckCircle size={10} style={{ marginRight: 3 }} />
                            Quiz {passed ? 'Passed' : 'Not Passed'}
                          </span>
                        </>
                      )}
                      {score !== null && <span className="chip chip-blue">Score: {score}%</span>}
                    </div>
                  </div>

                  <div className={styles.moduleActions}>
                    <div className={styles.moduleProgress}>
                      <div className="progress-bar-track" style={{ width: 120 }}>
                        <div className="progress-bar-fill" style={{ width: `${pct}%` }} />
                      </div>
                      <span className={styles.modulePct}>{pct}%</span>
                    </div>

                    {locked ? (
                      <button className="btn btn-ghost btn-sm" disabled>Locked</button>
                    ) : badge ? (
                      <Link to={`/modules/${mod.id}`} className="btn btn-ghost btn-sm">Review</Link>
                    ) : read ? (
                      <Link to={`/quiz/${mod.id}`} className="btn btn-primary btn-sm">Take Quiz</Link>
                    ) : (
                      <Link to={`/modules/${mod.id}`} className="btn btn-primary btn-sm">Read Module</Link>
                    )}
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </div>
    </div>
  )
}

function StatCard({ Icon, label, value, color }) {
  const colorClass = { green: styles.statGreen, blue: styles.statBlue, yellow: styles.statYellow }[color] || ''
  return (
    <div className={`card ${styles.statCard} ${colorClass}`}>
      <span className={styles.statIcon}><Icon size={20} strokeWidth={1.75} /></span>
      <span className={styles.statValue}>{value}</span>
      <span className={styles.statLabel}>{label}</span>
    </div>
  )
}
