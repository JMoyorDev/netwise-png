import { createClient } from '@supabase/supabase-js'


const supabaseUrl = import.meta.env.VITE_SUPABASE_URL?.trim()
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY?.trim()

export function getSupabaseConfigError() {
  if (!supabaseUrl || !supabaseAnonKey) {
    return 'Missing Supabase environment variables. Copy frontend/.env.example to frontend/.env and add your real project URL and anon key.'
  }
  return null
}

export function assertSupabaseReady() {
  const configError = getSupabaseConfigError()
  if (configError) {
    throw new Error(configError)
  }

  if (!supabase) {
    throw new Error('Supabase client could not be created. Check your frontend/.env values.')
  }
}

// Keep auth sessions in-memory only for this session so opening the app
// does not silently restore a previous account on startup.
export const supabase = supabaseUrl && supabaseAnonKey
  ? createClient(supabaseUrl, supabaseAnonKey, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: true,
      },
    })
  : null
  
