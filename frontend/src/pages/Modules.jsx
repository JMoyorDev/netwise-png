import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { supabase } from '../lib/supabaseClient'
import { useProgress } from '../hooks/useProgress'
import { Check, Lock } from 'lucide-react'
import { getModuleImage } from '../lib/moduleImages'
import styles from './Modules.module.css'

export default function Modules() {
  const [modules, setModules] = useState([])
  const [loading, setLoading] = useState(true)
  const { progressMap } = useProgress()

  useEffect(() => {
    supabase.from('modules').select('id, title, category, order_index, content').order('order_index')
      .then(({ data, error }) => {
        if (!error) setModules(data || [])
        setLoading(false)
      })
  }, [])

  if (loading) return <div className="page-loading"><div className="spinner" /></div>

  const completedCount = modules.filter(mod => {
    const prog = progressMap.get(mod.id)
    return prog?.badge_earned || prog?.quiz_passed
  }).length

  return (
    <div className={styles.page}>
      <div className={styles.pathCard}>
        <div>
          <div className={styles.pathLabel}>Learning Path</div>
          <p className={styles.pathTitle}>Follow each lesson in order to build your cybersecurity knowledge step by step.</p>
        </div>
        <div className={styles.pathStats}>
          <div className={styles.statBox}>
            <strong>{modules.length}</strong>
            <span>Lessons</span>
          </div>
          <div className={styles.statBox}>
            <strong>{completedCount}</strong>
            <span>Completed</span>
          </div>
        </div>
      </div>

      <p className={styles.intro}>
        Work through each module in order to learn how to stay safe from common online threats affecting Papua New Guinea, including fake messages, mobile money scams, phishing and social media impersonation.
      </p>

      {modules.length === 0 ? (
        <div className="alert alert-info">No modules published yet. Check back soon!</div>
      ) : (
        <div className={styles.list}>
          {modules.map((mod, idx) => {
            const prog   = progressMap.get(mod.id)
            const read   = prog?.module_read  ?? false
            const passed = prog?.quiz_passed  ?? false
            const badge  = prog?.badge_earned ?? false
            const score  = prog?.quiz_score   ?? null

            const prevMod  = modules[idx - 1]
            const prevProg = prevMod ? progressMap.get(prevMod.id) : null
            const locked   = idx > 0 && !prevProg?.badge_earned

            return (
              <div key={mod.id} className={`card ${styles.moduleCard} ${locked ? styles.locked : ''}`}>
                {getModuleImage(mod) && (
                  <img src={getModuleImage(mod)} alt="" className={styles.moduleImage} />
                )}
                <div className={`${styles.step} ${badge ? styles.stepDone : ''}`}>
                  {badge ? <Check size={16} strokeWidth={2.5} /> : idx + 1}
                </div>

                <div className={styles.info}>
                  <div className={styles.meta}>
                    <span className="chip chip-blue">{mod.category || 'Cybersecurity'}</span>
                    {badge  && <span className="chip chip-green">Badge Earned</span>}
                    {!badge && passed && <span className="chip chip-yellow">Quiz Passed</span>}
                    {!badge && read && !passed && <span className="chip chip-yellow">Module Read</span>}
                    {locked && (
                      <span className="chip chip-gray">
                        <Lock size={10} style={{ marginRight: 3 }} />Locked
                      </span>
                    )}
                  </div>
                  <h3 className={styles.title}>{mod.title}</h3>
                  <p className={styles.preview}>
                    {mod.content ? mod.content.replace(/<[^>]+>/g, '').slice(0, 120) + '…' : 'No preview available.'}
                  </p>
                  <p className={styles.objective}>
                    Lesson focus: {mod.category
                      ? `${mod.category} fundamentals for everyday PNG users`
                      : 'practical awareness for everyday online safety'}
                  </p>
                  {score !== null && (
                    <p className={styles.scoreNote}>Last quiz score: <strong>{score}%</strong></p>
                  )}
                </div>

                <div className={styles.action}>
                  {locked ? (
                    <button className="btn btn-ghost btn-sm" disabled>
                      Complete module {idx} first
                    </button>
                  ) : badge ? (
                    <Link to={`/modules/${mod.id}`} className="btn btn-ghost btn-sm">Review</Link>
                  ) : read ? (
                    <Link to={`/quiz/${mod.id}`}    className="btn btn-primary btn-sm">Take Quiz</Link>
                  ) : (
                    <Link to={`/modules/${mod.id}`} className="btn btn-primary btn-sm">Start Reading</Link>
                  )}
                </div>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
