import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { supabase } from '../lib/supabaseClient'
import { useProgress } from '../hooks/useProgress'
import { BookOpen, CheckSquare, FlaskConical, Award, BarChart2 } from 'lucide-react'
import { getModuleImage } from '../lib/moduleImages'
import styles from './Progress.module.css'

export default function Progress() {
  const { progressMap, loading } = useProgress()
  const [modules, setModules]    = useState([])

  useEffect(() => {
    supabase.from('modules').select('id, title, category, order_index').order('order_index')
      .then(({ data }) => setModules(data || []))
  }, [])

  const totalModules  = modules.length
  const badgesEarned  = [...progressMap.values()].filter(p => p.badge_earned).length
  const modulesRead   = [...progressMap.values()].filter(p => p.module_read).length
  const quizzesPassed = [...progressMap.values()].filter(p => p.quiz_passed).length
  const avgScore = (() => {
    const scores = [...progressMap.values()].filter(p => p.quiz_score !== null).map(p => p.quiz_score)
    return scores.length ? Math.round(scores.reduce((a, b) => a + b, 0) / scores.length) : null
  })()

  if (loading) return <div className="page-loading"><div className="spinner" /></div>

  return (
    <div className={styles.page}>
      <div className={styles.statsRow}>
        <Stat Icon={BookOpen}    label="Total Modules"  value={totalModules}                        note="" />
        <Stat Icon={CheckSquare} label="Modules Read"   value={modulesRead}                         note={`of ${totalModules}`} />
        <Stat Icon={FlaskConical}label="Quizzes Passed" value={quizzesPassed}                       note={`of ${totalModules}`} />
        <Stat Icon={Award}       label="Badges Earned"  value={badgesEarned}                        note={`of ${totalModules}`} />
        <Stat Icon={BarChart2}   label="Average Score"  value={avgScore !== null ? `${avgScore}%` : '—'} note="" />
      </div>

      <div className="card">
        <h3 className={styles.tableTitle}>Detailed Progress</h3>
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>#</th>
                <th>Module</th>
                <th>Category</th>
                <th>Read</th>
                <th>Quiz Score</th>
                <th>Passed</th>
                <th>Badge</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {modules.map((mod, idx) => {
                const prog  = progressMap.get(mod.id)
                const read  = prog?.module_read  ?? false
                const score = prog?.quiz_score   ?? null
                const pass  = prog?.quiz_passed  ?? false
                const badge = prog?.badge_earned ?? false
                return (
                  <tr key={mod.id}>
                    <td style={{ color: 'var(--text-muted)' }}>{idx + 1}</td>
                    <td>
                      <div className={styles.moduleCell}>
                        {getModuleImage(mod) && <img src={getModuleImage(mod)} alt="" className={styles.moduleImage} />}
                        <span>{mod.title}</span>
                      </div>
                    </td>
                    <td><span className="chip chip-blue">{mod.category || '—'}</span></td>
                    <td style={{ color: read  ? 'var(--green-600)' : 'var(--text-muted)' }}>{read  ? 'Yes' : '—'}</td>
                    <td>{score !== null ? `${score}%` : '—'}</td>
                    <td style={{ color: pass  ? 'var(--green-600)' : 'var(--text-muted)' }}>{pass  ? 'Yes' : '—'}</td>
                    <td style={{ color: badge ? 'var(--green-600)' : 'var(--text-muted)' }}>{badge ? 'Earned' : '—'}</td>
                    <td>
                      {badge ? (
                        <Link to={`/modules/${mod.id}`} className="btn btn-ghost btn-sm">Review</Link>
                      ) : read ? (
                        <Link to={`/quiz/${mod.id}`}    className="btn btn-primary btn-sm">Quiz</Link>
                      ) : (
                        <Link to={`/modules/${mod.id}`} className="btn btn-primary btn-sm">Read</Link>
                      )}
                    </td>
                  </tr>
                )
              })}
              {modules.length === 0 && (
                <tr><td colSpan={8} style={{ textAlign: 'center', color: 'var(--text-muted)', padding: '2rem' }}>No modules yet.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}

function Stat({ Icon, label, value, note }) {
  return (
    <div className={`card ${styles.stat}`}>
      <span className={styles.statIcon}><Icon size={20} strokeWidth={1.75} /></span>
      <span className={styles.statValue}>{value}</span>
      <span className={styles.statLabel}>{label}</span>
      {note && <span className={styles.statNote}>{note}</span>}
    </div>
  )
}
