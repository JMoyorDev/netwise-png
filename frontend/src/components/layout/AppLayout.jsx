import { useState } from 'react'
import { Outlet } from 'react-router-dom'
import Sidebar from './Sidebar'
import Topbar from './Topbar'
import styles from './AppLayout.module.css'

export default function AppLayout({ admin = false }) {
  const [menuOpen, setMenuOpen] = useState(false)

  return (
    <div className={styles.shell}>
      <Sidebar admin={admin} open={menuOpen} onClose={() => setMenuOpen(false)} />
      {menuOpen && <button className={styles.backdrop} aria-label="Close navigation" onClick={() => setMenuOpen(false)} />}
      <div className={styles.main}>
        <Topbar admin={admin} onMenu={() => setMenuOpen(open => !open)} menuOpen={menuOpen} />
        <main className={styles.content}>
          <Outlet />
        </main>
      </div>
    </div>
  )
}
