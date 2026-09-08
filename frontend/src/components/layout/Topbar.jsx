import { useLocation } from 'react-router-dom'
import { Sun, Moon, Menu, X } from 'lucide-react'
import { useTheme } from '../../hooks/useTheme'
import styles from './Topbar.module.css'

const pageTitles = {
  '/home':           'Home',
  '/dashboard':      'My Dashboard',
  '/modules':        'Learning Modules',
  '/badges':         'My Badges',
  '/progress':       'My Progress',
  '/profile':        'My Profile',
  '/admin':          'Admin Overview',
  '/admin/modules':  'Manage Modules',
  '/admin/quizzes':  'Manage Quizzes',
  '/admin/users':    'Manage Users',
  '/admin/profile':  'My Profile',
}

export default function Topbar({ admin, onMenu, menuOpen }) {
  const { pathname } = useLocation()
  const { isDark, toggle } = useTheme()

  const title = Object.entries(pageTitles)
    .filter(([path]) => pathname === path || pathname.startsWith(path + '/'))
    .sort((a, b) => b[0].length - a[0].length)[0]?.[1] || 'NetWise PNG'

  return (
    <header className={styles.topbar}>
      <h1 className={styles.title}>{title}</h1>

      <div className={styles.right}>
        <button
          className={styles.menuToggle}
          onClick={onMenu}
          aria-label={menuOpen ? 'Close navigation' : 'Open navigation'}
          title={menuOpen ? 'Close navigation' : 'Open navigation'}
        >
          {menuOpen ? <X size={18} /> : <Menu size={18} />}
        </button>
        {admin && <span className="chip chip-yellow">Admin Mode</span>}

        <button
          className={styles.themeToggle}
          onClick={toggle}
          aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
          title={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
        >
          {isDark
            ? <Sun  size={16} strokeWidth={2} />
            : <Moon size={16} strokeWidth={2} />
          }
        </button>
      </div>
    </header>
  )
}
