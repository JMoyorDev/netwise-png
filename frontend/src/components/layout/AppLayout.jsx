import { Outlet } from 'react-router-dom'
import Sidebar from './Sidebar'
import Topbar from './Topbar'
import styles from './AppLayout.module.css'

export default function AppLayout({ admin = false }) {
  return (
    <div className={styles.shell}>
      <Sidebar admin={admin} />
      <div className={styles.main}>
        <Topbar admin={admin} />
        <main className={styles.content}>
          <Outlet />
        </main>
      </div>
    </div>
  )
}
