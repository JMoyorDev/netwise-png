import { NavLink } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import {
  Home, LayoutDashboard, BookOpen, Award, BarChart2, User,
  Monitor, FileText, HelpCircle, Users, Shield, LogOut
} from 'lucide-react'
import styles from './Sidebar.module.css'

const userNav = [
  { to: '/home',      label: 'Home',      Icon: Home },
  { to: '/dashboard', label: 'Dashboard', Icon: LayoutDashboard },
  { to: '/modules',   label: 'Modules',   Icon: BookOpen },
  { to: '/badges',    label: 'Badges',    Icon: Award },
  { to: '/progress',  label: 'Progress',  Icon: BarChart2 },
  { to: '/profile',   label: 'Profile',   Icon: User },
]

const adminNav = [
  { to: '/admin',          label: 'Overview', Icon: Monitor },
  { to: '/admin/modules',  label: 'Modules',  Icon: FileText },
  { to: '/admin/quizzes',  label: 'Quizzes',  Icon: HelpCircle },
  { to: '/admin/users',    label: 'Users',    Icon: Users },
  { to: '/profile',        label: 'Profile',  Icon: User },
]

export default function Sidebar({ admin, open = false, onClose }) {
  const { signOut, profile } = useAuth()
  const nav = admin ? adminNav : userNav

  const initials = profile?.full_name
    ? profile.full_name.split(' ').map(w => w[0]).slice(0, 2).join('').toUpperCase()
    : '?'

  return (
    <aside className={`${styles.sidebar} ${open ? styles.open : ''}`}>
      {/* Brand */}
      <div className={styles.brand}>
        <div className={styles.logo}>
          <Shield size={20} color="#ffffff" strokeWidth={2.5} />
        </div>
        <div>
          <div className={styles.brandName}>NetWise PNG</div>
          <div className={styles.brandSub}>{admin ? 'Admin Panel' : 'Cybersecurity Education'}</div>
        </div>
      </div>

      {/* Navigation */}
      <nav className={styles.nav}>
        {nav.map(({ to, label, Icon }) => (
          <NavLink
            key={to}
            to={to}
            end={to === '/admin'}
            className={({ isActive }) =>
              `${styles.navLink} ${isActive ? styles.active : ''}`
            }
            onClick={onClose}
          >
            <span className={styles.icon}><Icon size={16} strokeWidth={2} /></span>
            {label}
          </NavLink>
        ))}
      </nav>

      {/* Footer */}
      <div className={styles.footer}>
        <NavLink to="/profile" className={styles.userInfo} title="Edit profile" onClick={onClose}>
          <div className={styles.avatar}>
            {profile?.avatar_url
              ? <img src={profile.avatar_url} alt="Avatar" className={styles.avatarImg} />
              : initials
            }
          </div>
          <div className={styles.userDetails}>
            <div className={styles.userName}>{profile?.full_name || 'User'}</div>
            <div className={styles.userRole}>{profile?.role || 'user'}</div>
          </div>
        </NavLink>
        <button className={styles.signOut} onClick={signOut}>
          <LogOut size={14} strokeWidth={2} />
          Sign Out
        </button>
      </div>
    </aside>
  )
}
