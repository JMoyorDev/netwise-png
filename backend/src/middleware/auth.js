import { supabase, supabaseAuth } from '../lib/supabase.js'

/**
 * requireAuth — verifies the Supabase JWT using the anon-key client.
 * Attaches req.user (Supabase auth user) and req.profile (profiles row).
 *
 * supabaseAuth uses the anon key — this is required for auth.getUser()
 * to correctly verify ECC/RS256 signed tokens. The service-role client
 * cannot be used for this purpose.
 */
export async function requireAuth(req, res, next) {
  const authHeader = req.headers.authorization
  if (!authHeader?.startsWith('Bearer ')) {
    return res.status(401).json({ error: 'Missing or invalid Authorization header.' })
  }

  const token = authHeader.slice(7)

  const { data: { user }, error } = await supabaseAuth.auth.getUser(token)
  if (error || !user) {
    console.error('[requireAuth] getUser failed:', error?.message)
    return res.status(401).json({ error: 'Invalid or expired token.' })
  }

  // Use the service-role client for DB queries (bypasses RLS)
  const { data: profile, error: profileError } = await supabase
    .from('profiles')
    .select('id, email, full_name, role')
    .eq('id', user.id)
    .single()

  if (profileError || !profile) {
    return res.status(401).json({ error: 'User profile not found.' })
  }

  req.user    = user
  req.profile = profile
  next()
}

/**
 * requireAdmin — must be used after requireAuth.
 * Rejects if the authenticated user does not have the admin role.
 */
export function requireAdmin(req, res, next) {
  if (req.profile?.role !== 'admin') {
    return res.status(403).json({ error: 'Admin access required.' })
  }
  next()
}
