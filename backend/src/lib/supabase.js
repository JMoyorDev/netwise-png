import { createClient } from '@supabase/supabase-js'

const supabaseUrl        = process.env.SUPABASE_URL
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY
const supabaseAnonKey    = process.env.SUPABASE_ANON_KEY

if (!supabaseUrl || !supabaseServiceKey) {
  throw new Error('Missing SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY in environment.')
}

/**
 * Service-role client — bypasses RLS for admin operations.
 * Used for all database reads/writes in route handlers.
 * Never expose this key to the frontend.
 */
export const supabase = createClient(supabaseUrl, supabaseServiceKey, {
  auth: { persistSession: false },
})

/**
 * Anon client — used only for verifying user JWTs in auth middleware.
 * supabase.auth.getUser(token) works correctly with the anon key,
 * not the service role key.
 */
export const supabaseAuth = createClient(supabaseUrl, supabaseAnonKey, {
  auth: { persistSession: false },
})
