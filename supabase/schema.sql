-- ============================================================
--  NetWise PNG — Supabase PostgreSQL Schema
--  Run this entire file in the Supabase SQL Editor.
--  Order matters: referenced tables must exist before FKs.
-- ============================================================

-- ── Extensions ───────────────────────────────────────────────
CREATE EXTENSION IF NOT EXISTS "pgcrypto";  -- gen_random_uuid()

-- ── 1. profiles ──────────────────────────────────────────────
-- Mirrors auth.users; created automatically via trigger below.
CREATE TABLE IF NOT EXISTS public.profiles (
  id          UUID          PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email       VARCHAR(255)  NOT NULL UNIQUE,
  full_name   VARCHAR(100),
  avatar_url  TEXT,
  role        VARCHAR(20)   NOT NULL DEFAULT 'user'
                            CHECK (role IN ('user', 'admin')),
  created_at  TIMESTAMPTZ   NOT NULL DEFAULT now()
);

ALTER TABLE public.profiles
  ADD COLUMN IF NOT EXISTS avatar_url TEXT;

-- ── 2. modules ───────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS public.modules (
  id          SERIAL        PRIMARY KEY,
  title       VARCHAR(200)  NOT NULL,
  content     TEXT,
  category    VARCHAR(100),
  order_index INT           NOT NULL DEFAULT 0
);

-- ── 3. quizzes ───────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS public.quizzes (
  id             SERIAL  PRIMARY KEY,
  module_id      INT     NOT NULL REFERENCES public.modules(id) ON DELETE CASCADE,
  question       TEXT    NOT NULL,
  option_a       TEXT    NOT NULL,
  option_b       TEXT    NOT NULL,
  option_c       TEXT,
  option_d       TEXT,
  correct_answer TEXT    NOT NULL
);

-- ── 4. badges ────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS public.badges (
  id          SERIAL        PRIMARY KEY,
  name        VARCHAR(100)  NOT NULL,
  description TEXT,
  icon_url    TEXT
);

-- ── 5. progress ──────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS public.progress (
  id           UUID    PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id      UUID    NOT NULL REFERENCES public.profiles(id)  ON DELETE CASCADE,
  module_id    INT     NOT NULL REFERENCES public.modules(id)   ON DELETE CASCADE,
  module_read  BOOLEAN NOT NULL DEFAULT false,
  quiz_score   INT,
  quiz_passed  BOOLEAN NOT NULL DEFAULT false,
  badge_earned BOOLEAN NOT NULL DEFAULT false,
  badge_id     INT     REFERENCES public.badges(id),
  updated_at   TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (user_id, module_id)   -- one row per user per module
);

-- ── Trigger: keep updated_at current ─────────────────────────
CREATE OR REPLACE FUNCTION public.set_updated_at()
RETURNS TRIGGER LANGUAGE plpgsql AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS progress_updated_at ON public.progress;
CREATE TRIGGER progress_updated_at
  BEFORE UPDATE ON public.progress
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- ── Trigger: auto-create profile on sign-up ──────────────────
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER LANGUAGE plpgsql SECURITY DEFINER AS $$
BEGIN
  INSERT INTO public.profiles (id, email, full_name, role)
  VALUES (
    NEW.id,
    NEW.email,
    COALESCE(NEW.raw_user_meta_data->>'full_name', ''),
    'user'
  )
  ON CONFLICT (id) DO NOTHING;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();


-- ============================================================
--  ROW LEVEL SECURITY (RLS)
-- ============================================================

ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.modules   ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.quizzes   ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.badges    ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.progress  ENABLE ROW LEVEL SECURITY;

-- ── Helper: is the current user an admin? ────────────────────
CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS BOOLEAN LANGUAGE sql STABLE SECURITY DEFINER AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.profiles
    WHERE id = auth.uid() AND role = 'admin'
  );
$$;

-- ── profiles ─────────────────────────────────────────────────
-- Users can only read/update their own profile.
-- Admins can read all profiles.

CREATE POLICY "Users: read own profile"
  ON public.profiles FOR SELECT
  USING (id = auth.uid() OR public.is_admin());

CREATE POLICY "Users: update own profile"
  ON public.profiles FOR UPDATE
  USING (id = auth.uid())
  WITH CHECK (id = auth.uid());

REVOKE UPDATE ON TABLE public.profiles FROM anon, authenticated;
REVOKE UPDATE (id, email, full_name, avatar_url, role, created_at)
  ON TABLE public.profiles FROM anon, authenticated;
GRANT UPDATE (full_name, avatar_url) ON TABLE public.profiles TO authenticated;

CREATE POLICY "Users: insert own profile (sign-up trigger)"
  ON public.profiles FOR INSERT
  WITH CHECK (id = auth.uid() OR public.is_admin());

CREATE POLICY "Admin: delete profiles"
  ON public.profiles FOR DELETE
  USING (public.is_admin());

-- ── modules ──────────────────────────────────────────────────
-- Everyone authenticated can read modules.
-- Only admins can write.

CREATE POLICY "Authenticated: read modules"
  ON public.modules FOR SELECT
  USING (auth.uid() IS NOT NULL);

CREATE POLICY "Admin: insert modules"
  ON public.modules FOR INSERT
  WITH CHECK (public.is_admin());

CREATE POLICY "Admin: update modules"
  ON public.modules FOR UPDATE
  USING (public.is_admin());

CREATE POLICY "Admin: delete modules"
  ON public.modules FOR DELETE
  USING (public.is_admin());

-- ── quizzes ──────────────────────────────────────────────────
-- Quiz rows are served through the authenticated backend API so the
-- correct answer is never exposed to regular clients.

CREATE POLICY "Admin: insert quizzes"
  ON public.quizzes FOR INSERT
  WITH CHECK (public.is_admin());

CREATE POLICY "Admin: update quizzes"
  ON public.quizzes FOR UPDATE
  USING (public.is_admin());

CREATE POLICY "Admin: delete quizzes"
  ON public.quizzes FOR DELETE
  USING (public.is_admin());

-- ── badges ───────────────────────────────────────────────────
CREATE POLICY "Authenticated: read badges"
  ON public.badges FOR SELECT
  USING (auth.uid() IS NOT NULL);

CREATE POLICY "Admin: manage badges"
  ON public.badges FOR ALL
  USING (public.is_admin());

-- ── progress ─────────────────────────────────────────────────
-- Users can only read and write their own progress.
-- Admins can read all progress.

CREATE POLICY "Users: read own progress"
  ON public.progress FOR SELECT
  USING (user_id = auth.uid() OR public.is_admin());

CREATE POLICY "Admin: delete progress"
  ON public.progress FOR DELETE
  USING (public.is_admin());

REVOKE SELECT, INSERT, UPDATE, DELETE ON public.quizzes FROM anon, authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.quizzes TO service_role;


-- ============================================================
--  SEED DATA — 3 starter modules + quizzes + badges
--  Safe to run multiple times (uses INSERT ... ON CONFLICT DO NOTHING
--  where available, or plain INSERT for SERIAL PKs).
-- ============================================================

-- Badges
INSERT INTO public.badges (id, name, description, icon_url) VALUES
  (1, 'Phishing Fighter',   'Completed the Phishing Awareness module',   NULL),
  (2, 'Password Guardian',  'Completed the Password Security module',    NULL),
  (3, 'Social Shield',      'Completed the Social Engineering module',   NULL)
ON CONFLICT DO NOTHING;

-- Select nextval to avoid PK conflicts after manual inserts
SELECT setval('public.badges_id_seq', 10, false);

-- Module 1: Phishing Awareness
INSERT INTO public.modules (id, title, category, order_index, content) VALUES (
  1,
  'Phishing Awareness',
  'Phishing Awareness',
  1,
  '<h2>What is Phishing?</h2>
<p>Phishing is a type of cyberattack where criminals impersonate a trusted person or organisation — such as a bank, government agency, or popular service — to trick you into giving away sensitive information like passwords, PINs, or personal details.</p>

<h2>Common Phishing Methods in PNG</h2>
<ul>
  <li><strong>SMS Scams:</strong> Fake messages from "BSP", "Digicel", or "Telikom" claiming your account is suspended or you have won a prize.</li>
  <li><strong>WhatsApp Messages:</strong> Links claiming you have won money or a phone. Clicking the link installs malware or steals your data.</li>
  <li><strong>Email Phishing:</strong> Emails pretending to be from government agencies (DICT, IRC) asking you to verify your identity by clicking a link.</li>
  <li><strong>Facebook Scams:</strong> Fake profiles or posts offering jobs, scholarships, or prizes that require you to pay a fee or share personal information.</li>
</ul>

<h2>How to Spot a Phishing Message</h2>
<ul>
  <li>🚩 Urgency — "Act now or your account will be closed!"</li>
  <li>🚩 Too good to be true — "You have won K10,000!"</li>
  <li>🚩 Suspicious links — hover over links before clicking; look for misspelled domains (e.g. bsp-png.com instead of bsp.com.pg).</li>
  <li>🚩 Requests for personal information — legitimate organisations never ask for your PIN or password via SMS or email.</li>
  <li>🚩 Poor spelling and grammar — many scams originate from overseas and contain obvious errors.</li>
</ul>

<h2>What To Do</h2>
<ol>
  <li>Do NOT click suspicious links.</li>
  <li>Do NOT reply to or call back unknown numbers.</li>
  <li>Report to the Royal Papua New Guinea Constabulary Cybercrime Unit.</li>
  <li>Alert your bank immediately if you have shared any financial information.</li>
</ol>

<blockquote>Remember: if something feels wrong, it probably is. Always verify through official channels before acting.</blockquote>'
) ON CONFLICT DO NOTHING;

-- Module 2: Password Security
INSERT INTO public.modules (id, title, category, order_index, content) VALUES (
  2,
  'Password Security',
  'Password Security',
  2,
  '<h2>Why Password Security Matters</h2>
<p>Weak or reused passwords are one of the leading causes of account takeovers in Papua New Guinea. When attackers gain access to your email or banking app, they can steal money, impersonate you, and access all connected accounts.</p>

<h2>What Makes a Strong Password?</h2>
<ul>
  <li>At least <strong>12 characters</strong> long.</li>
  <li>A mix of <strong>uppercase</strong>, <strong>lowercase</strong>, <strong>numbers</strong>, and <strong>symbols</strong> (e.g. @, #, !).</li>
  <li>Does NOT contain your name, birthday, or common words like "password" or "png2024".</li>
  <li>Is <strong>unique</strong> — never reuse the same password across multiple accounts.</li>
</ul>

<h2>Good vs Bad Password Examples</h2>
<ul>
  <li>❌ Bad: <code>john1990</code>, <code>password123</code>, <code>bsp1234</code></li>
  <li>✅ Good: <code>Tr0pical!Mango#2024</code>, <code>PNG@Secure$91!</code></li>
</ul>

<h2>Using a Password Manager</h2>
<p>A password manager (such as Bitwarden — free) securely stores all your passwords so you only need to remember one master password. This means you can use a strong, unique password for every account without memorising them all.</p>

<h2>Two-Factor Authentication (2FA)</h2>
<p>Enable 2FA on all important accounts — especially BSP Mobile, email, and Facebook. Even if someone steals your password, they still cannot log in without the second factor (a code sent to your phone).</p>

<h2>Steps to Improve Your Password Security Today</h2>
<ol>
  <li>Change any weak or reused passwords immediately.</li>
  <li>Enable 2FA on your email and banking apps.</li>
  <li>Never share your password with anyone — including family members.</li>
  <li>Do not write passwords on paper or save them in plain text files.</li>
</ol>'
) ON CONFLICT DO NOTHING;

-- Module 3: Social Engineering
INSERT INTO public.modules (id, title, category, order_index, content) VALUES (
  3,
  'Social Engineering',
  'Social Engineering',
  3,
  '<h2>What is Social Engineering?</h2>
<p>Social engineering is the art of manipulating people into revealing confidential information or performing actions that benefit the attacker. Unlike hacking, it exploits human psychology rather than technical vulnerabilities.</p>

<h2>Common Social Engineering Attacks</h2>
<ul>
  <li><strong>Pretexting:</strong> The attacker creates a fake scenario. Example: "I am calling from BSP security and need to verify your account — please confirm your PIN."</li>
  <li><strong>Baiting:</strong> Leaving a USB drive labelled "Payroll 2024" in a public place hoping someone will plug it in, infecting their computer with malware.</li>
  <li><strong>Vishing (Voice Phishing):</strong> Phone calls pretending to be from banks, police, or government agencies to extract personal information.</li>
  <li><strong>Romance Scams:</strong> Fake online relationships — often on Facebook — where the attacker builds trust before asking for money, often claiming to be overseas and in trouble.</li>
  <li><strong>Quid Pro Quo:</strong> Offering something (free data, a prize) in exchange for account credentials or personal information.</li>
</ul>

<h2>Real PNG Examples</h2>
<ul>
  <li>📱 Calls from people claiming to be Digicel staff offering double data if you "verify" your SIM by sharing your account PIN.</li>
  <li>💬 Facebook messages from "friends" whose accounts have been hacked, asking to borrow money urgently.</li>
  <li>💌 Romantic partners met online who eventually ask for money for a plane ticket or medical emergency.</li>
</ul>

<h2>How to Defend Yourself</h2>
<ol>
  <li><strong>Verify independently:</strong> If a caller claims to be from your bank, hang up and call the official number yourself.</li>
  <li><strong>Slow down:</strong> Attackers create urgency. Taking time to think breaks the manipulation.</li>
  <li><strong>Be sceptical:</strong> If you did not initiate a contact, treat it with suspicion.</li>
  <li><strong>Protect personal information:</strong> Do not share your ID, PIN, passwords, or financial details over phone or social media.</li>
  <li><strong>Educate others:</strong> Share what you learn with your family and colleagues.</li>
</ol>

<blockquote>"The weakest link in any security system is the human being." — Always question unexpected requests, no matter who they appear to come from.</blockquote>'
) ON CONFLICT DO NOTHING;

SELECT setval('public.modules_id_seq', 10, false);

-- ── Quiz questions for Module 1: Phishing Awareness ──────────
INSERT INTO public.quizzes (module_id, question, option_a, option_b, option_c, option_d, correct_answer) VALUES
(1, 'What is phishing?',
  'A sport involving fishing in the ocean',
  'A cyberattack that tricks people into giving away sensitive information',
  'A type of computer virus that deletes files',
  'A method for encrypting emails',
  'A cyberattack that tricks people into giving away sensitive information'),

(1, 'You receive an SMS saying "Your BSP account is suspended. Click here to verify." What should you do?',
  'Click the link immediately to protect your account',
  'Reply with your PIN to confirm your identity',
  'Ignore it and call BSP directly using their official number',
  'Forward the message to all your contacts as a warning',
  'Ignore it and call BSP directly using their official number'),

(1, 'Which of the following is a common sign of a phishing message?',
  'The message comes from a known contact',
  'The message creates urgency and asks you to act immediately',
  'The message has perfect spelling and grammar',
  'The message does not contain any links',
  'The message creates urgency and asks you to act immediately'),

(1, 'A Facebook message says you have won K5,000. What is the most likely truth?',
  'You genuinely won a legitimate prize',
  'The government is distributing community funds',
  'It is a scam designed to steal your personal information',
  'It is an advertisement from a local store',
  'It is a scam designed to steal your personal information'),

(1, 'What should you NEVER share via SMS or email?',
  'Your favourite food',
  'Your name',
  'Your bank PIN or password',
  'Your province of origin',
  'Your bank PIN or password');

-- ── Quiz questions for Module 2: Password Security ───────────
INSERT INTO public.quizzes (module_id, question, option_a, option_b, option_c, option_d, correct_answer) VALUES
(2, 'Which of these is the strongest password?',
  'john1990',
  'password123',
  'Tr0pical!Mango#2024',
  'bsp1234',
  'Tr0pical!Mango#2024'),

(2, 'What does Two-Factor Authentication (2FA) do?',
  'Requires you to enter your password twice',
  'Adds an extra verification step so attackers cannot log in with just your password',
  'Encrypts your password so hackers cannot read it',
  'Automatically changes your password every week',
  'Adds an extra verification step so attackers cannot log in with just your password'),

(2, 'Why should you avoid reusing passwords across accounts?',
  'Reusing passwords makes them easier to remember',
  'If one account is breached, attackers can access all your other accounts',
  'Password managers do not support reused passwords',
  'Websites reject reused passwords for security',
  'If one account is breached, attackers can access all your other accounts'),

(2, 'Which is a safe way to store your passwords?',
  'Written on a sticky note on your monitor',
  'Saved in a plain text file on your desktop',
  'Stored in a reputable password manager',
  'Shared with a trusted family member for safe-keeping',
  'Stored in a reputable password manager'),

(2, 'A minimum strong password should be at least how many characters long?',
  '4 characters',
  '6 characters',
  '8 characters',
  '12 characters',
  '12 characters');

-- ── Quiz questions for Module 3: Social Engineering ──────────
INSERT INTO public.quizzes (module_id, question, option_a, option_b, option_c, option_d, correct_answer) VALUES
(3, 'What is social engineering in the context of cybersecurity?',
  'Building social networks for cybersecurity professionals',
  'Manipulating people psychologically to reveal information or take harmful actions',
  'Using social media to report cybercrimes',
  'Engineering software for social media platforms',
  'Manipulating people psychologically to reveal information or take harmful actions'),

(3, 'A caller claims to be from your bank and asks for your PIN to "verify your account". What should you do?',
  'Provide your PIN — banks need it for verification',
  'Hang up and call your bank back using their official number',
  'Give a fake PIN to test if they are legitimate',
  'Ask the caller to email the request instead',
  'Hang up and call your bank back using their official number'),

(3, 'What is a "romance scam"?',
  'A legitimate dating website charging subscription fees',
  'A scam where attackers build fake online relationships to eventually steal money',
  'A type of malware that infects mobile dating apps',
  'A government campaign promoting safe online dating',
  'A scam where attackers build fake online relationships to eventually steal money'),

(3, 'Someone leaves a USB drive labelled "Staff Salaries 2024" in the office. What should you do?',
  'Plug it in to find the rightful owner',
  'Copy its contents to your computer for safe-keeping',
  'Hand it to your IT department without plugging it in',
  'Ignore it — it is not your concern',
  'Hand it to your IT department without plugging it in'),

(3, 'Which technique best protects you from social engineering attacks?',
  'Using a strong password',
  'Installing antivirus software',
  'Verifying unexpected requests independently through official channels',
  'Avoiding social media entirely',
  'Verifying unexpected requests independently through official channels');
