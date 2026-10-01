import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { supabase } from '../../lib/supabaseClient'
import { apiRequest } from '../../lib/api'
import { FileText, HelpCircle, Users, TrendingUp, ArrowRight } from 'lucide-react'
import styles from './AdminDashboard.module.css'

const STAT_ICONS = {
  modules:  FileText,
  quizzes:  HelpCircle,
  users:    Users,
  progress: TrendingUp,
}

export default function AdminDashboard() {
  const [stats, setStats]     = useState({ modules: 0, quizzes: 0, users: 0, progress: 0 })
  const [recent, setRecent]   = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function load() {
      const [
        { count: modules },
        quizStats,
        { count: users },
        { count: progress },
        { data: recentUsers },
      ] = await Promise.all([
        supabase.from('modules').select('*',   { count: 'exact', head: true }),
        apiRequest('/api/quizzes/count'),
        supabase.from('profiles').select('*',  { count: 'exact', head: true }),
        supabase.from('progress').select('*',  { count: 'exact', head: true }),
        supabase.from('profiles').select('id, full_name, email, role, created_at')
          .order('created_at', { ascending: false }).limit(5),
      ])
      setStats({ modules: modules || 0, quizzes: quizStats.count || 0, users: users || 0, progress: progress || 0 })
      setRecent(recentUsers || [])
      setLoading(false)
    }
    load()
  }, [])

  if (loading) return <div className="page-loading"><div className="spinner" /></div>

  return (
    <div className={styles.page}>
      <div className={styles.statsGrid}>
        <StatCard key="modules"  statKey="modules"  label="Published Modules" value={stats.modules}  link="/admin/modules" />
        <StatCard key="quizzes"  statKey="quizzes"  label="Quiz Questions"    value={stats.quizzes}  link="/admin/quizzes" />
        <StatCard key="users"    statKey="users"    label="Registered Users"  value={stats.users}    link="/admin/users" />
        <StatCard key="progress" statKey="progress" label="Progress Records"  value={stats.progress} link={null} />
      </div>

      <div className={`card ${styles.actionsCard}`}>
        <h3 className={styles.cardTitle}>Quick Actions</h3>
        <div className={styles.actions}>
          <Link to="/admin/modules" className="btn btn-primary">+ New Module</Link>
          <Link to="/admin/quizzes" className="btn btn-primary">+ New Quiz Question</Link>
          <Link to="/admin/users"   className="btn btn-ghost">View All Users</Link>
        </div>
      </div>

      <div className="card">
        <h3 className={styles.cardTitle}>Recently Registered Users</h3>
        {recent.length === 0 ? (
          <p style={{ color: 'var(--text-muted)', fontSize: '0.875rem' }}>No users yet.</p>
        ) : (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Email</th>
                  <th>Role</th>
                  <th>Joined</th>
                </tr>
              </thead>
              <tbody>
                {recent.map(u => (
                  <tr key={u.id}>
                    <td style={{ fontWeight: 600 }}>{u.full_name || '—'}</td>
                    <td style={{ color: 'var(--text-secondary)' }}>{u.email}</td>
                    <td>
                      <span className={u.role === 'admin' ? 'chip chip-yellow' : 'chip chip-gray'}>{u.role}</span>
                    </td>
                    <td style={{ color: 'var(--text-muted)', fontSize: '0.8rem' }}>
                      {new Date(u.created_at).toLocaleDateString()}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  )
}

function StatCard({ statKey, label, value, link }) {
  const Icon = STAT_ICONS[statKey] || FileText
  const inner = (
    <div className={`card ${styles.statCard}`}>
      <div className={styles.statTop}>
        <div className={styles.statIcon}><Icon size={18} strokeWidth={1.75} color="var(--text-secondary)" /></div>
        {link && <ArrowRight size={14} color="var(--text-muted)" className={styles.statArrow} />}
      </div>
      <span className={styles.statValue}>{value}</span>
      <span className={styles.statLabel}>{label}</span>
    </div>
  )
  return link ? <Link to={link} className={styles.statLink}>{inner}</Link> : inner
}
