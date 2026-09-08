import { useEffect, useState } from 'react'
import { supabase } from '../../lib/supabaseClient'
import styles from './AdminModules.module.css'

const EMPTY = { title: '', category: '', order_index: '', content: '' }

const CATEGORIES = [
  'Phishing Awareness',
  'Password Security',
  'Social Engineering',
  'Safe Browsing',
  'Mobile Security',
  'Online Scams',
]

const CONTENT_TEMPLATES = {
  'Phishing Awareness': `
<h2>The anatomy of a phishing attack</h2>
<p>Every phishing attempt follows the same structure: a convincing hook, artificial urgency, a requested action, and a collection mechanism for credentials or money. Understanding this structure lets you recognise phishing regardless of the channel — SMS, WhatsApp, email, or social media.</p>

<h2>Phishing patterns common in PNG</h2>
<h3>SMS phishing (Smishing)</h3>
<p>The most common vector in PNG given high mobile penetration. Real patterns observed:</p>
<ul>
  <li>"BSP ALERT: Unusual activity detected. Verify now to avoid suspension: [link]" — leads to a cloned BSP login page.</li>
  <li>"Digicel: You have won K500 airtime! Claim within 2 hours: [link]" — harvests personal details or installs malware.</li>
  <li>"Your MiCash account is flagged. Call [number] to verify." — connects to a social engineer who extracts your PIN.</li>
</ul>
<p><strong>Key tell:</strong> Legitimate banks send from registered sender IDs (e.g. "BSP-BANK"), not from mobile numbers. BSP and MiBank will never send a login link by SMS.</p>

<h3>WhatsApp phishing</h3>
<ul>
  <li>Forwarded prize or government benefit messages requiring a link click or personal details submission.</li>
  <li>Impersonation of your contacts — a compromised WhatsApp account sends phishing messages to its entire contact list, carrying the credibility of a known sender.</li>
  <li>Fake customer support numbers posing as BSP or Digicel WhatsApp lines.</li>
</ul>

<h3>Social media phishing</h3>
<p>Fake Facebook pages impersonating BSP, MiBank, NCSL, or government departments. They run sponsored ads offering loans, benefits, or jobs. The application form collects NID numbers, bank details, and an upfront "processing fee." Legitimate pages carry a verified blue tick and never ask for fees to process a benefit.</p>

<h2>How to analyse a suspicious message</h2>
<ol>
  <li><strong>Examine the sender:</strong> For email, check the full domain — not just the display name. "BSP Customer Service &lt;noreply@bsp-support-alert.com&gt;" is not BSP. For SMS, a genuine bank message comes from a named sender ID, not a mobile number.</li>
  <li><strong>Inspect the link before clicking:</strong> Press and hold on mobile to preview the URL. Does the domain exactly match the real organisation? bsp.com.pg is real. bsp-online-verify.com is not. Watch for one-letter substitutions (paypa1.com) and unrelated domains (.xyz, .top, .ru).</li>
  <li><strong>Identify urgency and pressure:</strong> Legitimate organisations do not suspend accounts with two hours' notice or expire prizes the same day. Artificial urgency is a reliable phishing indicator.</li>
  <li><strong>Verify independently:</strong> If in doubt, type the organisation's official URL directly in your browser or call their published number. Do not use contact details provided in the suspicious message.</li>
</ol>

<h2>If you have already clicked or submitted details</h2>
<ol>
  <li>Change the affected account's password immediately, from a separate device if possible.</li>
  <li>Change the same password on every other account where it was used.</li>
  <li>For banking incidents: call BSP fraud line (180 1212) or your bank directly and request a temporary account freeze.</li>
  <li>Enable two-factor authentication (2FA) on the affected account.</li>
  <li>Report to PNG CERT at incident@pngcert.org.pg.</li>
</ol>

<h2>Reporting phishing in PNG</h2>
<ul>
  <li>SMS phishing: Report to your telco — Digicel (125) or Vodafone (111).</li>
  <li>Business/government phishing: Report to PNG CERT at incident@pngcert.org.pg.</li>
  <li>Banking fraud: Contact your bank's fraud team immediately. Time is critical.</li>
</ul>`,

  'Password Security': `
<h2>How attackers actually get your password</h2>
<p>Most password theft uses one of four methods — none of which involve sophisticated hacking:</p>
<ul>
  <li><strong>Phishing:</strong> A fake login page that looks identical to BSP Online Banking or Facebook. You type your credentials — they go directly to the attacker.</li>
  <li><strong>Credential stuffing:</strong> Attackers take credentials leaked from one breached website and automatically try them on banking apps, email, and social media. If you reuse passwords, one breach becomes many.</li>
  <li><strong>Social engineering:</strong> Someone calls claiming to be from Digicel or BSP, says your account is locked, and asks you to "verify" by providing your PIN or the one-time code just sent to your phone. No legitimate company does this.</li>
  <li><strong>Shoulder surfing:</strong> Someone watches you type at an ATM, a PMV stop, or a market. Low-tech but highly effective in crowded PNG environments.</li>
</ul>

<h2>What makes a password weak</h2>
<p>Automated cracking tools try millions of combinations per second. Examples of how quickly passwords fall:</p>
<ul>
  <li><strong>peter123</strong> — cracked in under a second.</li>
  <li><strong>PortMoresby2024</strong> — cracked in minutes. Attackers use dictionaries of place names and years.</li>
  <li><strong>Tr!be$PNG#8qw</strong> — no obvious pattern, mixed character types, adequate length. Estimated brute-force time: years.</li>
</ul>
<p>Length matters more than complexity. A 16-character passphrase like <em>KumaraGardenMtnHagen!</em> is stronger than <em>P@55w0rd</em> and far easier to remember.</p>

<h2>The password reuse problem</h2>
<p>Using one password across multiple accounts is the single most dangerous security habit. When any website is breached, those email/password pairs are published and automatically tested against hundreds of other services. If your banking password matches your Facebook password and a gaming site is breached, your bank account is now at risk from a breach you had nothing to do with.</p>
<p><strong>Fix:</strong> Use a unique password for every account that handles money, email, or sensitive work data. A password manager (Bitwarden — free, open source; Google Password Manager — built into Android/Chrome) generates and stores random passwords so you only remember one master password.</p>

<h2>Two-factor authentication (2FA)</h2>
<p>2FA requires a second proof of identity — typically a code sent to your phone — before access is granted. Even if an attacker has your password, they cannot proceed without the second factor.</p>
<p>Enable it on: Gmail (Settings → Security → 2-Step Verification), Facebook (Settings → Security and Login), WhatsApp (Settings → Account → Two-step verification).</p>
<p><strong>Critical rule:</strong> Never share a 2FA code with anyone. If someone calls requesting your "verification code to restore your account," they are attempting an account takeover. Hang up.</p>

<h2>PNG-specific risks</h2>
<ul>
  <li><strong>SIM swap fraud:</strong> Attackers convince a telco (Digicel, Vodafone) to transfer your number to a SIM they control, then intercept your 2FA codes. If you suddenly lose mobile service, contact your telco immediately.</li>
  <li><strong>Shared devices:</strong> Many PNG households share phones. Always log out of banking and email apps on shared devices. Never save passwords on shared devices.</li>
  <li><strong>Fake recovery support:</strong> Fraudsters offer to "recover" hacked Facebook or Gmail accounts. They request your current credentials to "log in and fix the issue," then steal the account.</li>
</ul>

<h2>A practical password system for PNG users</h2>
<ul>
  <li><strong>Critical accounts (bank, email, work):</strong> Unique strong passwords. 2FA enabled. Reviewed regularly.</li>
  <li><strong>Social media:</strong> Unique passwords via a password manager, or distinct passphrase variations. 2FA where available.</li>
  <li><strong>Low-value accounts (news sites, forums):</strong> A shared password is acceptable — no sensitive data or money is involved.</li>
</ul>

<h2>If your account is compromised</h2>
<ol>
  <li>Change the compromised account's password immediately.</li>
  <li>Change it on every other account where you used the same password.</li>
  <li>Check your email for forwarding rules or filters the attacker may have added.</li>
  <li>For banking: call BSP (180 1212) or your bank's fraud line. Do not wait.</li>
  <li>Enable 2FA on all critical accounts.</li>
</ol>`,

  'Social Engineering': `
<h2>Why social engineering works</h2>
<p>Social engineering exploits predictable human psychology rather than technical vulnerabilities. Attackers use these triggers consistently:</p>
<ul>
  <li><strong>Authority:</strong> We comply with people who appear to hold power — a bank manager, government officer, or company director. Impersonating authority figures generates immediate compliance.</li>
  <li><strong>Urgency:</strong> "Your account closes in one hour." Urgency disables careful thinking. When you feel rushed, you are far easier to manipulate.</li>
  <li><strong>Fear:</strong> "Your account has been flagged for fraud." Fear makes people act quickly to protect themselves — often handing the attacker exactly what they want.</li>
  <li><strong>Reciprocity:</strong> If someone appears to do you a favour, you feel obligated to return it. Attackers exploit this to extract something much larger.</li>
  <li><strong>Social proof:</strong> "Your colleagues have already confirmed this." Faking consensus lowers resistance and bypasses individual judgment.</li>
</ul>

<h2>Attack types used in PNG</h2>

<h3>Vishing (Voice phishing)</h3>
<p>Real scripts used against PNG individuals and organisations:</p>
<ul>
  <li>"I am calling from BSP fraud prevention. We have detected suspicious activity and need to verify your identity by confirming your PIN and last transaction amount."</li>
  <li>"This is Digicel customer support. Your account is being duplicated and you will lose your credit unless you give me the one-time code we just sent you."</li>
  <li>"I am from the IRC. You have unpaid taxes. To avoid legal action, a payment must be made via MiCash today."</li>
</ul>
<p><strong>No legitimate organisation will ever ask for your PIN, password, or one-time code by phone.</strong> Hang up and call the organisation back using the number on their official website.</p>

<h3>Pretexting</h3>
<p>The attacker builds a believable false identity over time — a recruiter, a government official processing a land claim, a relative of a mutual contact. In PNG, land fraud cases frequently use pretexting: someone poses as a Land Title Office representative and requests "processing fees" that disappear and produce no registration.</p>

<h3>Business Email Compromise (BEC)</h3>
<p>The attacker spoofs or compromises a senior official's email and sends urgent payment instructions. PNG example: an accounts officer receives an email apparently from the CEO — "I am in a meeting, please process K45,000 to this supplier today." The domain is subtly wrong (company-png.com vs companypng.com), easy to miss under time pressure.</p>
<p><strong>Defence:</strong> All payment instruction changes require verification by separate phone call to a known number — not the number in the email.</p>

<h3>Baiting</h3>
<p>A USB drive left in a car park, government waiting room, or university library. Someone plugs it in out of curiosity — it automatically installs malware providing attacker access to the network. Never plug in a USB device you did not purchase or receive from a verified source.</p>

<h2>The STOP-CHECK-ACT framework</h2>
<p>Apply this before responding to any unexpected request — by phone, SMS, email, WhatsApp, or in person:</p>
<ol>
  <li><strong>STOP:</strong> Pause. Do not act immediately regardless of stated urgency. Urgency is the attacker's primary tool. Taking 60 seconds costs nothing if the request is genuine. It saves everything if it is not.</li>
  <li><strong>CHECK:</strong> Verify the requester's identity through a separate, trusted channel — not the contact details provided in the message. Call the organisation's published number. Walk to your manager's office. Text your contact on a number you already have.</li>
  <li><strong>ACT:</strong> Proceed only after independent verification. If verification is not possible, decline and report the interaction to your security officer or IT department.</li>
</ol>

<h2>Social engineering in PNG workplaces</h2>
<ul>
  <li><strong>Impersonation of senior officials:</strong> Attackers research LinkedIn and government websites to identify names and roles, then impersonate them with junior staff who are unlikely to question authority.</li>
  <li><strong>Vendor fraud:</strong> Attackers intercept supplier relationships and send updated bank account details to redirect legitimate payments.</li>
  <li><strong>HR and payroll targeting:</strong> Employees are contacted and asked to "update bank account details" for payroll — the updated account belongs to the attacker.</li>
</ul>
<p>The best firewall cannot stop an authorised employee from voluntarily transferring funds or sharing credentials. <strong>People are the last line of defence — which makes awareness training the most valuable security investment an organisation can make.</strong></p>`,

  'Safe Browsing': `
<h2>Understanding browser security indicators</h2>
<p>The padlock icon in your browser's address bar means the connection between your device and the website is encrypted — it does not mean the website itself is trustworthy or legitimate. Phishing sites routinely use HTTPS. Do not use the padlock as a safety signal.</p>
<p>What to actually check:</p>
<ul>
  <li><strong>The domain name:</strong> bsp.com.pg is the real BSP website. bsp-banking-png.com is not, regardless of how it looks. Read the domain carefully, including everything before the first forward slash.</li>
  <li><strong>Subdomains:</strong> login.bsp.com.pg is a subdomain of bsp.com.pg and could be legitimate. bsp.com.pg.login.attacker.com is a subdomain of attacker.com — bsp.com.pg is just part of the subdomain name. This tricks many users.</li>
  <li><strong>Typosquatting:</strong> faceb00k.com, paypa1.com, gooogle.com. Attackers register domains with deliberate near-miss spellings. Check carefully.</li>
</ul>

<h2>Download safety</h2>
<p>Malware in PNG is most frequently delivered through:</p>
<ul>
  <li>APK files (Android apps) downloaded outside the Google Play Store — game cracks, free versions of paid apps, unofficial banking app "updates."</li>
  <li>Email attachments in .zip, .docx, or .pdf format that exploit software vulnerabilities or prompt macro execution.</li>
  <li>Browser extension prompts — "Install this extension to continue" or "Required plugin for this video."</li>
</ul>
<p><strong>Rules:</strong> Install apps only from the Google Play Store or Apple App Store. Never enable document macros unless you have verified the source. Never install a browser extension you were directed to from an unknown website.</p>

<h2>Public and shared Wi-Fi</h2>
<p>Public Wi-Fi at airports, hotels, and PMV stops is unencrypted — anyone on the same network can intercept unencrypted traffic. Risks:</p>
<ul>
  <li><strong>Evil twin attacks:</strong> An attacker creates a Wi-Fi hotspot named "Airport_Free_WiFi" near the real one. Your device connects automatically. All your traffic passes through their device.</li>
  <li><strong>Session hijacking:</strong> An attacker captures your session cookies for sites that do not enforce HTTPS, logging in as you.</li>
</ul>
<p><strong>Rules on public Wi-Fi:</strong> Do not access banking apps or enter passwords. Use mobile data instead of public Wi-Fi for anything sensitive. If you must use public Wi-Fi, a VPN encrypts your traffic from your device to the VPN server.</p>

<h2>Browser and device hygiene</h2>
<ul>
  <li>Keep your browser updated — browser updates patch security vulnerabilities that malicious websites exploit.</li>
  <li>Enable automatic operating system updates on your phone and computer. Most exploits target known vulnerabilities that are already patched in current versions.</li>
  <li>Clear saved passwords from browsers on shared devices. Use a dedicated password manager instead.</li>
  <li>Review browser extensions periodically. Extensions have access to everything you do in your browser. Remove any you do not recognise or no longer use.</li>
</ul>`,

  'Mobile Security': `
<h2>Why your phone is the highest-value target</h2>
<p>Your smartphone holds your banking credentials, 2FA codes, identity documents, work emails, personal communications, and often direct access to mobile money. Compromising your phone gives an attacker access to more of your digital life than almost any other single attack vector.</p>

<h2>Physical security</h2>
<ul>
  <li>Use a PIN, pattern, or biometric lock. A six-digit PIN takes significantly longer to brute-force than a four-digit PIN. Avoid PINs that match your birth date or sequential numbers (1234, 0000).</li>
  <li>Enable remote wipe (Google: Find My Device; Apple: Find My iPhone). If your phone is lost or stolen, you can erase it remotely before the thief accesses its contents.</li>
  <li>Do not leave your phone unattended in public. In PNG's busy urban markets and PMV stops, opportunistic theft is common.</li>
  <li>Enable SIM card PIN. This prevents a thief from removing your SIM and using it in another device to receive your 2FA codes.</li>
</ul>

<h2>App security</h2>
<ul>
  <li><strong>Install only from official stores:</strong> Google Play Store or Apple App Store. Third-party APK files are the primary malware delivery mechanism for Android in PNG.</li>
  <li><strong>Review permissions:</strong> A flashlight app that requests access to your contacts, location, and microphone is a red flag. Grant only the permissions an app genuinely needs for its stated function.</li>
  <li><strong>Keep apps updated:</strong> App updates frequently patch security vulnerabilities. Enable automatic updates, or check for updates regularly.</li>
  <li><strong>Uninstall unused apps:</strong> Every installed app is a potential attack surface. Remove apps you no longer use, especially older ones that may no longer receive security updates.</li>
</ul>

<h2>Mobile money security in PNG</h2>
<p>MiCash, BSP Mobile Banking, Kina Bank app, and other mobile money services are common fraud targets. Specific risks:</p>
<ul>
  <li><strong>PIN extraction via social engineering:</strong> A caller claims your account is suspended and needs your PIN to "restore access." No mobile money service will ever ask for your PIN. Ever.</li>
  <li><strong>Fake transfer requests:</strong> "I sent you money by mistake — please send it back." In mobile money, there is no reversal mechanism. If someone sends you money and immediately asks for it back, contact your service provider before doing anything.</li>
  <li><strong>SIM swap fraud:</strong> Attackers convince Digicel or Vodafone to transfer your number to a SIM they control. They then receive all your 2FA codes and password reset messages. Signs: sudden loss of mobile service. Action: call your telco immediately.</li>
</ul>

<h2>Securing mobile banking</h2>
<ul>
  <li>Download banking apps only from official app store listings. Search for the app by the bank's official name — do not follow links from SMS or WhatsApp.</li>
  <li>Log out of banking apps after each session, especially on shared devices.</li>
  <li>Never use mobile banking on a rooted (Android) or jailbroken (iPhone) device — these remove the security controls that banking apps rely on.</li>
  <li>Enable transaction notifications so any unauthorised movement of funds is immediately visible.</li>
  <li>Set a transaction limit on your mobile banking if the option is available, to cap exposure from a compromise.</li>
</ul>

<h2>Network security on mobile</h2>
<ul>
  <li>Turn off Wi-Fi when not in use — your phone will not automatically connect to malicious hotspots it has not previously used.</li>
  <li>Turn off Bluetooth when not in use — Bluetooth vulnerabilities can allow attackers within range to access your device.</li>
  <li>Use mobile data rather than public Wi-Fi for banking and sensitive communications.</li>
</ul>`,

  'Online Scams': `
<h2>The economics of online scams in PNG</h2>
<p>Online fraud in Papua New Guinea is a growing industry. Scammers operate at scale, targeting hundreds or thousands of people with the same script, knowing that a small percentage will comply. Understanding their methods and incentives helps you recognise patterns that repeat across different disguises.</p>

<h2>Investment and "get rich quick" scams</h2>
<p>The most financially devastating category for PNG users. Common formats:</p>
<ul>
  <li><strong>Cryptocurrency investment fraud:</strong> A contact on Facebook or WhatsApp — often after weeks of building rapport — introduces you to a "trading platform" where small investments appear to generate extraordinary returns. Initial withdrawals may succeed to build confidence. Eventually, "tax" or "verification fees" are required to release larger funds. These platforms are entirely fake.</li>
  <li><strong>MLM and pyramid schemes:</strong> Recruit two people, who each recruit two more. The scheme is mathematically unsustainable — the vast majority of participants lose money. In PNG, these circulate widely through church networks, wantok groups, and Facebook communities.</li>
  <li><strong>Advance fee fraud (419 scams):</strong> You are selected to receive a large sum — an inheritance, a lottery prize, a government payment — but must first pay a series of "processing fees," "taxes," or "legal fees." The promised payment never arrives and fees continue until you stop paying.</li>
</ul>
<p><strong>Rule:</strong> No legitimate investment guarantees high returns. If someone is promising 50% returns per month with no risk, the only certainty is that you will lose your money.</p>

<h2>Romance scams</h2>
<p>An attacker creates a convincing false identity — often a foreign professional, a military officer, or an attractive individual — and builds an online relationship over weeks or months. Once emotional investment is established, a crisis emerges requiring money: a medical emergency, a delayed shipment, a business problem. Transfers are requested through mobile money or gift cards.</p>
<p>These scams are acutely harmful because they exploit genuine emotional bonds. In PNG, they operate across Facebook, Instagram, and WhatsApp.</p>
<p><strong>Warning signs:</strong> They have never video-called despite having a smartphone. They cannot meet due to perpetual emergencies. Financial requests begin small and escalate. Reverse image search their profile photos — many use stolen images of real people.</p>

<h2>Job and employment scams</h2>
<p>Particularly damaging in PNG's competitive job market. Formats:</p>
<ul>
  <li>Fake overseas job offers (mining, hospitality, nursing) requiring upfront "visa processing," "medical clearance," or "agency fees." No legitimate overseas employer requires job seekers to pay fees.</li>
  <li>Fake local job advertisements that request personal information (NID, bank details, educational certificates) as part of a "pre-employment verification" — used for identity theft or account takeover.</li>
  <li>Work-from-home offers that pay you to receive transfers and forward them on — this is money laundering. You are criminally liable as the "money mule," regardless of whether you knew the funds were stolen.</li>
</ul>

<h2>Online marketplace fraud</h2>
<p>Buying and selling via Facebook Marketplace, Gumtree, or private groups carries specific risks:</p>
<ul>
  <li><strong>Non-delivery:</strong> Payment is made, item is never sent. The seller disappears or blocks contact.</li>
  <li><strong>Overpayment scam:</strong> A "buyer" sends a payment exceeding the price and asks for the difference to be returned. The original payment is fraudulent (e.g. a stolen cheque) and reverses days later. You lose the returned difference.</li>
  <li><strong>Counterfeit goods:</strong> Phones, electronics, and branded clothing listed at suspiciously low prices.</li>
</ul>
<p><strong>Safe practices:</strong> Meet in a public place for high-value transactions. Use cash for physical goods. For digital payments, verify receipt in your banking app before releasing goods — not in a screenshot sent by the buyer.</p>

<h2>Recognising a scam: universal indicators</h2>
<ul>
  <li>Unsolicited contact promising money, prizes, or opportunities you did not seek.</li>
  <li>Requests for upfront payment to receive a benefit. Legitimate prizes and benefits do not require fees.</li>
  <li>Urgency — "today only," "limited time," "before midnight." Designed to prevent you from thinking or consulting others.</li>
  <li>Requests for payment via gift cards, cryptocurrency, or mobile money — channels with no reversal mechanism and difficult traceability.</li>
  <li>Contact details, websites, or social media profiles that are new, unverifiable, or have inconsistent histories.</li>
</ul>

<h2>Reporting and recovery in PNG</h2>
<ul>
  <li><strong>RPNGC Cybercrime Unit:</strong> Report online fraud to the Royal PNG Constabulary. Document everything — screenshots, transaction records, contact details.</li>
  <li><strong>Your bank:</strong> For banking fraud, call your bank immediately. The faster you report, the greater the chance of stopping or recovering a fraudulent transfer.</li>
  <li><strong>PNG CERT:</strong> incident@pngcert.org.pg for online scams involving business or government services.</li>
  <li><strong>Telco:</strong> Report scam numbers and accounts to Digicel (125) or Vodafone (111) for blocking.</li>
</ul>`,
}

export default function AdminModules() {
  const [modules, setModules]   = useState([])
  const [loading, setLoading]   = useState(true)
  const [modal, setModal]       = useState(null)   // null | 'create' | 'edit'
  const [form, setForm]         = useState(EMPTY)
  const [saving, setSaving]     = useState(false)
  const [error, setError]       = useState('')
  const [deleteId, setDeleteId] = useState(null)

  async function fetchModules() {
    const { data } = await supabase.from('modules').select('*').order('order_index')
    setModules(data || [])
    setLoading(false)
  }
  useEffect(() => { fetchModules() }, [])

  function openCreate() {
    setForm({ ...EMPTY, order_index: modules.length + 1 })
    setError('')
    setModal('create')
  }

  function openEdit(mod) {
    setForm({ title: mod.title, category: mod.category || '', order_index: mod.order_index, content: mod.content || '' })
    setError('')
    setModal({ type: 'edit', id: mod.id })
  }

  function closeModal() { setModal(null); setForm(EMPTY); setError('') }

  function handle(e) {
    setForm(f => ({ ...f, [e.target.name]: e.target.value }))
  }

  function applyTemplate() {
    if (!form.category) return
    const template = CONTENT_TEMPLATES[form.category]
    if (template) {
      setForm(f => ({ ...f, content: template }))
    }
  }

  async function save() {
    if (!form.title.trim())   return setError('Title is required.')
    if (!form.content.trim()) return setError('Content is required.')
    setSaving(true)
    setError('')
    const payload = {
      title:       form.title.trim(),
      category:    form.category,
      order_index: parseInt(form.order_index) || 0,
      content:     form.content.trim(),
    }
    let err
    if (modal === 'create') {
      ;({ error: err } = await supabase.from('modules').insert(payload))
    } else {
      ;({ error: err } = await supabase.from('modules').update(payload).eq('id', modal.id))
    }
    setSaving(false)
    if (err) return setError(err.message)
    closeModal()
    fetchModules()
  }

  async function confirmDelete() {
    await supabase.from('modules').delete().eq('id', deleteId)
    setDeleteId(null)
    fetchModules()
  }

  if (loading) return <div className="page-loading"><div className="spinner" /></div>

  return (
    <div className={styles.page}>
      <div className={styles.toolbar}>
        <p className={styles.hint}>
          Modules are shown to users in <strong>order_index</strong> order. Each module needs a linked quiz.
        </p>
        <button className="btn btn-primary" onClick={openCreate}>＋ New Module</button>
      </div>

      {modules.length === 0 ? (
        <div className="alert alert-info">No modules yet. Create your first one.</div>
      ) : (
        <div className="table-wrap card" style={{ padding: 0 }}>
          <table>
            <thead>
              <tr>
                <th style={{ width: 50 }}>#</th>
                <th>Title</th>
                <th>Category</th>
                <th>Content length</th>
                <th style={{ width: 120 }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {modules.map(mod => (
                <tr key={mod.id}>
                  <td style={{ color: 'var(--text-muted)' }}>{mod.order_index}</td>
                  <td style={{ fontWeight: 600 }}>{mod.title}</td>
                  <td><span className="chip chip-blue">{mod.category || '—'}</span></td>
                  <td style={{ color: 'var(--text-muted)', fontSize: '0.8rem' }}>
                    {mod.content ? `${mod.content.length} chars` : '—'}
                  </td>
                  <td>
                    <div style={{ display: 'flex', gap: '0.4rem' }}>
                      <button className="btn btn-ghost btn-sm" onClick={() => openEdit(mod)}>Edit</button>
                      <button className="btn btn-danger btn-sm" onClick={() => setDeleteId(mod.id)}>Delete</button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Create / Edit Modal */}
      {modal && (
        <div className="modal-backdrop" onClick={closeModal}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h2 className="modal-title">{modal === 'create' ? 'New Module' : 'Edit Module'}</h2>
              <button className="modal-close" onClick={closeModal} aria-label="Close">×</button>
            </div>
            {error && <div className="alert alert-error">{error}</div>}
            <div className="form-group">
              <label htmlFor="title">Title *</label>
              <input id="title" name="title" type="text" value={form.title} onChange={handle} placeholder="e.g. Introduction to Phishing" />
            </div>
            <div className="form-group">
              <label htmlFor="category">Category</label>
              <select id="category" name="category" value={form.category} onChange={handle}>
                <option value="">Select category…</option>
                {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
              </select>
              {form.category && (
                <button className="btn btn-ghost btn-sm" type="button" onClick={applyTemplate} style={{ marginTop: '0.5rem' }}>
                  Insert starter template
                </button>
              )}
            </div>
            <div className="form-group">
              <label htmlFor="order_index">Order Index</label>
              <input id="order_index" name="order_index" type="number" min="1" value={form.order_index} onChange={handle} placeholder="1" />
            </div>
            <div className="form-group">
              <label htmlFor="content">
                Content * <span style={{ color: 'var(--text-muted)', fontWeight: 400 }}>(HTML supported)</span>
              </label>
              <textarea
                id="content"
                name="content"
                value={form.content}
                onChange={handle}
                rows={14}
                placeholder="<h2>What is Phishing?</h2><p>Phishing is…</p>"
              />
            </div>
            {/* Live preview */}
            {form.content && (
              <details className={styles.preview}>
                <summary>Preview content</summary>
                <div
                  className={styles.previewInner}
                  dangerouslySetInnerHTML={{ __html: form.content }}
                />
              </details>
            )}
            <div style={{ display: 'flex', gap: '0.75rem', justifyContent: 'flex-end', marginTop: '1rem' }}>
              <button className="btn btn-ghost" onClick={closeModal}>Cancel</button>
              <button className="btn btn-primary" onClick={save} disabled={saving}>
                {saving ? 'Saving…' : modal === 'create' ? 'Create Module' : 'Save Changes'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Delete confirmation */}
      {deleteId && (
        <div className="modal-backdrop" onClick={() => setDeleteId(null)}>
          <div className="modal" style={{ maxWidth: 420 }} onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h2 className="modal-title">Delete Module?</h2>
              <button className="modal-close" onClick={() => setDeleteId(null)}>×</button>
            </div>
            <p style={{ color: 'var(--text-secondary)', marginBottom: '1.5rem' }}>
              This will permanently delete the module and all linked quizzes and progress records. This action cannot be undone.
            </p>
            <div style={{ display: 'flex', gap: '0.75rem', justifyContent: 'flex-end' }}>
              <button className="btn btn-ghost" onClick={() => setDeleteId(null)}>Cancel</button>
              <button className="btn btn-danger" onClick={confirmDelete}>Yes, Delete</button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
