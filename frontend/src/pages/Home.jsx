import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { supabase } from '../lib/supabaseClient'
import { useAuth } from '../context/AuthContext'
import { useProgress } from '../hooks/useProgress'
import { KeyRound, ShieldAlert, Smartphone, Wifi, Ban, HardDrive, Lock } from 'lucide-react'
import { getModuleImage, HOME_HERO_IMAGE } from '../lib/moduleImages'
import styles from './Home.module.css'

const SCAM_ALERTS = [
  'BSP Warning: Fake WhatsApp prize messages are common — do NOT click links or share your details',
  'Digicel PNG: Fake SMS asks for account verification — ignore and delete suspicious texts',
  'Mobile money scams in PNG are rising — never share your PIN or one-time code with anyone',
  'Social media impersonation is on the rise — confirm accounts before sending money or personal details',
  'Fake job and investment offers are being used to target PNG users — verify before you act',
  'PNG CERT: Phishing emails pretending to be government or business contacts are increasing',
  'Report cybercrime to the police or relevant authorities as soon as possible',
]

export default function Home() {
  const { profile } = useAuth()
  const { progressMap } = useProgress()
  const [modules, setModules]         = useState([])
  const [loadingModules, setLoadingModules] = useState(true)

  useEffect(() => {
    supabase.from('modules').select('id, title, category, order_index').order('order_index')
      .then(({ data }) => { setModules(data || []); setLoadingModules(false) })
  }, [])

  const badgesEarned = [...progressMap.values()].filter(p => p.badge_earned).length
  const modulesRead  = [...progressMap.values()].filter(p => p.module_read).length

  return (
    <div className={styles.page}>
      {/* Scam alert ticker */}
      <div className="ticker-wrap" role="marquee" aria-label="Live scam alerts">
        <span className="ticker-label">SCAM ALERT</span>
        <div className="ticker-inner">
          {SCAM_ALERTS.map((alert, i) => <span key={i}>{alert}</span>)}
        </div>
      </div>

      {/* Hero */}
      <div className={styles.hero}>
        <img
          src={HOME_HERO_IMAGE}
          alt="Learner checking a suspicious message at a Papua New Guinea market"
          className={styles.heroImage}
        />
        <div className={styles.heroContent}>
          <div className={styles.heroBadge}>Security learning hub</div>
          <h2 className={styles.heroTitle}>
            Welcome back, {profile?.full_name?.split(' ')[0] || 'Learner'}
          </h2>
          <p className={styles.heroSub}>
            Learn how to stay safe from everyday online scams affecting Papua New Guinea, from fake messages to mobile money fraud.
          </p>
          <div className={styles.heroActions}>
            <Link to="/modules" className="btn btn-primary btn-sm">Continue learning</Link>
            <Link to="/badges"  className="btn btn-ghost btn-sm">View badges</Link>
          </div>
        </div>
        <div className={styles.heroRight}>
          <div className={styles.focusCard}>
            <div className={styles.focusLabel}>Next best step</div>
            <div className={styles.focusTitle}>{modules[0]?.title || 'Explore the learning path'}</div>
            <div className={styles.focusDesc}>Build confidence, complete the next lesson, and stay ahead of the scams affecting everyday users in PNG.</div>
          </div>
          <div className={styles.heroStats}>
            <div className={styles.stat}>
              <span className={styles.statNum}>{modulesRead}</span>
              <span className={styles.statLabel}>Modules Read</span>
            </div>
            <div className={styles.stat}>
              <span className={styles.statNum}>{badgesEarned}</span>
              <span className={styles.statLabel}>Badges Earned</span>
            </div>
          </div>
        </div>
      </div>

      {/* Tips */}
      <section className={styles.section}>
        <h3 className={styles.sectionTitle}>Practical Safety Tips for PNG Internet Users</h3>
        <div className={styles.tipsGrid}>
          {TIPS.map((tip, i) => (
            <div key={i} className={`card ${styles.tipCard}`}>
              <span className={styles.tipIcon}><tip.Icon size={20} strokeWidth={1.75} color="var(--blue-600)" /></span>
              <div>
                <div className={styles.tipTitle}>{tip.title}</div>
                <div className={styles.tipText}>{tip.text}</div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Modules preview */}
      <section className={styles.section}>
        <div className={styles.sectionHeader}>
          <h3 className={styles.sectionTitle}>Learning Modules</h3>
          <Link to="/modules" className="btn btn-ghost btn-sm">View All</Link>
        </div>
        {loadingModules ? (
          <div className="spinner" />
        ) : modules.length === 0 ? (
          <div className="alert alert-info">No modules available yet. Check back soon!</div>
        ) : (
          <div className={styles.modulesGrid}>
            {modules.slice(0, 3).map((mod, idx) => {
              const prog       = progressMap.get(mod.id)
              const done       = prog?.badge_earned
              const inProgress = prog?.module_read && !done
              const prevMod    = modules[idx - 1]
              const prevProg   = prevMod ? progressMap.get(prevMod.id) : null
              const locked     = idx > 0 && !prevProg?.badge_earned

              return locked ? (
                <div key={mod.id} className={`card ${styles.moduleCard} ${styles.lockedCard}`}>
                  {getModuleImage(mod) && <img src={getModuleImage(mod)} alt="" className={styles.moduleImage} />}
                  <div className={styles.moduleTop}>
                    <span className="chip chip-blue">{mod.category || 'Cybersecurity'}</span>
                    <span className="chip chip-gray">
                      <Lock size={10} style={{ marginRight: 3 }} />Locked
                    </span>
                  </div>
                  <div className={styles.moduleTitle}>{mod.title}</div>
                  <div className={styles.moduleArrow}>Complete previous module first</div>
                </div>
              ) : (
                <Link key={mod.id} to={`/modules/${mod.id}`} className={`card ${styles.moduleCard}`}>
                  {getModuleImage(mod) && <img src={getModuleImage(mod)} alt="" className={styles.moduleImage} />}
                  <div className={styles.moduleTop}>
                    <span className="chip chip-blue">{mod.category || 'Cybersecurity'}</span>
                    {done       && <span className="chip chip-green">Completed</span>}
                    {inProgress && <span className="chip chip-yellow">In Progress</span>}
                  </div>
                  <div className={styles.moduleTitle}>{mod.title}</div>
                  <div className={styles.moduleArrow}>{done ? 'Review module' : 'Start reading'} →</div>
                </Link>
              )
            })}
          </div>
        )}
      </section>

      {/* PNG Resources */}
      <section className={styles.section}>
        <h3 className={styles.sectionTitle}>PNG Cybersecurity Resources</h3>
        <div className={styles.resourcesGrid}>
          {RESOURCES.map((r, i) => (
            <a key={i} href={r.url} target="_blank" rel="noopener noreferrer"
               className={`card ${styles.resourceCard}`}>
              <div className={styles.resourceTitle}>{r.title}</div>
              <div className={styles.resourceDesc}>{r.desc}</div>
              <div className={styles.resourceLink}>Visit site →</div>
            </a>
          ))}
        </div>
      </section>
    </div>
  )
}

const TIPS = [
  { Icon: KeyRound,    title: 'Use Strong Passwords',     text: 'Mix uppercase, lowercase, numbers and symbols. Never reuse passwords across your banking, email and social accounts.' },
  { Icon: ShieldAlert, title: 'Spot Fake Messages',       text: 'Be careful with WhatsApp, SMS and social media messages that ask for your PIN, OTP or personal details.' },
  { Icon: Smartphone,  title: 'Protect Your Mobile Money', text: 'Banks and mobile money services will never ask for your PIN or verification code by SMS or call.' },
  { Icon: Wifi,        title: 'Secure Your Wi-Fi',        text: 'Use a strong password on your home Wi-Fi. Avoid banking or sharing sensitive details on public networks.' },
  { Icon: Ban,         title: 'Ignore Prize Scams',       text: 'You did not win a lottery you did not enter. Do not click links or call back suspicious numbers.' },
  { Icon: HardDrive,   title: 'Back Up Your Data',        text: 'Regularly back up important files to protect yourself from scams, device loss or malware.' },
]

const RESOURCES = [
  { title: 'PNG CERT',            desc: 'National cybersecurity alerts and public awareness guidance for PNG',       url: 'https://www.pngcert.org.pg' },
  { title: 'RPNGC Cybercrime',    desc: 'Report scams and learn about cybercrime support in Papua New Guinea',      url: 'https://rpngc.gov.pg/advice-services/cybercrime-awareness/' },
  { title: 'ICCC PNG',            desc: 'Useful consumer protection information and scam awareness updates',        url: 'https://iccc.gov.pg' },
  { title: 'BSP Security Alerts', desc: 'Bank South Pacific security notices for customer protection',              url: 'https://www.bsp.com.pg/help/customer-notices/' },
]
