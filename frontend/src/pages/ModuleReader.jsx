import { useEffect, useRef, useState, useCallback } from 'react'
import { useParams, useNavigate, Link } from 'react-router-dom'
import { supabase } from '../lib/supabaseClient'
import { useAuth } from '../context/AuthContext'
import { apiRequest } from '../lib/api'
import { Check, Award } from 'lucide-react'
import { getModuleImage } from '../lib/moduleImages'
import styles from './ModuleReader.module.css'

function buildPngLessonContent(module) {
  const title    = (module?.title    || '').toLowerCase()
  const category = (module?.category || '').toLowerCase()

  // If the admin has written real content, just render it directly — no wrapper needed
  if (module?.content?.trim()) {
    return `<div class="lessonShell"><div class="lessonBody">${module.content.trim()}</div></div>`
  }

  // ── Fallback rich content keyed by category ──────────────────────────────

  if (/(password|login|account|authentication|access)/i.test(title) || /(password|login|account)/i.test(category)) {
    return `
<div class="lessonShell">
  <div class="lessonIntro">
    <div class="lessonEyebrow">Password Security</div>
    <h3>Your password is the key to everything — treat it that way</h3>
    <p>In Papua New Guinea, a growing number of account takeovers happen not through sophisticated hacking, but because someone handed over their credentials under pressure. Understanding how attackers get passwords — and what makes a password worth stealing — is the first step to real protection.</p>
  </div>

  <div class="lessonBody">
    <h2>How attackers actually get your password</h2>
    <p>Forget the image of a hacker typing furiously at a computer. In reality, most password theft uses one of four methods:</p>
    <ul>
      <li><strong>Phishing:</strong> A fake login page that looks identical to BSP Online Banking, Facebook, or Gmail. You type your credentials — they go straight to the attacker.</li>
      <li><strong>Credential stuffing:</strong> Attackers take usernames and passwords leaked from one website (say, a gaming site) and automatically try them on banking apps, email, and social media. If you reuse passwords, one breach becomes many.</li>
      <li><strong>Social engineering:</strong> Someone calls claiming to be from Digicel or BSP, says your account is locked, and asks you to "verify" your PIN or one-time code. No legitimate company ever does this.</li>
      <li><strong>Shoulder surfing:</strong> Someone watches you type your PIN at an ATM, a PMV stop, or a market stall. Low-tech but very effective in crowded PNG environments.</li>
    </ul>

    <h2>What makes a password weak — and why it matters</h2>
    <p>A weak password is one that an automated tool can guess quickly. These tools try millions of combinations per second. Consider:</p>
    <ul>
      <li><strong>peter123</strong> — a real first name plus sequential numbers. Cracked in under a second.</li>
      <li><strong>Port Moresby2024</strong> — a place name plus a year. Cracked in minutes because attackers use dictionaries of common words and locations.</li>
      <li><strong>Tr!be$PNG#8</strong> — a mix of uppercase, lowercase, symbols and numbers with no obvious pattern. Estimated time to crack by brute force: years.</li>
    </ul>
    <p>Length matters more than complexity. A 16-character passphrase like <em>KumaraGardenMtnHagen!</em> is stronger than <em>P@55w0rd</em> and far easier to remember.</p>

    <h2>The password reuse problem in PNG</h2>
    <p>Many PNG internet users have one or two passwords they use everywhere — their Facebook, their BSP app, their email, their work systems. This is the single most dangerous habit in digital security.</p>
    <p>When a website is breached (and breaches happen constantly worldwide), attackers publish those email/password pairs online. They then run them automatically against hundreds of other services. If your email is <em>you@gmail.com</em> and your password is the same on Gmail, Facebook, and your bank — all three are now compromised from one breach you had nothing to do with.</p>
    <p><strong>The fix:</strong> Use a unique password for every account that matters — especially banking, email, and work systems. For everything else, a password manager generates and stores random passwords so you only need to remember one master password.</p>

    <h2>Two-factor authentication (2FA) — your second line of defence</h2>
    <p>Even if an attacker gets your password, 2FA stops them. It requires a second proof of identity — usually a code sent to your phone — before access is granted.</p>
    <p>Most major services available in PNG support 2FA:</p>
    <ul>
      <li><strong>Google/Gmail:</strong> Settings → Security → 2-Step Verification</li>
      <li><strong>Facebook:</strong> Settings → Security and Login → Two-Factor Authentication</li>
      <li><strong>WhatsApp:</strong> Settings → Account → Two-step verification</li>
    </ul>
    <p><strong>Critical rule:</strong> Never share your 2FA code with anyone, ever. If someone calls claiming to need your "verification code to fix your account," they are attempting to take over your account. Hang up immediately.</p>

    <h2>Building a practical password system</h2>
    <p>You do not need to memorise 30 different passwords. Here is a realistic system for PNG users:</p>
    <ul>
      <li><strong>Tier 1 — Critical accounts (bank, email, work):</strong> Unique, strong passwords. Enable 2FA on all of them. Check these regularly.</li>
      <li><strong>Tier 2 — Social media and shopping:</strong> Unique passwords generated by a password manager, or distinct variations of a base phrase (e.g. FB-Kumara!2024, IG-Kumara!2024). Enable 2FA where available.</li>
      <li><strong>Tier 3 — Low-value accounts (news sites, forums):</strong> A shared password is acceptable here, since no sensitive data or money is involved.</li>
    </ul>
    <p>Recommended free password managers: <strong>Bitwarden</strong> (open source, works on Android and iOS) and <strong>Google Password Manager</strong> (built into Chrome and Android).</p>

    <h2>PNG-specific risks to know</h2>
    <ul>
      <li><strong>MiBank and BSP phishing:</strong> Fake SMS messages claiming your account is suspended and directing you to a link are increasingly common. The link leads to a fake login page. BSP and MiBank will never send you a login link by SMS.</li>
      <li><strong>Shared devices:</strong> Many PNG households share phones and computers. Always log out of banking and email apps when finished, and never save passwords on shared devices.</li>
      <li><strong>SIM swap fraud:</strong> Attackers convince a telco (Digicel, Vodafone) to transfer your phone number to a SIM they control. They then receive your 2FA codes. If you suddenly lose mobile service, contact your telco immediately — do not wait.</li>
    </ul>

    <h2>What to do if your account is compromised</h2>
    <ol>
      <li>Change the password on the compromised account immediately.</li>
      <li>Change it on any other account where you used the same password.</li>
      <li>Check your email account for any forwarding rules or filters the attacker may have added.</li>
      <li>If banking credentials were involved, call BSP (180 1212) or your bank directly and report it. Do not wait.</li>
      <li>Enable 2FA on all critical accounts if you have not already.</li>
    </ol>
  </div>
</div>`
  }

  if (/(social|engineer|manipulat|pretexting)/i.test(title) || /(social engineering)/i.test(category)) {
    return `
<div class="lessonShell">
  <div class="lessonIntro">
    <div class="lessonEyebrow">Social Engineering</div>
    <h3>The most effective cyberattack doesn't touch your device — it targets you</h3>
    <p>Social engineering is the art of manipulating people into doing something they would not normally do — handing over credentials, sending money, granting access, or sharing confidential information. In PNG, where trust in community relationships runs deep, these tactics are particularly effective and increasingly widespread.</p>
  </div>

  <div class="lessonBody">
    <h2>Why social engineering works</h2>
    <p>Human beings are wired to respond to certain psychological triggers. Attackers exploit these predictably:</p>
    <ul>
      <li><strong>Authority:</strong> We comply with requests from people who appear to be in positions of power — a bank manager, a government officer, a company director, a boss. An attacker impersonating any of these figures gains immediate credibility.</li>
      <li><strong>Urgency:</strong> "Your account will be closed in one hour." "The payment must be made today or your contract is cancelled." Urgency disables careful thinking. When you feel rushed, you are easier to manipulate.</li>
      <li><strong>Fear:</strong> "Your account has been compromised." "Your number has been flagged for fraud." Fear makes people act quickly to protect themselves — often handing the attacker exactly what they want.</li>
      <li><strong>Reciprocity:</strong> If someone does something for you, you feel obligated to return the favour. An attacker who has done small favours — or who claims to have — can leverage this to extract something much larger.</li>
      <li><strong>Social proof:</strong> "Everyone on your team has already done this." "Your colleagues confirmed this." We look to others to validate our decisions. Faking consensus lowers resistance.</li>
    </ul>

    <h2>Attack types used in PNG</h2>

    <h3>Vishing (Voice phishing)</h3>
    <p>The attacker calls by phone. Common scripts used in PNG:</p>
    <ul>
      <li>"Good afternoon, I am calling from BSP fraud prevention. We have detected suspicious activity on your account and need to verify your identity by confirming your PIN and the last transaction."</li>
      <li>"This is Digicel customer support. Your account is being duplicated and you will lose your credit unless we verify your number with the one-time code we just sent you."</li>
      <li>"I am from the Internal Revenue Commission. You have unpaid taxes. To avoid legal action, you must make a payment via MiCash today."</li>
    </ul>
    <p>The tell: <strong>any legitimate organisation will never ask for your PIN, password, or one-time code by phone.</strong> If you receive this call, hang up and call the organisation back using the number on their official website.</p>

    <h3>Pretexting</h3>
    <p>The attacker builds a believable false identity over time. They may contact you on Facebook claiming to be a recruiter, a government official processing a land claim, or a relative of someone you know. The goal is to establish enough trust that when they finally ask for something — money, documents, login details — you comply without question.</p>
    <p>In PNG, land fraud cases frequently involve pretexting: someone poses as a Land Title Office representative and asks for "processing fees" to register a claim. These fees disappear and no registration occurs.</p>

    <h3>Business Email Compromise (BEC)</h3>
    <p>The attacker compromises or spoofs the email of a manager, director, or supplier and sends urgent payment instructions. Common in PNG organisations that handle government contracts, supplier payments, or NGO funding.</p>
    <p>Example: An accounts payable officer receives an email apparently from the CEO: "I am in a meeting and cannot call — please process a K45,000 payment to this supplier today, I will explain later." The email domain is slightly wrong (e.g. company-png.com instead of companypng.com), but in a hurry this is easy to miss.</p>
    <p><strong>Defence:</strong> All payment instruction changes must be verified by a separate phone call to a known number — not the number in the email.</p>

    <h3>Baiting</h3>
    <p>A USB drive is left in a car park, a government office waiting room, or a university library. Someone picks it up out of curiosity and plugs it into a work computer. The drive automatically installs malware that gives the attacker access to the network.</p>
    <p>Never plug in a USB device you did not personally purchase or receive from a known, trusted person.</p>

    <h3>Quid pro quo</h3>
    <p>The attacker offers a service in exchange for information. "I can help you unlock your account faster if you give me your current password so I can reset it from my end." Or: "Complete this short survey and win K500 airtime — just log in with your Facebook account to verify."</p>

    <h2>The STOP-CHECK-ACT framework</h2>
    <p>Whenever you receive an unexpected request — by phone, SMS, email, WhatsApp, or in person — apply this three-step check before responding:</p>
    <ol>
      <li><strong>STOP:</strong> Pause. Do not act immediately, regardless of how urgent the request feels. Urgency is the attacker's most powerful tool. Taking 60 seconds to think costs you nothing if the request is genuine. It saves you everything if it is not.</li>
      <li><strong>CHECK:</strong> Verify the identity of the person making the request through a separate, trusted channel. If someone calls from "BSP," hang up and call BSP's official number yourself. If your "boss" emails asking for a payment, walk to their office or call their mobile — not the number in the email.</li>
      <li><strong>ACT:</strong> Only proceed once you have verified independently. If verification is not possible, decline and report the interaction to your IT department or security officer.</li>
    </ol>

    <h2>Social engineering in PNG workplaces</h2>
    <p>PNG government departments, SOEs, and private companies are increasingly targeted. Specific risks include:</p>
    <ul>
      <li><strong>Impersonation of senior officials:</strong> Attackers research LinkedIn, government websites, and social media to identify names and roles, then impersonate these people to junior staff who are unlikely to question authority.</li>
      <li><strong>Vendor fraud:</strong> Attackers intercept supplier relationships, send updated bank account details, and redirect legitimate payments.</li>
      <li><strong>HR and payroll targeting:</strong> Employees are contacted and asked to "update their bank account details" for payroll — the updated details belong to the attacker.</li>
    </ul>
    <p>The common thread across all these attacks is that they bypass technical security entirely. The best firewall in the world cannot stop an authorised employee from voluntarily transferring funds or sharing credentials. <strong>People are the last line of defence — which means training is the most valuable security investment an organisation can make.</strong></p>

    <h2>Protecting yourself and your organisation</h2>
    <ul>
      <li>Establish and follow a verification procedure for all payment instructions, credential changes, and sensitive data requests — regardless of who is asking.</li>
      <li>Be sceptical of unsolicited contact, even from known organisations. A call from "BSP" does not mean it is actually BSP.</li>
      <li>Report suspected social engineering attempts immediately. Early reporting prevents others from being targeted by the same attacker.</li>
      <li>Discuss these tactics openly with colleagues and family. Awareness is the single most effective countermeasure.</li>
    </ul>
  </div>
</div>`
  }

  if (/(phish)/i.test(title) || /(phishing)/i.test(category)) {
    return `
<div class="lessonShell">
  <div class="lessonIntro">
    <div class="lessonEyebrow">Phishing Awareness</div>
    <h3>Phishing is now the most common entry point for cyberattacks worldwide — and PNG is not immune</h3>
    <p>Phishing is a deception technique where an attacker impersonates a trusted entity to trick you into revealing credentials, personal information, or money. It is not a technical attack on your device — it is an attack on your judgement. Understanding how it works at a mechanical level is what allows you to recognise it reliably.</p>
  </div>

  <div class="lessonBody">
    <h2>The anatomy of a phishing attack</h2>
    <p>Every phishing attempt has the same basic structure, regardless of whether it arrives by SMS, email, WhatsApp, or social media:</p>
    <ol>
      <li><strong>Hook:</strong> An attention-grabbing premise — your account has been suspended, you have won a prize, an urgent payment is pending, a family member is in trouble.</li>
      <li><strong>Urgency:</strong> A time pressure that prevents careful thinking — "within 24 hours," "immediately," "before midnight tonight."</li>
      <li><strong>Action:</strong> A specific thing you are asked to do — click a link, call a number, reply with information, send a payment.</li>
      <li><strong>Credential or money collection:</strong> The link leads to a fake login page, the number connects to a fraudster, or the reply confirms your details for later exploitation.</li>
    </ol>

    <h2>Phishing in PNG — real patterns observed</h2>

    <h3>SMS phishing (Smishing)</h3>
    <p>Text messages are the most common phishing vector in PNG because mobile penetration is high and SMS appears trusted. Real examples of message patterns used:</p>
    <ul>
      <li>"BSP ALERT: Unusual activity detected on your account. Verify now to avoid suspension: [link]" — The link leads to a page that looks exactly like BSP Online Banking. Any credentials entered go to the attacker.</li>
      <li>"Digicel: You have won K500 airtime! Claim within 2 hours: [link]" — The link installs malware or harvests personal details.</li>
      <li>"Your MiCash account has been flagged. Call this number to verify: [number]" — Calling the number connects you to a social engineer who walks you through "verifying" your PIN.</li>
    </ul>

    <h3>WhatsApp phishing</h3>
    <p>WhatsApp is now the primary communication tool for many PNG users, which makes it a high-value phishing channel. Common patterns:</p>
    <ul>
      <li>Messages forwarded from "a friend" about prizes, government benefits, or job opportunities that require clicking a link or sharing personal details.</li>
      <li>Impersonation of your contacts — an attacker who has compromised one WhatsApp account will use it to send phishing messages to that person's entire contact list, carrying the credibility of a known sender.</li>
      <li>Fake customer service numbers — "If you have problems with your BSP account, contact this WhatsApp number for 24/7 support." The number connects to a fraudster.</li>
    </ul>

    <h3>Social media phishing</h3>
    <p>Fake Facebook pages that impersonate BSP, MiBank, NCSL, or government departments. They run sponsored posts offering loan approvals, benefit payments, or job placements. The application form collects your NID number, bank account details, and a "processing fee."</p>
    <p><strong>Check:</strong> Legitimate government and banking pages on Facebook are verified (blue tick). They do not run ads asking for personal details or upfront fees.</p>

    <h3>Email phishing in the workplace</h3>
    <p>Targeted at PNG businesses, NGOs, and government departments. Common formats:</p>
    <ul>
      <li>Fake invoices from known suppliers with updated bank account details</li>
      <li>Fake IT helpdesk emails asking users to re-enter their Windows or Microsoft 365 credentials</li>
      <li>Fake government tender notifications with malware-laden attachments</li>
    </ul>

    <h2>How to dissect a suspicious message</h2>
    <p>When you receive an unexpected message, apply this analysis before taking any action:</p>

    <h3>1. Examine the sender</h3>
    <p>For SMS: Is the sender ID a random mobile number rather than a branded name? Legitimate banks send from registered sender IDs (e.g. "BSP-BANK"), not from numbers like +675 7XX XXXX.</p>
    <p>For email: Look at the full email address, not just the display name. "BSP Customer Service &lt;noreply@bsp-support-alert.com&gt;" — the display name says BSP but the domain is not bsp.com.pg. That is a phishing email.</p>
    <p>For WhatsApp/Facebook: Is this an account you recognise? Has their name or profile picture changed recently? An account takeover often comes with subtle profile changes.</p>

    <h3>2. Examine the link before clicking</h3>
    <p>On a phone, press and hold the link to preview the URL before it opens. On a computer, hover over the link. Ask:</p>
    <ul>
      <li>Does the domain match the organisation exactly? <em>bsp.com.pg</em> is real. <em>bsp-online-banking.com</em> is not.</li>
      <li>Is there a slight misspelling? <em>paypa1.com</em> instead of <em>paypal.com</em>. <em>facebok.com</em> instead of <em>facebook.com</em>.</li>
      <li>Is the domain completely unrelated? A BSP link should not go to a .xyz, .top, or .ru domain.</li>
    </ul>

    <h3>3. Check for pressure and inconsistency</h3>
    <p>Legitimate organisations do not suspend your account with two hours' notice. They do not require you to "verify immediately." They do not offer prizes with same-day expiry. Urgency that bypasses normal verification is a signature of phishing.</p>

    <h3>4. Verify through an independent channel</h3>
    <p>If a message looks like it could be legitimate, do not use any contact details in that message to verify it. Go directly to the organisation's official website (type the address manually) or call their published number. Ask: "Did you send me this message?"</p>

    <h2>What to do when you receive a phishing attempt</h2>
    <ol>
      <li><strong>Do not click, reply, or call back.</strong></li>
      <li>Screenshot and report it to the organisation being impersonated.</li>
      <li>Report SMS phishing to your telco (Digicel: 125, Vodafone: 111).</li>
      <li>Report to PNG CERT at <strong>incident@pngcert.org.pg</strong> if it involves a business or government service.</li>
      <li>Warn others — forward the screenshot to colleagues or family who may receive the same message.</li>
    </ol>

    <h2>If you have already clicked or entered details</h2>
    <p>Act immediately — every minute matters:</p>
    <ol>
      <li>Change the password on the affected account right now, from a different device if possible.</li>
      <li>Change the same password on any other account where you used it.</li>
      <li>If banking credentials were involved: call BSP (180 1212), MiBank, or your bank's fraud line directly. Request a temporary account freeze while the incident is investigated.</li>
      <li>Enable 2FA on the affected account immediately.</li>
      <li>Scan your device with a reputable security app (Malwarebytes, Avast) if you installed anything.</li>
    </ol>
  </div>
</div>`
  }

  // Generic fallback for custom categories
  return `
<div class="lessonShell">
  <div class="lessonIntro">
    <div class="lessonEyebrow">Cybersecurity — PNG Context</div>
    <h3>Building practical digital safety skills for everyday life in Papua New Guinea</h3>
    <p>This module covers concepts and practices directly relevant to the digital threats faced by PNG internet users, including mobile money fraud, account takeovers, and online scams.</p>
  </div>
  <div class="lessonBody">
    <p>Content for this module is being prepared. Check back soon for updated lesson material.</p>
  </div>
</div>`
}

export default function ModuleReader() {
  const { id }   = useParams()
  const { user } = useAuth()
  const navigate = useNavigate()

  const [module, setModule]           = useState(null)
  const [progress, setProgress]       = useState(null)
  const [loading, setLoading]         = useState(true)
  const [markingRead, setMarkingRead] = useState(false)
  const [readPercent, setReadPercent] = useState(0)
  const [saveError, setSaveError]     = useState('')

  const contentRef = useRef(null)

  useEffect(() => {
    async function load() {
      const [{ data: mod }, { data: prog }] = await Promise.all([
        supabase.from('modules').select('*').eq('id', id).single(),
        supabase.from('progress').select('*').eq('user_id', user.id).eq('module_id', id).maybeSingle(),
      ])
      setModule(mod)
      setProgress(prog)
      setLoading(false)
    }
    load()
  }, [id, user.id])

  const handleScroll = useCallback(() => {
    const el = contentRef.current
    if (!el) return
    const pct = Math.round(((el.scrollTop + el.clientHeight) / el.scrollHeight) * 100)
    setReadPercent(Math.min(pct, 100))
  }, [])

  useEffect(() => {
    if (!module) return
    handleScroll()
    window.addEventListener('resize', handleScroll)
    return () => window.removeEventListener('resize', handleScroll)
  }, [module, handleScroll])

  async function markAsRead() {
    setMarkingRead(true)
    setSaveError('')
    try {
      const data = await apiRequest('/api/progress/mark-read', {
        method: 'POST',
        body: { module_id: Number(id) },
      })
      setProgress(data)
    } catch (error) {
      setSaveError(error.message || 'Progress could not be saved. Please try again.')
    } finally {
      setMarkingRead(false)
    }
  }

  if (loading) return <div className="page-loading"><div className="spinner" /></div>
  if (!module)  return <div className="alert alert-error" style={{ margin: '2rem' }}>Module not found.</div>

  const alreadyRead = progress?.module_read
  const badgeEarned = progress?.badge_earned

  return (
    <div className={styles.page}>
      <div className={styles.header}>
        <Link to="/modules" className="btn btn-ghost btn-sm">← Back to Modules</Link>
        <div className={styles.headerRight}>
          <span className="chip chip-blue">{module.category || 'Cybersecurity'}</span>
          {badgeEarned  && <span className="chip chip-green">Badge Earned</span>}
          {alreadyRead && !badgeEarned && <span className="chip chip-yellow">Read</span>}
        </div>
      </div>

      <div className={styles.hero}>
        <div className={styles.heroTop}>
          <span className={styles.heroLabel}>Learning Module</span>
          {alreadyRead
            ? <span className="chip chip-green">Completed</span>
            : <span className="chip chip-blue">In Progress</span>}
        </div>
        <h2 className={styles.title}>{module.title}</h2>
        <p className={styles.heroText}>
          Review the lesson content below, work through the full module, and complete the quiz to unlock the next step in your learning path with real-world PNG examples.
        </p>
      </div>

      {getModuleImage(module) && (
        <img
          src={getModuleImage(module)}
          alt={`${module.title} lesson illustration`}
          className={styles.lessonImage}
        />
      )}

      <div className={styles.objectiveBox}>
        <div className={styles.objectiveTitle}>Lesson objectives</div>
        <ul className={styles.objectiveList}>
          <li>Understand the core concepts introduced in this lesson.</li>
          <li>Recognize practical examples and apply the learning to real-world situations that affect PNG users.</li>
          <li>Complete the quiz to confirm your understanding and progress to the next module.</li>
        </ul>
      </div>

      {!alreadyRead && (
        <div className={styles.readBar}>
          <span className={styles.readBarLabel}>Reading progress: {readPercent}%</span>
          <div className="progress-bar-track" style={{ flex: 1 }}>
            <div className="progress-bar-fill" style={{ width: `${readPercent}%` }} />
          </div>
        </div>
      )}

      <div ref={contentRef} className={styles.content} onScroll={handleScroll}
        dangerouslySetInnerHTML={{ __html: buildPngLessonContent(module) }} />

      <div className={styles.actions}>
        {saveError && <div className="alert alert-error" style={{ margin: 0 }}>{saveError}</div>}
        {!alreadyRead && (
          <button className="btn btn-primary" onClick={markAsRead}
            disabled={markingRead || readPercent < 80}
            title={readPercent < 80 ? 'Scroll through the full module to mark as read' : ''}>
            {markingRead ? 'Saving…' : readPercent < 80
              ? `Read ${readPercent}% — keep scrolling`
              : <><Check size={14} style={{ marginRight: 4 }} />Mark as Read</>}
          </button>
        )}

        {alreadyRead && !badgeEarned && (
          <button className="btn btn-primary" onClick={() => navigate(`/quiz/${id}`)}>
            Take Quiz
          </button>
        )}

        {badgeEarned && (
          <div className="alert alert-success" style={{ margin: 0, display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <Award size={16} />
            You&apos;ve completed this module and earned your badge!
          </div>
        )}
      </div>
    </div>
  )
}
